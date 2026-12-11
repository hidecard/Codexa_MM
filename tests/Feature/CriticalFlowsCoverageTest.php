<?php

use App\Models\Certificate;
use App\Models\CertificateVerification;
use App\Models\Client;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Quotation;
use App\Models\SystemLog;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Coverage for critical flows that previously had only negative/partial
 * tests: certificate verification (valid code), quotation approve/reject
 * by the owning client, paid/draft enrollment, API enrollment authz, and
 * the portal i18n group shared to Inertia.
 */

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function covUser(string $role, array $attributes = []): User
{
    $user = User::factory()->create(array_merge([
        'status' => 'active',
        'email_verified_at' => now(),
    ], $attributes));
    $user->assignRole($role);

    return $user;
}

function covClientQuotation(string $status = 'sent'): array
{
    $owner = covUser('client');
    $client = Client::create([
        'user_id' => $owner->id,
        'company_name' => 'Coverage Co',
        'company_email' => $owner->email,
        'status' => 'active',
    ]);
    $quotation = Quotation::create([
        'client_id' => $client->id,
        'quotation_number' => 'QUO-COV-'.fake()->unique()->numberBetween(1000, 9999),
        'total' => 75000,
        'status' => $status,
    ]);

    return [$owner, $quotation];
}

// --- Certificate verification (only the invalid/rate-limit path was covered) ---

test('a valid certificate verification code returns the certificate details', function () {
    $student = covUser('student', ['name' => 'Coverage Student']);
    $course = Course::factory()->create(['title' => 'Coverage Course']);
    $enrollment = Enrollment::create([
        'student_id' => $student->id,
        'course_id' => $course->id,
        'status' => 'completed',
        'price_paid' => 0,
        'enrolled_at' => now(),
    ]);
    $certificate = Certificate::create([
        'enrollment_id' => $enrollment->id,
        'certificate_number' => 'CERT-COV-001',
        'issued_at' => now(),
    ]);
    CertificateVerification::create([
        'certificate_id' => $certificate->id,
        'verification_code' => 'VERIFY-COV-001',
    ]);

    // Public endpoint: no login required.
    $this->get('/verify/VERIFY-COV-001')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Public/VerifyCertificate')
            ->where('valid', true)
            ->where('code', 'VERIFY-COV-001')
            ->where('certificate.certificate_number', 'CERT-COV-001')
            ->where('certificate.course', 'Coverage Course')
            ->where('certificate.student', 'Coverage Student'));
});

test('an unknown certificate verification code reports invalid without details', function () {
    $this->get('/verify/VERIFY-COV-MISSING')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Public/VerifyCertificate')
            ->where('valid', false)
            ->where('certificate', null));
});

// --- Quotation approve/reject (only another-client 403 was covered) ---

test('the owning client can approve a sent quotation exactly once', function () {
    [$owner, $quotation] = covClientQuotation();

    $this->actingAs($owner)
        ->from("/client/quotations/{$quotation->id}")
        ->post("/client/quotations/{$quotation->id}/approve")
        ->assertRedirect("/client/quotations/{$quotation->id}")
        ->assertSessionHas('success');

    expect($quotation->refresh()->status)->toBe('approved')
        ->and(SystemLog::query()->where('event', 'quotation.approved')->where('user_id', $owner->id)->exists())->toBeTrue();

    // Policy requires status 'sent', so a second approval is forbidden
    // and leaves the approved status untouched.
    $this->actingAs($owner)
        ->post("/client/quotations/{$quotation->id}/approve")
        ->assertForbidden();

    expect($quotation->refresh()->status)->toBe('approved');
});

test('the owning client can reject a sent quotation with a reason', function () {
    [$owner, $quotation] = covClientQuotation();

    $this->actingAs($owner)
        ->from("/client/quotations/{$quotation->id}")
        ->post("/client/quotations/{$quotation->id}/reject", [
            'rejection_reason' => 'Budget too high',
        ])
        ->assertRedirect("/client/quotations/{$quotation->id}")
        ->assertSessionHas('success');

    $quotation->refresh();
    expect($quotation->status)->toBe('rejected')
        ->and($quotation->notes)->toContain('Budget too high')
        ->and(SystemLog::query()->where('event', 'quotation.rejected')->where('user_id', $owner->id)->exists())->toBeTrue();
});

// --- Enrollment: paid and draft courses (only free happy path was covered) ---

test('enrolling in a paid course creates a pending enrollment without access', function () {
    $student = covUser('student');
    $course = Course::factory()->create([
        'pricing_type' => 'paid',
        'price' => 100000,
        'sale_price' => 80000,
        'status' => 'published',
        'published_at' => now(),
    ]);

    $this->actingAs($student)
        ->post(route('student.courses.enroll', $course->slug))
        ->assertRedirect(route('courses.show', $course->slug));

    $enrollment = Enrollment::query()
        ->where('student_id', $student->id)
        ->where('course_id', $course->id)
        ->firstOrFail();

    expect($enrollment->status)->toBe('pending')
        ->and((float) $enrollment->price_paid)->toBe(80000.0);
});

test('enrolling in a draft course is rejected and creates no enrollment', function () {
    $student = covUser('student');
    $draft = Course::factory()->draft()->create();

    $this->actingAs($student)
        ->from(route('courses.show', $draft->slug))
        ->post(route('student.courses.enroll', $draft->slug))
        ->assertSessionHasErrors('course');

    expect(Enrollment::query()->count())->toBe(0);
});

// --- API enrollment authz / idempotency (only free student enroll was covered) ---

test('api enrollment is student-only and idempotent for duplicates', function () {
    $course = Course::factory()->create(['pricing_type' => 'free', 'price' => 0]);
    $instructor = covUser('instructor');
    $student = covUser('student');

    $this->actingAs($instructor, 'sanctum')
        ->postJson("/api/v1/courses/{$course->id}/enroll")
        ->assertStatus(403)
        ->assertJsonPath('error.code', 'forbidden');

    $first = $this->actingAs($student, 'sanctum')
        ->postJson("/api/v1/courses/{$course->id}/enroll")
        ->assertStatus(201)
        ->assertJsonPath('data.status', 'active');

    // Duplicate enroll returns the existing enrollment with 200, no new row.
    $this->actingAs($student, 'sanctum')
        ->postJson("/api/v1/courses/{$course->id}/enroll")
        ->assertOk()
        ->assertJsonPath('data.id', $first->json('data.id'));

    expect(Enrollment::query()->where('student_id', $student->id)->count())->toBe(1);
});

test('api enrollment in a paid course stays pending and draft courses fail validation', function () {
    $student = covUser('student');
    $paid = Course::factory()->create([
        'pricing_type' => 'paid',
        'price' => 50000,
        'sale_price' => null,
        'status' => 'published',
        'published_at' => now(),
    ]);
    $draft = Course::factory()->draft()->create();

    $this->actingAs($student, 'sanctum')
        ->postJson("/api/v1/courses/{$paid->id}/enroll")
        ->assertStatus(201)
        ->assertJsonPath('data.status', 'pending');

    $this->actingAs($student, 'sanctum')
        ->postJson("/api/v1/courses/{$draft->id}/enroll")
        ->assertStatus(422)
        ->assertJsonPath('success', false)
        ->assertJsonPath('error.code', 'validation_failed');

    expect(Enrollment::query()->where('course_id', $draft->id)->count())->toBe(0);
});

// --- Portal i18n group shared to Inertia (guards the new lang group wiring) ---

test('portal translations are shared with Burmese default and English fallback', function () {
    // Default locale is Burmese: migrated portal strings come from lang/my,
    // strings still shown in English today fall back to lang/en.
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('locale', 'my')
            ->where('translations.portal.courses', 'သင်တန်းများ')
            ->where('translations.portal.landing_page', 'Landing Page')
            ->where('translations.common.view_all', 'အားလုံးကြည့်ရန်')
            ->where('translations.common.previous', 'Previous'));

    $this->withSession(['locale' => 'en'])
        ->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('locale', 'en')
            ->where('translations.portal.courses', 'Courses')
            ->where('translations.portal.manage_students', 'Manage Students')
            ->where('translations.common.view_all', 'View all'));
});

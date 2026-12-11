<?php

use App\Models\Client;
use App\Models\Course;
use App\Models\CourseCategory;
use App\Models\Invoice;
use App\Models\LiveSession;
use App\Models\Quotation;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function secUser(string $role): User
{
    $user = User::factory()->create(['status' => 'active', 'email_verified_at' => now()]);
    $user->assignRole($role);

    return $user;
}

test('student api token cannot list or read solutions invoices', function () {
    $clientUser = secUser('client');
    $client = Client::query()->create([
        'user_id' => $clientUser->id,
        'company_name' => 'Secret Co',
        'company_email' => $clientUser->email,
        'status' => 'active',
    ]);
    $invoice = Invoice::query()->create([
        'client_id' => $client->id,
        'invoice_number' => 'INV-SEC-1',
        'total' => 50000,
        'due_date' => now()->addDay()->toDateString(),
        'status' => 'sent',
    ]);

    $student = secUser('student');

    $this->actingAs($student, 'sanctum')->getJson('/api/v1/invoices')
        ->assertOk()
        ->assertJsonPath('meta.pagination.total', 0);

    $this->actingAs($student, 'sanctum')->getJson('/api/v1/invoices/'.$invoice->id)
        ->assertStatus(403);
});

test('student cannot view a course-bound live session they are not enrolled in', function () {
    $instructor = secUser('instructor');
    $category = CourseCategory::query()->create(['name' => 'Web', 'slug' => 'web-sec', 'is_active' => true, 'position' => 1]);
    $course = Course::query()->create([
        'category_id' => $category->id,
        'instructor_id' => $instructor->id,
        'title' => 'Paid Course',
        'slug' => 'paid-course-sec',
        'description' => 'Desc',
        'price' => 10000,
        'pricing_type' => 'paid',
        'status' => 'published',
        'level' => 'beginner',
        'language' => 'en',
        'duration' => 5,
        'published_at' => now(),
    ]);
    $session = LiveSession::query()->create([
        'course_id' => $course->id,
        'instructor_id' => $instructor->id,
        'title' => 'Paid Live',
        'scheduled_at' => now()->addDay(),
        'duration_minutes' => 60,
        'status' => LiveSession::STATUS_SCHEDULED,
    ]);

    $student = secUser('student');

    $this->actingAs($student)->get('/student/live-classes/'.$session->id)->assertStatus(403);
    $this->actingAs($student)->postJson('/student/live-classes/'.$session->id.'/join')->assertStatus(403);
});

test('student cannot message an arbitrary user', function () {
    $student = secUser('student');
    $stranger = secUser('student');

    $this->actingAs($student)
        ->post('/student/messages', ['recipient_id' => $stranger->id, 'body' => 'hi'])
        ->assertStatus(403);

    $this->assertDatabaseCount('messages', 0);
});

test('quotation policy does not authorize students', function () {
    $clientUser = secUser('client');
    $client = Client::query()->create([
        'user_id' => $clientUser->id,
        'company_name' => 'Quote Co',
        'company_email' => $clientUser->email,
        'status' => 'active',
    ]);
    $quotation = Quotation::query()->create([
        'client_id' => $client->id,
        'quotation_number' => 'QUO-SEC-1',
        'total' => 10000,
        'status' => 'sent',
    ]);

    expect(secUser('student')->can('view', $quotation))->toBeFalse()
        ->and($clientUser->can('view', $quotation))->toBeTrue();
});

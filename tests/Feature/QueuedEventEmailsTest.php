<?php

use App\Models\Assignment;
use App\Models\Client;
use App\Models\Course;
use App\Models\CourseCategory;
use App\Models\Enrollment;
use App\Models\Invoice;
use App\Models\Project;
use App\Models\Submission;
use App\Models\User;
use App\Notifications\AssignmentPublished;
use App\Notifications\EnrollmentConfirmed;
use App\Notifications\InvoiceIssued;
use App\Notifications\PaymentRecorded;
use App\Notifications\ProjectStatusChanged;
use App\Notifications\SubmissionGraded;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
    Notification::fake();
});

function qeUser(string $role): User
{
    $user = User::factory()->create(['status' => 'active', 'email_verified_at' => now()]);
    $user->assignRole($role);

    return $user;
}

function qeCourse(User $instructor, string $slug): Course
{
    $category = CourseCategory::query()->create(['name' => 'Web', 'slug' => 'web-'.$slug, 'is_active' => true, 'position' => 1]);

    return Course::query()->create([
        'category_id' => $category->id,
        'instructor_id' => $instructor->id,
        'title' => 'Course '.$slug,
        'slug' => $slug,
        'description' => 'Desc',
        'price' => 0,
        'pricing_type' => 'free',
        'status' => 'published',
        'level' => 'beginner',
        'language' => 'en',
        'duration' => 5,
        'published_at' => now(),
    ]);
}

function qeClient(): array
{
    $user = qeUser('client');
    $client = Client::query()->create([
        'user_id' => $user->id,
        'company_name' => 'Acme',
        'company_email' => $user->email,
        'status' => 'active',
    ]);

    return [$user, $client];
}

test('enrolling queues an enrollment email once, not on duplicate enroll', function () {
    $course = qeCourse(qeUser('instructor'), 'qe-enroll');
    $student = qeUser('student');

    $this->actingAs($student)->post(route('student.courses.enroll', $course->slug))->assertRedirect();
    Notification::assertSentTo($student, EnrollmentConfirmed::class);

    $this->actingAs($student)->post(route('student.courses.enroll', $course->slug))->assertRedirect();
    Notification::assertSentToTimes($student, EnrollmentConfirmed::class, 1);
});

test('publishing an assignment emails actively enrolled students only', function () {
    $instructor = qeUser('instructor');
    $course = qeCourse($instructor, 'qe-assignment');
    $active = qeUser('student');
    $pending = qeUser('student');
    Enrollment::create(['student_id' => $active->id, 'course_id' => $course->id, 'status' => 'active', 'price_paid' => 0, 'enrolled_at' => now()]);
    Enrollment::create(['student_id' => $pending->id, 'course_id' => $course->id, 'status' => 'pending', 'price_paid' => 0, 'enrolled_at' => now()]);

    $this->actingAs($instructor)->post(route('instructor.assignments.store'), [
        'course_id' => $course->id,
        'title' => 'Homework 1',
        'instructions' => 'Do it',
        'max_score' => 100,
    ])->assertRedirect()->assertSessionHasNoErrors();

    Notification::assertSentTo($active, AssignmentPublished::class);
    Notification::assertNotSentTo($pending, AssignmentPublished::class);
});

test('grading a submission emails the student', function () {
    $instructor = qeUser('instructor');
    $course = qeCourse($instructor, 'qe-grading');
    $student = qeUser('student');
    $assignment = Assignment::create(['course_id' => $course->id, 'title' => 'HW', 'instructions' => 'x', 'max_score' => 50]);
    $submission = Submission::create(['assignment_id' => $assignment->id, 'student_id' => $student->id, 'content' => 'answer', 'status' => 'submitted', 'submitted_at' => now()]);

    $this->actingAs($instructor)
        ->post(route('instructor.assignments.submissions.grade', [$assignment->id, $submission->id]), [
            'score' => 42,
            'feedback' => 'Good work',
        ])->assertRedirect()->assertSessionHasNoErrors();

    Notification::assertSentTo($student, SubmissionGraded::class);
    expect($submission->fresh()->status)->toBe('graded');
});

test('project transition emails the client', function () {
    $admin = qeUser('admin');
    $admin->assignRole(Role::findOrCreate('super-admin', 'web')); // Solutions gate (2026-12-26)
    [$clientUser, $client] = qeClient();
    $project = Project::query()->create(['client_id' => $client->id, 'title' => 'Site', 'status' => 'inquiry']);

    $this->actingAs($admin)
        ->post(route('admin.solutions.projects.transition', $project->id), ['status' => 'reviewing'])
        ->assertRedirect()->assertSessionHasNoErrors();

    Notification::assertSentTo($clientUser, ProjectStatusChanged::class, function ($notification) {
        return $notification->fromStatus === 'inquiry' && $notification->toStatus === 'reviewing';
    });
});

test('issuing an invoice and recording a payment email the client; drafts do not', function () {
    $admin = qeUser('admin');
    $admin->assignRole(Role::findOrCreate('super-admin', 'web')); // Solutions gate (2026-12-26)
    [$clientUser, $client] = qeClient();

    $payload = [
        'client_id' => $client->id,
        'invoice_number' => 'INV-QE-1',
        'subtotal' => 100000,
        'tax_amount' => 0,
        'total' => 100000,
        'due_date' => now()->addDays(7)->toDateString(),
        'status' => 'draft',
        'items' => [['description' => 'Work', 'quantity' => 1, 'unit_price' => 100000, 'total' => 100000]],
    ];

    $this->actingAs($admin)->post(route('admin.finance.invoices.store'), $payload)
        ->assertRedirect()->assertSessionHasNoErrors();
    Notification::assertNotSentTo($clientUser, InvoiceIssued::class);

    $invoice = Invoice::query()->where('invoice_number', 'INV-QE-1')->firstOrFail();
    $this->actingAs($admin)->put(route('admin.finance.invoices.update', $invoice->id), [
        'client_id' => $client->id,
        'invoice_number' => 'INV-QE-1',
        'subtotal' => 100000,
        'tax_amount' => 0,
        'total' => 100000,
        'due_date' => now()->addDays(7)->toDateString(),
        'status' => 'sent',
    ])->assertRedirect()->assertSessionHasNoErrors();
    Notification::assertSentTo($clientUser, InvoiceIssued::class);

    $this->actingAs($admin)->post(route('admin.finance.invoices.payments.store', $invoice->id), [
        'amount' => 40000,
        'method' => 'bank_transfer',
    ])->assertRedirect()->assertSessionHasNoErrors();
    Notification::assertSentTo($clientUser, PaymentRecorded::class);
    expect($invoice->fresh()->status)->toBe('partial');
});

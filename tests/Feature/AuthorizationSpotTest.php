<?php

/**
 * Authorization spot-tests for critical cross-owner flows that had no
 * HTTP-level coverage: client invoice print/pay + project updates +
 * milestone attachment download + support tickets, student notification
 * read + quiz attempt results + certificate show + payments/orders
 * scoping, instructor quiz/assignment/earnings of another instructor,
 * admin writes attempted by non-staff roles, and API token scoping
 * (enroll role gate, project/enrollment scoping, profile escalation).
 */

use App\Models\Assignment;
use App\Models\Certificate;
use App\Models\Client;
use App\Models\Course;
use App\Models\CoursePayment;
use App\Models\Enrollment;
use App\Models\Invoice;
use App\Models\MilestoneAttachment;
use App\Models\Order;
use App\Models\Project;
use App\Models\ProjectMilestone;
use App\Models\ProjectUpdate;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\StudentNotification;
use App\Models\SupportTicket;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function azUser(string $role): User
{
    $user = User::factory()->create(['status' => 'active', 'email_verified_at' => now()]);
    $user->assignRole($role);

    return $user;
}

/** @return array{0: User, 1: Client} */
function azClient(string $company): array
{
    $user = azUser('client');
    $client = Client::create([
        'user_id' => $user->id,
        'company_name' => $company,
        'company_email' => $user->email,
        'status' => 'active',
    ]);

    return [$user, $client];
}

test('client cannot print or pay another clients invoice', function () {
    [, $ownerClient] = azClient('Owner Co');
    [$other] = azClient('Other Co');
    $invoice = Invoice::create([
        'client_id' => $ownerClient->id,
        'invoice_number' => 'INV-AZ-1',
        'subtotal' => 50000,
        'tax_amount' => 9000,
        'total' => 59000,
        'paid_amount' => 0,
        'due_date' => now()->addDay()->toDateString(),
        'status' => 'sent',
    ]);

    $this->actingAs($other)->get("/client/invoices/{$invoice->id}/print")->assertForbidden();
    $this->actingAs($other)->post("/client/invoices/{$invoice->id}/pay", ['amount' => 59000])->assertForbidden();
    expect((float) $invoice->refresh()->paid_amount)->toBe(0.0);
});

test('client cannot add an update to, or download attachments from, another clients project', function () {
    [$owner, $ownerClient] = azClient('Owner Co');
    [$other] = azClient('Other Co');
    $project = Project::create([
        'client_id' => $ownerClient->id,
        'title' => 'Owner Project',
        'description' => 'd',
        'status' => 'in_progress',
    ]);
    $milestone = ProjectMilestone::create([
        'project_id' => $project->id,
        'title' => 'Milestone',
        'status' => 'pending',
        'completion_percentage' => 0,
    ]);
    Storage::fake('local');
    Storage::disk('local')->put('milestone-attachments/secret.txt', 'secret');
    $attachment = MilestoneAttachment::create([
        'project_milestone_id' => $milestone->id,
        'uploaded_by' => $owner->id,
        'file_path' => 'milestone-attachments/secret.txt',
        'original_name' => 'secret.txt',
        'file_type' => 'text/plain',
        'file_size' => 6,
    ]);

    $this->actingAs($other)
        ->post("/client/projects/{$project->id}/updates", ['content' => 'Intrusion'])
        ->assertForbidden();
    expect(ProjectUpdate::query()->count())->toBe(0);

    $this->actingAs($other)
        ->get("/client/milestones/{$milestone->id}/attachments/{$attachment->id}/download")
        ->assertForbidden();
    // The owning client can still download it.
    $this->actingAs($owner)
        ->get("/client/milestones/{$milestone->id}/attachments/{$attachment->id}/download")
        ->assertOk();
});

test('client cannot view or reply to another clients support ticket', function () {
    [$owner] = azClient('Owner Co');
    [$other] = azClient('Other Co');
    $ticket = SupportTicket::create([
        'client_id' => $owner->id,
        'subject' => 'Owner ticket',
        'status' => 'open',
        'priority' => 1,
    ]);

    $this->actingAs($other)->get("/client/support/{$ticket->id}")->assertForbidden();
    $this->actingAs($other)
        ->post("/client/support/{$ticket->id}/messages", ['message' => 'Intrusion'])
        ->assertForbidden();
    expect($ticket->messages()->count())->toBe(0);
});

test('student cannot mark another students notification read or view their certificate', function () {
    $owner = azUser('student');
    $other = azUser('student');
    $notification = StudentNotification::create([
        'user_id' => $owner->id,
        'type' => 'info',
        'title' => 'Private',
        'message' => 'hi',
        'is_read' => false,
    ]);
    $course = Course::factory()->create();
    $enrollment = Enrollment::create([
        'student_id' => $owner->id,
        'course_id' => $course->id,
        'status' => 'completed',
        'price_paid' => 0,
        'enrolled_at' => now(),
    ]);
    $certificate = Certificate::create([
        'enrollment_id' => $enrollment->id,
        'certificate_number' => 'CERT-AZ-1',
        'issued_at' => now(),
    ]);

    $this->actingAs($other)->post("/student/notifications/{$notification->id}/read")->assertForbidden();
    expect($notification->refresh()->is_read)->toBeFalse();

    $this->actingAs($other)->get("/student/certificates/{$certificate->id}")->assertForbidden();
    $this->actingAs($owner)->get("/student/certificates/{$certificate->id}")->assertOk();
});

test('student cannot view another students quiz attempt results', function () {
    $owner = azUser('student');
    $other = azUser('student');
    $course = Course::factory()->create();
    foreach ([$owner, $other] as $student) {
        Enrollment::create([
            'student_id' => $student->id,
            'course_id' => $course->id,
            'status' => 'active',
            'price_paid' => 0,
            'enrolled_at' => now(),
        ]);
    }
    $quiz = Quiz::create(['course_id' => $course->id, 'title' => 'Quiz', 'pass_mark' => 60]);
    $attempt = QuizAttempt::create([
        'quiz_id' => $quiz->id,
        'student_id' => $owner->id,
        'status' => 'passed',
        'score' => 90,
        'started_at' => now(),
        'completed_at' => now(),
    ]);

    $this->actingAs($other)->get("/student/quizzes/{$quiz->id}/results/{$attempt->id}")->assertForbidden();
    $this->actingAs($owner)->get("/student/quizzes/{$quiz->id}/results/{$attempt->id}")->assertOk();
});

test('student payments and orders indexes contain only their own records', function () {
    $student = azUser('student');
    $other = azUser('student');
    $course = Course::factory()->create();
    foreach ([$student, $other] as $owner) {
        CoursePayment::create([
            'student_id' => $owner->id,
            'course_id' => $course->id,
            'amount' => 50000,
            'method' => 'kbzpay',
            'status' => 'approved',
        ]);
        Order::create(['student_id' => $owner->id, 'total' => 50000, 'status' => 'paid']);
    }

    $this->actingAs($student)->get('/student/payments')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('payments.total', 1));
    $this->actingAs($student)->get('/student/orders')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('orders.total', 1));
});

test('instructor cannot view, update or delete another instructors quiz, assignment or earnings', function () {
    $owner = azUser('instructor');
    $other = azUser('instructor');
    $course = Course::factory()->create(['instructor_id' => $owner->id]);
    $quiz = Quiz::create(['course_id' => $course->id, 'title' => 'Owner Quiz', 'pass_mark' => 60]);
    $assignment = Assignment::create([
        'course_id' => $course->id,
        'title' => 'Owner Assignment',
        'instructions' => 'Do it',
        'max_score' => 100,
    ]);

    $this->actingAs($other)->get("/instructor/quizzes/{$quiz->id}")->assertForbidden();
    $this->actingAs($other)->put("/instructor/quizzes/{$quiz->id}", ['title' => 'Hijacked', 'pass_mark' => 10])->assertForbidden();
    $this->actingAs($other)->delete("/instructor/quizzes/{$quiz->id}")->assertForbidden();
    $this->actingAs($other)->get("/instructor/quizzes/{$quiz->id}/results")->assertForbidden();
    expect($quiz->refresh()->title)->toBe('Owner Quiz');

    $this->actingAs($other)->get("/instructor/assignments/{$assignment->id}")->assertForbidden();
    $this->actingAs($other)->get("/instructor/earnings/{$course->id}")->assertForbidden();
    $this->actingAs($owner)->get("/instructor/earnings/{$course->id}")->assertOk();
});

test('student, client and instructor roles cannot perform admin writes', function (string $role) {
    $user = $role === 'client' ? azClient('Co')[0] : azUser($role);
    $student = azUser('student');
    $course = Course::factory()->create();
    $payment = CoursePayment::create([
        'student_id' => $student->id,
        'course_id' => $course->id,
        'amount' => 50000,
        'method' => 'kbzpay',
        'status' => 'pending',
    ]);

    $this->actingAs($user)->post("/admin/academy/payments/{$payment->id}/approve")->assertForbidden();
    $this->actingAs($user)->post("/admin/academy/payments/{$payment->id}/refund")->assertForbidden();
    $this->actingAs($user)->get('/admin/dashboard')->assertForbidden();
    expect($payment->refresh()->status)->toBe('pending');
    expect(Enrollment::query()->where('student_id', $student->id)->count())->toBe(0);
})->with(['student', 'client', 'instructor']);

test('api tokens are scoped: non-students cannot enroll, enrollments and projects are owner-only', function () {
    $course = Course::factory()->create(['status' => 'published', 'published_at' => now(), 'price' => 0, 'pricing_type' => 'free']);
    $instructor = azUser('instructor');
    [$clientUser, $client] = azClient('Api Co');
    $project = Project::create([
        'client_id' => $client->id,
        'title' => 'Client Project',
        'description' => 'd',
        'status' => 'in_progress',
    ]);

    $this->actingAs($instructor, 'sanctum')
        ->postJson("/api/v1/courses/{$course->id}/enroll")
        ->assertForbidden();
    $this->actingAs($clientUser, 'sanctum')
        ->postJson("/api/v1/courses/{$course->id}/enroll")
        ->assertForbidden();
    expect(Enrollment::query()->count())->toBe(0);

    $student = azUser('student');
    $otherStudent = azUser('student');
    Enrollment::create([
        'student_id' => $otherStudent->id,
        'course_id' => $course->id,
        'status' => 'active',
        'price_paid' => 0,
        'enrolled_at' => now(),
    ]);

    // Student token: enrollments list is empty (the only enrollment is
    // another student's) and client projects are invisible.
    $this->actingAs($student, 'sanctum')->getJson('/api/v1/enrollments')
        ->assertOk()
        ->assertJsonPath('meta.pagination.total', 0);
    $this->actingAs($student, 'sanctum')->getJson('/api/v1/projects')
        ->assertOk()
        ->assertJsonPath('meta.pagination.total', 0);
    $this->actingAs($student, 'sanctum')->getJson("/api/v1/projects/{$project->id}")
        ->assertForbidden();
});

test('api profile update cannot escalate role, status or email', function () {
    $student = azUser('student');
    $originalEmail = $student->email;

    $this->actingAs($student, 'sanctum')
        ->patchJson('/api/v1/me', [
            'name' => 'Renamed',
            'email' => 'attacker@example.com',
            'status' => 'suspended',
            'roles' => ['admin'],
        ])
        ->assertOk()
        ->assertJsonPath('data.name', 'Renamed')
        ->assertJsonPath('data.email', $originalEmail)
        ->assertJsonPath('data.status', 'active')
        ->assertJsonPath('data.roles', ['student']);

    expect($student->refresh()->hasRole('admin'))->toBeFalse();
});

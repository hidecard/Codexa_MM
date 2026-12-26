<?php

use App\Models\Client;
use App\Models\Course;
use App\Models\CourseCategory;
use App\Models\Enrollment;
use App\Models\Invoice;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function audit26User(string $role): User
{
    $user = User::factory()->create(['status' => 'active', 'email_verified_at' => now()]);
    $user->assignRole($role);

    return $user;
}

function audit26SuperAdmin(): User
{
    $user = audit26User('admin');
    $user->assignRole(Role::findOrCreate('super-admin', 'web'));

    return $user;
}

function audit26Course(User $instructor, string $status = 'draft'): Course
{
    $category = CourseCategory::query()->create([
        'name' => 'Web', 'slug' => 'web-'.uniqid(), 'is_active' => true, 'position' => 1,
    ]);

    return Course::query()->create([
        'category_id' => $category->id,
        'instructor_id' => $instructor->id,
        'title' => 'Course '.uniqid(),
        'slug' => 'course-'.uniqid(),
        'price' => 0,
        'pricing_type' => 'free',
        'status' => $status,
        'level' => 'beginner',
        'language' => 'my',
        'duration' => 1,
        'published_at' => $status === 'published' ? now() : null,
    ]);
}

test('invoice items recalculation uses configured tax rate and manual override wins', function () {
    $superAdmin = audit26SuperAdmin();
    $clientUser = audit26User('client');
    $client = Client::query()->create(['user_id' => $clientUser->id, 'company_name' => 'Acme', 'status' => 'active']);
    $invoice = Invoice::query()->create([
        'client_id' => $client->id, 'invoice_number' => 'INV-AUDIT-1',
        'subtotal' => 100000, 'tax_amount' => 0, 'total' => 100000, 'paid_amount' => 0,
        'due_date' => now()->addDays(7)->toDateString(), 'status' => 'draft',
    ]);
    $item = $invoice->items()->create(['description' => 'Build', 'quantity' => 1, 'unit_price' => 100000, 'total' => 100000, 'position' => 0]);

    config(['solutions.tax_rate' => 0.05]);
    $this->actingAs($superAdmin)->post(route('admin.finance.invoices.items.update', $invoice), [
        'items' => [['id' => $item->id, 'description' => 'Build', 'quantity' => 1, 'unit_price' => 100000, 'total' => 100000, 'position' => 0]],
    ])->assertRedirect();
    expect((float) $invoice->fresh()->tax_amount)->toBe(5000.0)
        ->and((float) $invoice->fresh()->total)->toBe(105000.0);

    $this->actingAs($superAdmin)->post(route('admin.finance.invoices.items.update', $invoice), [
        'items' => [['id' => $item->id, 'description' => 'Build', 'quantity' => 1, 'unit_price' => 100000, 'total' => 100000, 'position' => 0]],
        'tax_amount' => 1234,
    ])->assertRedirect();
    expect((float) $invoice->fresh()->tax_amount)->toBe(1234.0);
});

test('quiz max_attempts caps completed attempts and null stays unlimited', function () {
    $instructor = audit26User('instructor');
    $student = audit26User('student');
    $course = audit26Course($instructor, 'published');
    Enrollment::query()->create([
        'student_id' => $student->id, 'course_id' => $course->id,
        'status' => 'active', 'price_paid' => 0, 'enrolled_at' => now(),
    ]);
    $quiz = Quiz::query()->create([
        'course_id' => $course->id, 'title' => 'Capped', 'pass_mark' => 60, 'max_attempts' => 1,
    ]);
    QuizAttempt::query()->create([
        'quiz_id' => $quiz->id, 'student_id' => $student->id,
        'score' => 40, 'status' => 'failed', 'started_at' => now(), 'completed_at' => now(),
    ]);

    $this->actingAs($student)->post(route('student.quizzes.start', $quiz))
        ->assertRedirect(route('student.quizzes.show', $quiz))
        ->assertSessionHas('error');
    expect(QuizAttempt::query()->where('quiz_id', $quiz->id)->count())->toBe(1);

    $quiz->update(['max_attempts' => null]);
    $this->actingAs($student)->post(route('student.quizzes.start', $quiz))->assertRedirect();
    expect(QuizAttempt::query()->where('quiz_id', $quiz->id)->where('status', 'in_progress')->count())->toBe(1);
});

test('instructor submits for review instead of self-publishing and admin approves', function () {
    $instructor = audit26User('instructor');
    $admin = audit26User('admin');
    $course = audit26Course($instructor, 'draft');
    $payload = [
        'category_id' => $course->category_id, 'title' => $course->title, 'slug' => $course->slug,
        'price' => 0, 'pricing_type' => 'free', 'level' => 'beginner', 'language' => 'my', 'duration' => 1,
    ];

    $this->actingAs($instructor)->put(route('instructor.courses.update', $course), [...$payload, 'status' => 'published'])
        ->assertSessionHasErrors('status');
    expect($course->fresh()->status)->toBe('draft');

    $this->actingAs($instructor)->put(route('instructor.courses.update', $course), [...$payload, 'status' => 'review'])
        ->assertRedirect();
    expect($course->fresh()->status)->toBe('review');

    $this->actingAs($admin)->post(route('admin.academy.courses.approve', $course))->assertRedirect();
    expect($course->fresh()->status)->toBe('published')
        ->and($course->fresh()->published_at)->not->toBeNull();
});

test('solutions admin is super-admin only while academy admin still works for admin', function () {
    $admin = audit26User('admin');
    $superAdmin = audit26SuperAdmin();

    $this->actingAs($admin)->get(route('admin.solutions.clients.index'))->assertForbidden();
    $this->actingAs($admin)->get(route('admin.finance.invoices.index'))->assertForbidden();
    $this->actingAs($admin)->get(route('admin.academy.courses.index'))->assertOk();

    $this->actingAs($superAdmin)->get(route('admin.solutions.clients.index'))->assertOk();
});

test('locale defaults to my for guests, cookie wins, admin defaults to en', function () {
    $this->get('/')->assertOk();
    expect(app()->getLocale())->toBe('my');

    $this->withCookie('locale', 'en')->get('/')->assertOk();
    expect(app()->getLocale())->toBe('en');

    $admin = audit26User('admin');
    $this->actingAs($admin)->get(route('admin.academy.courses.index'))->assertOk();
    expect(app()->getLocale())->toBe('en');
});

test('live session requires a course', function () {
    $admin = audit26User('admin');
    $instructor = audit26User('instructor');

    $this->actingAs($admin)->post(route('admin.academy.live-classes.store'), [
        'instructor_id' => $instructor->id,
        'title' => 'Standalone live',
        'scheduled_at' => now()->addDay()->toDateTimeString(),
        'duration_minutes' => 60,
    ])->assertSessionHasErrors('course_id');
});

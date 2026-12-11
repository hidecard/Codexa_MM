<?php

use App\Models\Client;
use App\Models\Course;
use App\Models\CourseCategory;
use App\Models\Enrollment;
use App\Models\Invoice;
use App\Models\Project;
use App\Models\StudentNotification;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function apiUser(string $role, array $overrides = []): User
{
    $user = User::factory()->create(array_merge([
        'status' => 'active',
        'email_verified_at' => now(),
        'password' => Hash::make('secret-password'),
    ], $overrides));
    $user->assignRole($role);

    return $user;
}

function apiCourse(string $slug, string $status = 'published'): Course
{
    $category = CourseCategory::query()->create(['name' => 'Web', 'slug' => 'web-'.$slug, 'is_active' => true, 'position' => 1]);
    $instructor = apiUser('instructor');

    return Course::query()->create([
        'category_id' => $category->id,
        'instructor_id' => $instructor->id,
        'title' => 'Course '.$slug,
        'slug' => $slug,
        'description' => 'Desc',
        'price' => 0,
        'pricing_type' => 'free',
        'status' => $status,
        'level' => 'beginner',
        'language' => 'en',
        'duration' => 5,
        'published_at' => $status === 'published' ? now() : null,
    ]);
}

test('login returns a sanctum token in the envelope and rejects bad credentials', function () {
    $student = apiUser('student', ['email' => 'api@test.com']);

    $this->postJson('/api/v1/auth/login', ['email' => 'api@test.com', 'password' => 'wrong'])
        ->assertStatus(422)
        ->assertJsonPath('success', false)
        ->assertJsonPath('error.code', 'validation_failed');

    $response = $this->postJson('/api/v1/auth/login', ['email' => 'api@test.com', 'password' => 'secret-password', 'device_name' => 'phone'])
        ->assertOk()
        ->assertJsonPath('success', true)
        ->assertJsonPath('data.user.email', 'api@test.com')
        ->assertJsonPath('data.token_type', 'Bearer');

    $token = $response->json('data.token');
    expect($token)->toBeString()->not->toBeEmpty();

    $this->withToken($token)->getJson('/api/v1/me')
        ->assertOk()
        ->assertJsonPath('data.id', $student->id);

    $this->withToken($token)->postJson('/api/v1/auth/logout')->assertOk();
    // The in-process test app caches the resolved guard user; a real
    // follow-up request re-resolves the (now deleted) token and 401s.
    $this->app['auth']->forgetGuards();
    $this->withToken($token)->getJson('/api/v1/me')
        ->assertStatus(401)
        ->assertJsonPath('error.code', 'unauthenticated');
});

test('unauthenticated and not-found errors use the envelope', function () {
    $this->getJson('/api/v1/me')
        ->assertStatus(401)
        ->assertJsonPath('success', false)
        ->assertJsonPath('error.code', 'unauthenticated');

    $this->getJson('/api/v1/courses/999999')
        ->assertStatus(404)
        ->assertJsonPath('error.code', 'not_found');
});

test('public course list is paginated and hides drafts; student can enroll via api', function () {
    $course = apiCourse('api-course');
    apiCourse('api-draft', 'draft');
    $student = apiUser('student');

    $this->getJson('/api/v1/courses?per_page=10')
        ->assertOk()
        ->assertJsonPath('success', true)
        ->assertJsonPath('meta.pagination.total', 1)
        ->assertJsonPath('data.0.slug', 'api-course');

    $this->actingAs($student, 'sanctum')
        ->postJson('/api/v1/courses/'.$course->id.'/enroll')
        ->assertStatus(201)
        ->assertJsonPath('data.status', 'active');

    expect(Enrollment::query()->where('student_id', $student->id)->count())->toBe(1);

    $this->actingAs($student, 'sanctum')->getJson('/api/v1/enrollments')
        ->assertOk()
        ->assertJsonPath('meta.pagination.total', 1)
        ->assertJsonPath('data.0.course.slug', 'api-course');
});

test('projects and invoices are scoped to the owning client', function () {
    $owner = apiUser('client');
    $ownerClient = Client::query()->create(['user_id' => $owner->id, 'company_name' => 'Owner Co', 'status' => 'active']);
    $other = apiUser('client');
    $otherClient = Client::query()->create(['user_id' => $other->id, 'company_name' => 'Other Co', 'status' => 'active']);

    $project = Project::query()->create(['client_id' => $ownerClient->id, 'title' => 'Owner Site', 'status' => 'in_progress']);
    Project::query()->create(['client_id' => $otherClient->id, 'title' => 'Other Site', 'status' => 'in_progress']);
    $invoice = Invoice::query()->create(['client_id' => $ownerClient->id, 'invoice_number' => 'INV-API-1', 'total' => 50000, 'due_date' => now()->addDay()->toDateString(), 'status' => 'sent']);
    Invoice::query()->create(['client_id' => $otherClient->id, 'invoice_number' => 'INV-API-2', 'total' => 50000, 'due_date' => now()->addDay()->toDateString(), 'status' => 'sent']);

    $this->actingAs($owner, 'sanctum')->getJson('/api/v1/projects')
        ->assertOk()
        ->assertJsonPath('meta.pagination.total', 1)
        ->assertJsonPath('data.0.title', 'Owner Site');

    $this->actingAs($other, 'sanctum')->getJson('/api/v1/projects/'.$project->id)
        ->assertStatus(403)
        ->assertJsonPath('error.code', 'forbidden');

    $this->actingAs($owner, 'sanctum')->getJson('/api/v1/invoices')
        ->assertOk()
        ->assertJsonPath('meta.pagination.total', 1)
        ->assertJsonPath('data.0.invoice_number', 'INV-API-1');

    $this->actingAs($other, 'sanctum')->getJson('/api/v1/invoices/'.$invoice->id)
        ->assertStatus(403);

    // A student (holds invoices.view) sees no client invoices.
    $student = apiUser('student');
    $this->actingAs($student, 'sanctum')->getJson('/api/v1/invoices')
        ->assertOk()
        ->assertJsonPath('meta.pagination.total', 0);
    $this->actingAs($student, 'sanctum')->getJson('/api/v1/invoices/'.$invoice->id)
        ->assertStatus(403);
});

test('notifications list, mark read and read-all are owner-scoped', function () {
    $student = apiUser('student');
    $other = apiUser('student');
    $mine = StudentNotification::create(['user_id' => $student->id, 'type' => 'info', 'title' => 'Hi', 'message' => 'Hello', 'is_read' => false]);
    StudentNotification::create(['user_id' => $other->id, 'type' => 'info', 'title' => 'Other', 'message' => 'Nope', 'is_read' => false]);

    $this->actingAs($student, 'sanctum')->getJson('/api/v1/notifications?unread=1')
        ->assertOk()
        ->assertJsonPath('meta.pagination.total', 1)
        ->assertJsonPath('data.0.title', 'Hi');

    $this->actingAs($other, 'sanctum')->postJson('/api/v1/notifications/'.$mine->id.'/read')
        ->assertStatus(403);

    $this->actingAs($student, 'sanctum')->postJson('/api/v1/notifications/read-all')
        ->assertOk()
        ->assertJsonPath('data.updated', 1);

    expect($mine->fresh()->is_read)->toBeTrue();
});

test('profile update validates and persists', function () {
    $student = apiUser('student');

    $this->actingAs($student, 'sanctum')->patchJson('/api/v1/me', ['theme' => 'neon'])
        ->assertStatus(422)
        ->assertJsonPath('error.code', 'validation_failed');

    $this->actingAs($student, 'sanctum')->patchJson('/api/v1/me', ['name' => 'New Name', 'theme' => 'dark'])
        ->assertOk()
        ->assertJsonPath('data.name', 'New Name')
        ->assertJsonPath('data.theme', 'dark');
});

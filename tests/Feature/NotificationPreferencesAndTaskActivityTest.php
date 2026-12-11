<?php

use App\Models\Client;
use App\Models\Enrollment;
use App\Models\NotificationPreference;
use App\Models\Project;
use App\Models\ProjectMilestone;
use App\Models\ProjectTask;
use App\Models\SystemLog;
use App\Models\User;
use App\Notifications\EnrollmentConfirmed;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function prefMakeUser(string $role = 'student'): User
{
    $user = User::factory()->create(['status' => 'active', 'email_verified_at' => now()]);
    $user->assignRole($role);

    return $user;
}

test('user can save own notification preferences and defaults apply without a row', function () {
    $user = prefMakeUser();

    expect(NotificationPreference::forUser($user)->email_enabled)->toBeTrue()
        ->and(NotificationPreference::emailEnabledFor($user))->toBeTrue();

    $this->actingAs($user)
        ->put('/notification-preferences', ['email_enabled' => false, 'in_app_enabled' => true])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $this->assertDatabaseHas('notification_preferences', [
        'user_id' => $user->id,
        'email_enabled' => false,
        'in_app_enabled' => true,
    ]);
    expect(NotificationPreference::emailEnabledFor($user->fresh()))->toBeFalse();
});

test('guest cannot update notification preferences', function () {
    $this->put('/notification-preferences', ['email_enabled' => false, 'in_app_enabled' => false])
        ->assertRedirect('/login');

    $this->assertDatabaseCount('notification_preferences', 0);
});

test('email preference off removes mail channel from queued event notifications', function () {
    $user = prefMakeUser();
    $enrollment = new Enrollment(['status' => 'active']);
    $notification = new EnrollmentConfirmed($enrollment);

    expect($notification->via($user))->toBe(['mail']);

    NotificationPreference::create([
        'user_id' => $user->id,
        'email_enabled' => false,
        'in_app_enabled' => true,
    ]);

    expect($notification->via($user->fresh()))->toBe([]);

    Notification::fake();
    $user->fresh()->notify($notification);
    Notification::assertNothingSent();
});

test('task lifecycle changes are recorded and shown on the client task page', function () {
    [$user, $client] = (function () {
        $user = prefMakeUser('client');
        $client = Client::query()->create([
            'user_id' => $user->id,
            'company_name' => 'Activity Co',
            'company_email' => $user->email,
            'status' => 'active',
        ]);

        return [$user, $client];
    })();

    $project = Project::query()->create([
        'client_id' => $client->id,
        'title' => 'Activity Project',
        'description' => 'desc',
        'status' => 'in_progress',
    ]);
    $milestone = ProjectMilestone::query()->create([
        'project_id' => $project->id,
        'title' => 'Milestone 1',
        'status' => 'in_progress',
    ]);

    $this->actingAs($user);
    $task = ProjectTask::query()->create([
        'milestone_id' => $milestone->id,
        'title' => 'Build homepage',
        'status' => 'todo',
        'priority' => 2,
    ]);
    $task->update(['status' => 'in_progress']);

    $events = SystemLog::query()
        ->where('context->subject_type', 'ProjectTask')
        ->where('context->id', $task->id)
        ->pluck('event')
        ->all();

    expect($events)->toContain('project.task_created')
        ->and($events)->toContain('project.task_status_changed');

    $this->actingAs($user)
        ->get('/client/tasks/'.$task->id)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Client/Tasks/Show')
            ->has('activity', 2));
});

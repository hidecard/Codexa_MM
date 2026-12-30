<?php

use App\Models\Client;
use App\Models\MilestoneAttachment;
use App\Models\Project;
use App\Models\ProjectMilestone;
use App\Models\ProjectTask;
use App\Models\ProjectTaskComment;
use App\Models\User;
use App\Notifications\MilestoneAssigned;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function tcUser(string $role): User
{
    $user = User::factory()->create(['status' => 'active', 'email_verified_at' => now()]);
    $user->assignRole($role);

    return $user;
}

function tcProject(): array
{
    $clientUser = tcUser('client');
    $client = Client::query()->create(['user_id' => $clientUser->id, 'company_name' => 'Acme', 'status' => 'active']);
    $project = Project::query()->create(['client_id' => $client->id, 'title' => 'Site', 'status' => 'in_progress']);
    $milestone = ProjectMilestone::query()->create(['project_id' => $project->id, 'title' => 'Phase 1', 'status' => 'in_progress']);
    $task = ProjectTask::query()->create(['milestone_id' => $milestone->id, 'title' => 'Build homepage', 'status' => 'todo', 'priority' => 2]);

    return [$clientUser, $client, $project, $milestone, $task];
}

test('client can comment on own task and sees it on the task page; other clients cannot', function () {
    [$clientUser, , , , $task] = tcProject();
    $otherClient = tcUser('client');
    Client::query()->create(['user_id' => $otherClient->id, 'company_name' => 'Other', 'status' => 'active']);

    $this->actingAs($clientUser)
        ->post(route('client.tasks.comments.store', $task->id), ['body' => 'Looks good so far.'])
        ->assertRedirect()->assertSessionHasNoErrors();

    expect(ProjectTaskComment::query()->count())->toBe(1);

    $this->actingAs($clientUser)->get(route('client.tasks.show', $task->id))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('Client/Tasks/Show')
            ->where('task.comments.0.body', 'Looks good so far.'));

    $this->actingAs($otherClient)
        ->post(route('client.tasks.comments.store', $task->id), ['body' => 'Sneaky'])
        ->assertForbidden();
    expect(ProjectTaskComment::query()->count())->toBe(1);
});

test('comment author can delete own comment, others cannot', function () {
    [$clientUser, , , , $task] = tcProject();
    $comment = $task->comments()->create(['user_id' => $clientUser->id, 'body' => 'Mine']);
    $otherClient = tcUser('client');
    Client::query()->create(['user_id' => $otherClient->id, 'company_name' => 'Other', 'status' => 'active']);

    $this->actingAs($otherClient)
        ->delete(route('client.tasks.comments.destroy', [$task->id, $comment->id]))
        ->assertForbidden();

    $this->actingAs($clientUser)
        ->delete(route('client.tasks.comments.destroy', [$task->id, $comment->id]))
        ->assertRedirect();
    expect(ProjectTaskComment::query()->count())->toBe(0);
});

test('admin can assign a milestone (assignee emailed) and upload an attachment the client can download', function () {
    Notification::fake();
    Storage::fake('local');
    $admin = tcUser('admin');
    $admin->assignRole(Role::findOrCreate('super-admin', 'web')); // Solutions gate (2026-12-26)
    [$clientUser, , , $milestone] = tcProject();
    $assignee = tcUser('instructor');

    $this->actingAs($admin)
        ->put(route('admin.solutions.milestones.update', $milestone->id), [
            'assigned_to' => $assignee->id,
            'completion_percentage' => 40,
        ])->assertRedirect()->assertSessionHasNoErrors();

    expect($milestone->fresh()->assigned_to)->toBe($assignee->id)
        ->and($milestone->fresh()->completion_percentage)->toBe(40);
    Notification::assertSentTo($assignee, MilestoneAssigned::class);

    $this->actingAs($admin)
        ->post(route('admin.solutions.milestones.attachments.store', $milestone->id), [
            'file' => UploadedFile::fake()->create('spec.pdf', 120, 'application/pdf'),
        ])->assertRedirect()->assertSessionHasNoErrors();

    $attachment = MilestoneAttachment::query()->firstOrFail();
    Storage::disk('local')->assertExists($attachment->file_path);

    $this->actingAs($clientUser)
        ->get(route('client.milestones.attachments.download', [$milestone->id, $attachment->id]))
        ->assertOk();

    $this->actingAs($clientUser)->get(route('client.milestones.show', $milestone->id))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('Client/Milestones/Show')
            ->where('milestone.assignee.id', $assignee->id)
            ->where('milestone.attachments.0.original_name', 'spec.pdf'));
});

test('milestone attachment rejects disallowed file types', function () {
    Storage::fake('local');
    $admin = tcUser('admin');
    $admin->assignRole(Role::findOrCreate('super-admin', 'web')); // Solutions gate (2026-12-26)
    [, , , $milestone] = tcProject();

    $this->actingAs($admin)
        ->post(route('admin.solutions.milestones.attachments.store', $milestone->id), [
            'file' => UploadedFile::fake()->create('shell.php', 10, 'application/x-php'),
        ])->assertSessionHasErrors('file');

    expect(MilestoneAttachment::query()->count())->toBe(0);
});

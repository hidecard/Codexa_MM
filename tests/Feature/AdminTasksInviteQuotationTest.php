<?php

use App\Mail\StaffInviteMail;
use App\Models\Client;
use App\Models\Project;
use App\Models\ProjectMilestone;
use App\Models\ProjectTask;
use App\Models\ProjectUpdate;
use App\Models\Quotation;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function atqUser(string $role): User
{
    $user = User::factory()->create(['status' => 'active', 'email_verified_at' => now()]);
    $user->assignRole($role);

    return $user;
}

function atqProject(): array
{
    $clientUser = atqUser('client');
    $client = Client::query()->create(['user_id' => $clientUser->id, 'company_name' => 'Acme', 'status' => 'active']);
    $project = Project::query()->create(['client_id' => $client->id, 'title' => 'Site', 'status' => 'in_progress']);
    $milestone = ProjectMilestone::query()->create(['project_id' => $project->id, 'title' => 'Phase 1', 'status' => 'in_progress']);

    return [$clientUser, $client, $project, $milestone];
}

test('staff invite link is single-use and cannot reset the password twice', function () {
    Mail::fake();
    config(['mail.default' => 'smtp']);
    $admin = atqUser('admin');

    $this->actingAs($admin)->post('/admin/academy/staff/invite', [
        'name' => 'Sam Support',
        'email' => 'sam-single@test.com',
        'role' => 'Support',
    ])->assertRedirect();

    $setupUrl = null;
    Mail::assertQueued(StaffInviteMail::class, function (StaffInviteMail $mail) use (&$setupUrl) {
        $setupUrl = $mail->setupUrl;

        return true;
    });
    expect($setupUrl)->not->toBeNull()
        ->and($setupUrl)->toContain('token=');

    $invited = User::query()->where('email', 'sam-single@test.com')->firstOrFail();
    expect($invited->invite_token_hash)->not->toBeNull()
        ->and($invited->invite_accepted_at)->toBeNull();

    // First use sets the password. The invitee opens the link as a
    // guest, so drop the admin session first (accept routes are
    // guest-only and would bounce an authenticated admin home).
    auth()->logout();
    $this->post($setupUrl, [
        'password' => 'First-Password-123',
        'password_confirmation' => 'First-Password-123',
    ])->assertRedirect(route('login'));

    $invited->refresh();
    expect(Hash::check('First-Password-123', $invited->password))->toBeTrue()
        ->and($invited->invite_token_hash)->toBeNull()
        ->and($invited->invite_accepted_at)->not->toBeNull();

    // Replay of the same link is rejected and the password is unchanged.
    $this->post($setupUrl, [
        'password' => 'Second-Password-456',
        'password_confirmation' => 'Second-Password-456',
    ])->assertRedirect(route('login'));

    $invited->refresh();
    expect(Hash::check('First-Password-123', $invited->password))->toBeTrue()
        ->and(Hash::check('Second-Password-456', $invited->password))->toBeFalse();

    // The accept page itself also refuses the used link.
    $this->get($setupUrl)->assertRedirect(route('login'));
});

test('quotation number auto-generates and locks once issued', function () {
    $admin = atqUser('admin');
    [, $client] = atqProject();

    $this->actingAs($admin)->post(route('admin.finance.quotations.store'), [
        'client_id' => $client->id,
        'subtotal' => 100000,
        'tax_amount' => 18000,
        'total' => 118000,
        'status' => 'draft',
        'items' => [['description' => 'Work', 'quantity' => 1, 'unit_price' => 100000, 'total' => 100000]],
    ])->assertRedirect();

    $quotation = Quotation::query()->firstOrFail();
    expect($quotation->quotation_number)->toMatch('/^QUO-\d{4}-\d{4}$/');

    // Draft may be renumbered.
    $this->actingAs($admin)->put(route('admin.finance.quotations.update', $quotation), [
        'client_id' => $client->id,
        'quotation_number' => 'QUO-CUSTOM-1',
        'subtotal' => 100000,
        'tax_amount' => 18000,
        'total' => 118000,
        'status' => 'sent',
    ])->assertRedirect();
    expect($quotation->fresh()->quotation_number)->toBe('QUO-CUSTOM-1');

    // Once issued (sent), renumbering is rejected.
    $this->actingAs($admin)->put(route('admin.finance.quotations.update', $quotation), [
        'client_id' => $client->id,
        'quotation_number' => 'QUO-HACKED-9',
        'subtotal' => 100000,
        'tax_amount' => 18000,
        'total' => 118000,
        'status' => 'sent',
    ])->assertSessionHasErrors(['quotation_number']);
    expect($quotation->fresh()->quotation_number)->toBe('QUO-CUSTOM-1');

    // Model guard also blocks direct writes.
    expect(fn () => $quotation->fresh()->update(['quotation_number' => 'QUO-HACKED-10']))
        ->toThrow(DomainException::class);
});

test('admin can create update and delete project tasks; client cannot', function () {
    $admin = atqUser('admin');
    [$clientUser, , , $milestone] = atqProject();

    $this->actingAs($admin)->post(route('admin.solutions.tasks.store'), [
        'milestone_id' => $milestone->id,
        'title' => 'Build homepage',
        'status' => 'todo',
        'priority' => 3,
    ])->assertRedirect(route('admin.solutions.tasks.index'));

    $task = ProjectTask::query()->firstOrFail();
    expect($task->title)->toBe('Build homepage');

    $this->actingAs($admin)->get(route('admin.solutions.tasks.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('Admin/Solutions/Tasks/Index')->has('tasks.data', 1));

    $this->actingAs($admin)->put(route('admin.solutions.tasks.update', $task), [
        'milestone_id' => $milestone->id,
        'title' => 'Build homepage v2',
        'status' => 'in_progress',
        'priority' => 4,
    ])->assertRedirect(route('admin.solutions.tasks.index'));
    expect($task->fresh()->status)->toBe('in_progress');

    // Clients have no admin access at all.
    $this->actingAs($clientUser)->post(route('admin.solutions.tasks.store'), [
        'milestone_id' => $milestone->id,
        'title' => 'Sneaky',
        'status' => 'todo',
        'priority' => 1,
    ])->assertForbidden();
    expect(ProjectTask::query()->count())->toBe(1);

    $this->actingAs($admin)->delete(route('admin.solutions.tasks.destroy', $task))
        ->assertRedirect(route('admin.solutions.tasks.index'));
    expect(ProjectTask::query()->count())->toBe(0);
});

test('internal notes are hidden from the client project page', function () {
    $admin = atqUser('admin');
    [$clientUser, , $project] = atqProject();

    $this->actingAs($admin)->post(route('admin.solutions.projects.internal-notes.store', $project), [
        'content' => 'Client is price-sensitive, do not quote yet.',
    ])->assertRedirect();

    ProjectUpdate::query()->create([
        'project_id' => $project->id,
        'user_id' => $admin->id,
        'content' => 'Public progress update.',
        'is_internal' => false,
    ]);

    $this->actingAs($clientUser)->get(route('client.projects.show', $project))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Client/Projects/Show')
            ->has('project.updates', 1)
            ->where('project.updates.0.content', 'Public progress update.'));

    $this->actingAs($admin)->get(route('admin.solutions.projects.show', $project))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->has('project.updates', 2));
});

test('admin academy indexes are paginated', function () {
    $admin = atqUser('admin');

    $this->actingAs($admin)->get('/admin/academy/enrollments')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('Admin/Academy/Enrollments/Index')->has('enrollments.data'));

    $this->actingAs($admin)->get('/admin/academy/students')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('Admin/Academy/Students/Index')->has('students.data'));
});

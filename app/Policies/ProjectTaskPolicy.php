<?php

namespace App\Policies;

use App\Models\ProjectTask;
use App\Models\User;

class ProjectTaskPolicy
{
    /** Anyone who can see the parent project (or is assigned) can see/comment. */
    public function view(User $user, ProjectTask $task): bool
    {
        if ($task->assigned_to === $user->id) {
            return true;
        }

        $project = $task->milestone?->project;

        return $project !== null && $user->can('view', $project);
    }

    public function comment(User $user, ProjectTask $task): bool
    {
        return $this->view($user, $task);
    }

    public function viewAny(User $user): bool
    {
        return $user->can('projects.view');
    }

    public function create(User $user): bool
    {
        return $user->can('projects.view');
    }

    /** Admin task writes follow parent-project update rights. */
    public function update(User $user, ProjectTask $task): bool
    {
        $project = $task->milestone?->project;

        return $project !== null && $user->can('update', $project);
    }

    public function delete(User $user, ProjectTask $task): bool
    {
        return $user->hasRole('admin') && $this->update($user, $task);
    }
}

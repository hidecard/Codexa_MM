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
}

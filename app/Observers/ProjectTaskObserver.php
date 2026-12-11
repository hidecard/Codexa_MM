<?php

namespace App\Observers;

use App\Models\ProjectTask;
use App\Support\ActivityLog;

/**
 * Task activity history: created / status / assignee / priority / due-date
 * changes land in system_logs (project.task_* events) so the client task
 * page can show a real timeline. Comments already record
 * project.task_commented from TaskCommentController.
 */
class ProjectTaskObserver
{
    public function created(ProjectTask $task): void
    {
        ActivityLog::record('project.task_created', 'Created task '.$task->title, $task);
    }

    public function updated(ProjectTask $task): void
    {
        if ($task->wasChanged('status')) {
            ActivityLog::record(
                'project.task_status_changed',
                'Task '.$task->title.' status: '.$task->getOriginal('status').' → '.$task->status,
                $task,
            );
        }

        if ($task->wasChanged('assigned_to')) {
            $assignee = $task->assignee?->name;
            ActivityLog::record(
                'project.task_assigned',
                $assignee ? 'Assigned task '.$task->title.' to '.$assignee : 'Unassigned task '.$task->title,
                $task,
            );
        }

        if ($task->wasChanged('priority')) {
            ActivityLog::record(
                'project.task_priority_changed',
                'Task '.$task->title.' priority changed to '.$task->priority,
                $task,
            );
        }

        if ($task->wasChanged('due_date')) {
            ActivityLog::record(
                'project.task_due_date_changed',
                'Task '.$task->title.' due date changed to '.($task->due_date?->toDateString() ?? 'not set'),
                $task,
            );
        }
    }

    public function deleted(ProjectTask $task): void
    {
        ActivityLog::record('project.task_deleted', 'Deleted task '.$task->title, $task, level: 'warning');
    }
}

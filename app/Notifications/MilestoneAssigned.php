<?php

namespace App\Notifications;

use App\Models\NotificationPreference;
use App\Models\ProjectMilestone;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Queued email: sent to the assignee when a milestone is assigned to them. Safe with log/array mailers (no-op delivery). */
class MilestoneAssigned extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public ProjectMilestone $milestone) {}

    public function via(object $notifiable): array
    {
        return NotificationPreference::emailEnabledFor($notifiable) ? ['mail'] : [];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $project = $this->milestone->project;

        return (new MailMessage)
            ->subject('Milestone assigned: '.$this->milestone->title)
            ->greeting('Hello '.$notifiable->name.',')
            ->line('You were assigned to this milestone'.($project ? ' on project '.$project->title : '').'.')
            ->line($this->milestone->due_date ? 'Due: '.$this->milestone->due_date->toDateString() : 'No due date set.')
            ->action('Open admin portal', url('/admin/dashboard'));
    }
}

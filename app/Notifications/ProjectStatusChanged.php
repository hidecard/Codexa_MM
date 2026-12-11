<?php

namespace App\Notifications;

use App\Models\Project;
use App\Models\NotificationPreference;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Queued email: sent to the client when a project changes status. Safe with log/array mailers (no-op delivery). */
class ProjectStatusChanged extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Project $project, public string $fromStatus, public string $toStatus) {}

    public function via(object $notifiable): array
    {
        return NotificationPreference::emailEnabledFor($notifiable) ? ['mail'] : [];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Project update: '.$this->project->title)
            ->greeting('Hello '.$notifiable->name.',')
            ->line('Your project moved from '.str_replace('_', ' ', $this->fromStatus).' to '.str_replace('_', ' ', $this->toStatus).'.')
            ->action('View project', url('/client/projects/'.$this->project->id));
    }
}

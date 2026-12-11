<?php

namespace App\Notifications;

use App\Models\Assignment;
use App\Models\NotificationPreference;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Queued email: sent to actively enrolled students when an instructor publishes an assignment. Safe with log/array mailers (no-op delivery). */
class AssignmentPublished extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Assignment $assignment) {}

    public function via(object $notifiable): array
    {
        return NotificationPreference::emailEnabledFor($notifiable) ? ['mail'] : [];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $course = $this->assignment->course;

        return (new MailMessage)
            ->subject('New assignment: '.$this->assignment->title)
            ->greeting('Hello '.$notifiable->name.',')
            ->line('A new assignment was published'.($course ? ' in '.$course->title : '').'.')
            ->line($this->assignment->due_at ? 'Due: '.$this->assignment->due_at->toDayDateTimeString() : 'No due date set.')
            ->action('View assignment', url('/student/assignments/'.$this->assignment->id));
    }
}

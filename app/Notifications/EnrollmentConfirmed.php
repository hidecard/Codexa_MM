<?php

namespace App\Notifications;

use App\Models\Enrollment;
use App\Models\NotificationPreference;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Queued email: sent when a new enrollment is created. Safe with log/array mailers (no-op delivery). */
class EnrollmentConfirmed extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Enrollment $enrollment) {}

    public function via(object $notifiable): array
    {
        return NotificationPreference::emailEnabledFor($notifiable) ? ['mail'] : [];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $course = $this->enrollment->course;
        $active = $this->enrollment->status === 'active';

        return (new MailMessage)
            ->subject($active ? 'You are enrolled: '.($course?->title ?? 'your course') : 'Enrollment received: '.($course?->title ?? 'your course'))
            ->greeting('Hello '.$notifiable->name.',')
            ->line($active
                ? 'Your enrollment is active. You can start learning right away.'
                : 'Your enrollment is pending payment. Access activates once payment is confirmed.')
            ->action('Open my courses', url('/student/my-courses'));
    }
}

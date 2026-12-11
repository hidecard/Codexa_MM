<?php

namespace App\Notifications;

use App\Models\NotificationPreference;
use App\Models\Submission;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Queued email: sent to the student when a submission is graded or returned. Safe with log/array mailers (no-op delivery). */
class SubmissionGraded extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Submission $submission) {}

    public function via(object $notifiable): array
    {
        return NotificationPreference::emailEnabledFor($notifiable) ? ['mail'] : [];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $grade = $this->submission->grade;
        $assignment = $this->submission->assignment;

        return (new MailMessage)
            ->subject('Submission graded: '.($assignment?->title ?? 'assignment'))
            ->greeting('Hello '.$notifiable->name.',')
            ->line($grade ? 'Your score: '.rtrim(rtrim((string) $grade->score, '0'), '.').($assignment ? ' / '.$assignment->max_score : '') : 'Your submission was reviewed.')
            ->line($grade?->feedback ? 'Feedback: '.$grade->feedback : 'Open the assignment to see the result.')
            ->action('View result', url('/student/submissions'));
    }
}

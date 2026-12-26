<?php

namespace App\Notifications;

use App\Models\Course;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Queued mail+database notice to admins when an instructor submits a course for review. */
class CourseSubmittedForReview extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Course $course) {}

    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Course submitted for review: '.$this->course->title)
            ->greeting('Hello '.$notifiable->name.',')
            ->line('An instructor submitted a course for review. Approve it from Admin > Academy > Courses to publish it.')
            ->action('Review courses', url('/admin/academy/courses'));
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'course.submitted_for_review',
            'course_id' => $this->course->id,
            'course_title' => $this->course->title,
        ];
    }
}

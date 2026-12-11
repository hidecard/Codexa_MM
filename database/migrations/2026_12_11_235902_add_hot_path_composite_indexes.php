<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Composite indexes for the hot query shapes that only had single-column
 * FK indexes. Already covered and deliberately not duplicated:
 * course_payments (student_id,status) + (status,created_at), messages
 * (sender_id,recipient_id) + (recipient_id,read_at), notifications
 * (user_id,is_read), enrollments unique (student_id,course_id) +
 * (course_id,status), orders (student_id,status).
 */
return new class extends Migration
{
    /** @var array<string, array<int, array<int, string>>> table => column lists */
    private array $indexes = [
        // Student dashboard / my-courses: own enrollments by status.
        'enrollments' => [['student_id', 'status']],
        // Client portal + API invoice/quotation lists filtered by status.
        'invoices' => [['client_id', 'status']],
        'quotations' => [['client_id', 'status']],
        // Task lists by milestone/assignee + status filter (tasks reach
        // their project through the milestone; there is no project_id).
        'project_tasks' => [['milestone_id', 'status'], ['assigned_to', 'status']],
        // Quiz start/submit/results: attempt lookup by quiz+student+status.
        'quiz_attempts' => [['quiz_id', 'student_id', 'status']],
        // Public catalog/homepage (published, newest first) and
        // instructor course lists/counts by status.
        'courses' => [['status', 'published_at'], ['instructor_id', 'status']],
        // Student live index: sessions by status and schedule; course
        // schedule lookups.
        'live_sessions' => [['status', 'scheduled_at'], ['course_id', 'status']],
    ];

    public function up(): void
    {
        foreach ($this->indexes as $table => $columnLists) {
            Schema::table($table, function (Blueprint $blueprint) use ($columnLists) {
                foreach ($columnLists as $columns) {
                    $blueprint->index($columns);
                }
            });
        }
    }

    public function down(): void
    {
        foreach ($this->indexes as $table => $columnLists) {
            Schema::table($table, function (Blueprint $blueprint) use ($columnLists) {
                foreach ($columnLists as $columns) {
                    $blueprint->dropIndex($columns);
                }
            });
        }
    }
};

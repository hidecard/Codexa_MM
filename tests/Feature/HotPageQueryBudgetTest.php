<?php

/**
 * Query-count budgets for hot pages, seeded with representative data
 * (60 students, 10 courses x 10 lessons, main student enrolled in all
 * 10 with progress, 15 leaderboard rivals, 60 payments, 25 client
 * projects with milestones/tasks). Budgets are warm-cache counts with
 * headroom over the measured values; they exist to catch N+1
 * regressions (e.g. per-entry leaderboard streak queries, per-badge
 * firstOrCreate, eager-loading whole project trees on the index).
 */

use App\Models\Assignment;
use App\Models\Certificate;
use App\Models\Client;
use App\Models\Course;
use App\Models\CourseCategory;
use App\Models\CourseModule;
use App\Models\CoursePayment;
use App\Models\CourseQuestion;
use App\Models\CourseReview;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\LessonProgress;
use App\Models\LiveSession;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\ProjectMilestone;
use App\Models\ProjectTask;
use App\Models\StudentNotification;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

test('hot pages stay within their query budgets', function () {
    $this->seed(RolesAndPermissionsSeeder::class);

    $mkUser = function (string $role, string $name) {
        $u = User::factory()->create(['name' => $name, 'status' => 'active']);
        $u->assignRole($role);

        return $u;
    };

    $admin = $mkUser('admin', 'Admin');
    $instructor = $mkUser('instructor', 'Instructor');
    $student = $mkUser('student', 'Main Student');
    $clientUser = $mkUser('client', 'Client User');
    $client = Client::create(['user_id' => $clientUser->id, 'company_name' => 'Acme', 'company_email' => $clientUser->email, 'status' => 'active']);

    $students = collect(range(1, 60))->map(fn ($i) => $mkUser('student', "Student {$i}"));

    $category = CourseCategory::factory()->create(['is_active' => true]);
    $courses = collect(range(1, 10))->map(function ($i) use ($category, $instructor) {
        $course = Course::factory()->create([
            'category_id' => $category->id,
            'instructor_id' => $instructor->id,
            'title' => "Course {$i}",
            'slug' => "course-{$i}",
            'price' => 50000,
        ]);
        foreach (range(1, 2) as $m) {
            $module = CourseModule::create(['course_id' => $course->id, 'title' => "Module {$m}", 'position' => $m]);
            foreach (range(1, 5) as $l) {
                Lesson::create(['module_id' => $module->id, 'title' => "Lesson {$m}-{$l}", 'content' => str_repeat('x', 500), 'position' => $l, 'type' => 'video', 'duration' => 10]);
            }
        }

        return $course;
    });

    // Main student enrolled in all 10, progress on 5 lessons each.
    foreach ($courses as $course) {
        $enrollment = Enrollment::create(['student_id' => $student->id, 'course_id' => $course->id, 'status' => 'active', 'price_paid' => 50000, 'enrolled_at' => now()->subDays(10)]);
        foreach ($course->lessons()->take(5)->get() as $lesson) {
            LessonProgress::create(['enrollment_id' => $enrollment->id, 'lesson_id' => $lesson->id, 'is_completed' => true, 'completed_at' => now(), 'watch_time' => 600]);
        }
        foreach (range(1, 2) as $a) {
            Assignment::create(['course_id' => $course->id, 'title' => "Assignment {$a}", 'instructions' => 'Do it', 'max_score' => 100, 'due_at' => now()->addDays($a)]);
        }
    }
    foreach (Enrollment::where('student_id', $student->id)->take(3)->get() as $i => $enrollment) {
        Certificate::create(['enrollment_id' => $enrollment->id, 'certificate_number' => "CERT-{$i}", 'issued_at' => now()]);
    }
    foreach (range(1, 10) as $i) {
        StudentNotification::create(['user_id' => $student->id, 'type' => 'info', 'title' => "N{$i}", 'message' => 'hi', 'is_read' => false]);
    }
    foreach ($courses->take(3) as $course) {
        LiveSession::create(['course_id' => $course->id, 'instructor_id' => $instructor->id, 'title' => 'Live', 'scheduled_at' => now()->addDay(), 'duration_minutes' => 60, 'status' => 'scheduled']);
    }

    // 15 other students with recent completions (leaderboard entries).
    $firstLessons = $courses[0]->lessons()->take(3)->get();
    foreach ($students->take(15) as $other) {
        $enrollment = Enrollment::create(['student_id' => $other->id, 'course_id' => $courses[0]->id, 'status' => 'active', 'price_paid' => 50000, 'enrolled_at' => now()->subDays(5)]);
        foreach ($firstLessons as $lesson) {
            LessonProgress::create(['enrollment_id' => $enrollment->id, 'lesson_id' => $lesson->id, 'is_completed' => true, 'completed_at' => now(), 'watch_time' => 300]);
        }
    }
    // Remaining students enrolled somewhere (admin students index counts).
    foreach ($students->skip(15) as $i => $other) {
        Enrollment::create(['student_id' => $other->id, 'course_id' => $courses[$i % 10]->id, 'status' => 'active', 'price_paid' => 50000, 'enrolled_at' => now()->subDays(3)]);
    }

    foreach (range(1, 60) as $i) {
        CoursePayment::create([
            'student_id' => $students[$i % 60]->id,
            'course_id' => $courses[$i % 10]->id,
            'amount' => 50000,
            'method' => 'kbzpay',
            'status' => $i % 5 === 0 ? 'pending' : 'approved',
        ]);
    }
    foreach (range(1, 20) as $i) {
        CourseReview::create(['student_id' => $students[$i]->id, 'course_id' => $courses[$i % 10]->id, 'rating' => 5, 'comment' => 'Great', 'is_approved' => true]);
    }
    foreach (range(1, 10) as $i) {
        CourseQuestion::create(['course_id' => $courses[$i % 10]->id, 'student_id' => $students[$i]->id, 'question' => "Q{$i}?", 'is_answered' => false]);
    }

    foreach (range(1, 25) as $i) {
        $project = Project::create(['client_id' => $client->id, 'title' => "Project {$i}", 'description' => 'd', 'status' => 'in_progress']);
        ProjectMember::create(['project_id' => $project->id, 'user_id' => $instructor->id, 'role' => 'dev']);
        foreach (range(1, 2) as $m) {
            $milestone = ProjectMilestone::create(['project_id' => $project->id, 'title' => "Milestone {$m}", 'status' => 'pending', 'completion_percentage' => 0]);
            foreach (range(1, 3) as $t) {
                ProjectTask::create(['milestone_id' => $milestone->id, 'assigned_to' => $instructor->id, 'title' => "Task {$t}", 'status' => 'todo', 'priority' => 'medium']);
            }
        }
    }

    // label => [user, url, warm query budget]
    $pages = [
        'home' => [null, '/', 18],
        'public courses index' => [null, '/courses', 10],
        'student dashboard' => [$student, '/student/dashboard', 34],
        'student leaderboard' => [$student, '/student/leaderboard', 22],
        'student achievements' => [$student, '/student/achievements', 17],
        'admin dashboard' => [$admin, '/admin/dashboard', 29],
        'admin students index' => [$admin, '/admin/academy/students', 8],
        'admin payments index' => [$admin, '/admin/academy/payments', 10],
        'admin courses index' => [$admin, '/admin/academy/courses', 8],
        'client projects index' => [$clientUser, '/client/projects', 6],
        'instructor dashboard' => [$instructor, '/instructor/dashboard', 22],
    ];

    foreach ($pages as $label => [$user, $url, $budget]) {
        $counts = [];
        foreach (['cold', 'warm'] as $pass) {
            DB::flushQueryLog();
            DB::enableQueryLog();
            $response = $user ? $this->actingAs($user)->get($url) : $this->get($url);
            $counts[$pass] = count(DB::getQueryLog());
            DB::disableQueryLog();
            $response->assertOk();
        }
        expect($counts['warm'])->toBeLessThanOrEqual($budget, "{$label} used {$counts['warm']} queries (budget {$budget})");
    }
});

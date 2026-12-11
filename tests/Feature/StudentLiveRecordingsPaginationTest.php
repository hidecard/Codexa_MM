<?php

// Student live recordings tab: recordings + ended-but-unrecorded sessions
// are UNIONed in SQL and paginated server-side (50/page, recordings_page).

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\LiveSession;
use App\Models\SessionRecording;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function recordingsStudent(): User
{
    $user = User::factory()->create(['status' => 'active']);
    $user->assignRole('student');

    return $user;
}

function recordingsInstructor(): User
{
    $user = User::factory()->create(['status' => 'active']);
    $user->assignRole('instructor');

    return $user;
}

function recordingsSession(User $instructor, array $overrides = []): LiveSession
{
    return LiveSession::create(array_merge([
        'instructor_id' => $instructor->id,
        'title' => 'Live Session',
        'scheduled_at' => now()->subDay()->setTime(19, 0)->toDateTimeString(),
        'duration_minutes' => 90,
        'status' => 'ended',
    ], $overrides));
}

test('student recordings paginate the union of recordings and unrecorded ended sessions at 50', function () {
    $student = recordingsStudent();
    $instructor = recordingsInstructor();

    // 30 ended sessions with a recording, newest first by session date.
    for ($i = 1; $i <= 30; $i++) {
        $session = recordingsSession($instructor, [
            'title' => "Recorded Session {$i}",
            'scheduled_at' => now()->subDays($i)->setTime(19, 0)->toDateTimeString(),
        ]);
        SessionRecording::create([
            'live_session_id' => $session->id,
            'title' => "Recording {$i}",
            'video_url' => "https://example.com/recording-{$i}",
            'duration' => '1:30:00',
            'views' => $i,
        ]);
    }

    // 25 older ended sessions without a recording yet.
    for ($i = 31; $i <= 55; $i++) {
        recordingsSession($instructor, [
            'title' => "Unrecorded Session {$i}",
            'scheduled_at' => now()->subDays($i)->setTime(19, 0)->toDateTimeString(),
        ]);
    }

    $this->actingAs($student)->get('/student/live-classes')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Student/LiveClasses/Index')
            ->has('recorded.data', 50)
            ->where('recorded.total', 55)
            ->where('recorded.current_page', 1)
            ->where('recorded.last_page', 2)
            ->where('recorded.data.0.title', 'Recording 1')
            ->where('recorded.data.0.views', 1)
            ->where('recorded.data.29.title', 'Recording 30')
            // Unrecorded sessions follow, shaped like before (id 0, no video).
            ->where('recorded.data.30.title', 'Unrecorded Session 31')
            ->where('recorded.data.30.id', 0)
            ->where('recorded.data.30.video_url', null)
            ->where('recorded.data.30.dur', '1:30')
            ->where('recorded.data.30.views', 0));

    $this->actingAs($student)->get('/student/live-classes?recordings_page=2')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('recorded.data', 5)
            ->where('recorded.current_page', 2)
            ->where('recorded.data.0.title', 'Unrecorded Session 51')
            ->where('recorded.data.4.title', 'Unrecorded Session 55'));
});

test('student recordings keep enrollment scoping and same-day ordering', function () {
    $student = recordingsStudent();
    $instructor = recordingsInstructor();
    $day = now()->subDays(2)->setTime(19, 0)->toDateTimeString();

    // Enrolled course: recording visible, course id carried through.
    $enrolledCourse = Course::factory()->create();
    Enrollment::create([
        'student_id' => $student->id,
        'course_id' => $enrolledCourse->id,
        'status' => 'active',
        'price_paid' => 0,
        'enrolled_at' => now(),
    ]);
    $enrolledSession = recordingsSession($instructor, [
        'course_id' => $enrolledCourse->id,
        'title' => 'Enrolled Session',
        'scheduled_at' => $day,
    ]);
    SessionRecording::create([
        'live_session_id' => $enrolledSession->id,
        'title' => 'Enrolled Recording',
        'video_url' => 'https://example.com/enrolled',
        'duration' => '0:45:00',
        'views' => 7,
    ]);

    // Course-less unrecorded session on the same day sorts after recordings.
    recordingsSession($instructor, ['title' => 'Same Day Unrecorded', 'scheduled_at' => $day]);

    // Not enrolled: neither its recording nor its unrecorded session shows.
    $otherCourse = Course::factory()->create();
    $hiddenSession = recordingsSession($instructor, [
        'course_id' => $otherCourse->id,
        'title' => 'Hidden Session',
        'scheduled_at' => $day,
    ]);
    SessionRecording::create([
        'live_session_id' => $hiddenSession->id,
        'title' => 'Hidden Recording',
        'video_url' => 'https://example.com/hidden',
    ]);
    recordingsSession($instructor, [
        'course_id' => $otherCourse->id,
        'title' => 'Hidden Unrecorded',
        'scheduled_at' => $day,
    ]);

    // Cancelled enrollment does not grant visibility either.
    $cancelledCourse = Course::factory()->create();
    Enrollment::create([
        'student_id' => $student->id,
        'course_id' => $cancelledCourse->id,
        'status' => 'cancelled',
        'price_paid' => 0,
        'enrolled_at' => now(),
    ]);
    recordingsSession($instructor, [
        'course_id' => $cancelledCourse->id,
        'title' => 'Cancelled Enrollment Session',
        'scheduled_at' => $day,
    ]);

    $this->actingAs($student)->get('/student/live-classes')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('recorded.data', 2)
            ->where('recorded.total', 2)
            ->where('recorded.data.0.title', 'Enrolled Recording')
            ->where('recorded.data.0.course', $enrolledCourse->id)
            ->where('recorded.data.0.instructor', $instructor->name)
            ->where('recorded.data.0.date', now()->subDays(2)->format('Y-m-d'))
            ->where('recorded.data.1.title', 'Same Day Unrecorded')
            ->where('recorded.data.1.course', 0));
});

test('student recordings tab is an empty paginator when nothing has ended', function () {
    $student = recordingsStudent();

    $this->actingAs($student)->get('/student/live-classes')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Student/LiveClasses/Index')
            ->has('recorded.data', 0)
            ->where('recorded.total', 0)
            ->where('recorded.current_page', 1));
});

test('student upcoming live classes paginate at 50 with upcoming_page', function () {
    $student = recordingsStudent();
    $instructor = recordingsInstructor();

    // 55 course-less scheduled sessions, soonest first.
    for ($i = 1; $i <= 55; $i++) {
        recordingsSession($instructor, [
            'title' => "Upcoming Session {$i}",
            'scheduled_at' => now()->addDays($i)->setTime(19, 0)->toDateTimeString(),
            'status' => 'scheduled',
        ]);
    }

    // Cancelled/ended sessions never appear in upcoming.
    recordingsSession($instructor, ['title' => 'Cancelled Session', 'status' => 'cancelled',
        'scheduled_at' => now()->addDay()->setTime(19, 0)->toDateTimeString()]);

    $this->actingAs($student)->get('/student/live-classes')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Student/LiveClasses/Index')
            ->has('upcoming.data', 50)
            ->where('upcoming.total', 55)
            ->where('upcoming.current_page', 1)
            ->where('upcoming.last_page', 2)
            ->where('upcoming.data.0.title', 'Upcoming Session 1')
            ->where('upcoming.data.49.title', 'Upcoming Session 50')
            ->where('upcoming.prev_page_url', null)
            ->has('upcoming.next_page_url'));

    $this->actingAs($student)->get('/student/live-classes?upcoming_page=2')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('upcoming.data', 5)
            ->where('upcoming.current_page', 2)
            ->where('upcoming.data.0.title', 'Upcoming Session 51')
            ->where('upcoming.data.4.title', 'Upcoming Session 55')
            ->has('upcoming.prev_page_url')
            ->where('upcoming.next_page_url', null));
});

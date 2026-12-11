<?php

namespace App\Http\Controllers\Instructor;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\LessonProgress;
use App\Support\AcademyAnalytics;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $courseIds = AcademyAnalytics::instructorCourseIds($user->id);

        $courses = Course::query()
            ->whereIn('id', $courseIds)
            ->orderBy('title')
            ->get(['id', 'title'])
            ->map(fn (Course $course) => ['id' => $course->id, 'title' => $course->title])
            ->values();

        $courseFilter = (int) $request->query('course_id', 0);
        if ($courseFilter > 0 && ! in_array($courseFilter, $courseIds)) {
            $courseFilter = 0;
        }

        $base = Enrollment::query()
            ->whereIn('course_id', $courseIds)
            ->whereIn('status', ['active', 'completed'])
            ->when($courseFilter > 0, fn ($q) => $q->where('course_id', $courseFilter));

        $enrollments = (clone $base)
            ->with(['student:id,name', 'course:id,title'])
            ->latest('enrolled_at')
            ->paginate(50)
            ->withQueryString();

        $lessonCounts = Lesson::query()
            ->join('course_modules', 'lessons.module_id', '=', 'course_modules.id')
            ->whereIn('course_modules.course_id', $courseIds)
            ->selectRaw('course_modules.course_id as course_id, COUNT(*) as total')
            ->groupBy('course_modules.course_id')
            ->pluck('total', 'course_id');

        $completedCounts = LessonProgress::query()
            ->whereIn('enrollment_id', $enrollments->getCollection()->pluck('id'))
            ->where('is_completed', true)
            ->selectRaw('enrollment_id, COUNT(*) as total')
            ->groupBy('enrollment_id')
            ->pluck('total', 'enrollment_id');

        $lastActivity = LessonProgress::query()
            ->whereIn('enrollment_id', $enrollments->getCollection()->pluck('id'))
            ->selectRaw('enrollment_id, MAX(updated_at) as last_at')
            ->groupBy('enrollment_id')
            ->pluck('last_at', 'enrollment_id');

        $students = $enrollments->through(function (Enrollment $enrollment) use ($lessonCounts, $completedCounts, $lastActivity) {
            $total = (int) ($lessonCounts[$enrollment->course_id] ?? 0);
            $completed = (int) ($completedCounts[$enrollment->id] ?? 0);
            $last = $lastActivity[$enrollment->id] ?? $enrollment->enrolled_at;

            return [
                'id' => $enrollment->id,
                'name' => $enrollment->student?->name ?? '—',
                'init' => $enrollment->student ? AcademyAnalytics::initials($enrollment->student->name) : '—',
                'col' => $enrollment->student ? AcademyAnalytics::avatarColor($enrollment->student->id) : '#64748b',
                'courseId' => $enrollment->course_id,
                'courseTitle' => $enrollment->course?->title ?? '—',
                'progress' => $total > 0 ? (int) round(($completed / $total) * 100) : 0,
                'last' => $this->relativeLabel($last),
                // No XP/gamification records exist yet; 0 is honest.
                'xp' => 0,
            ];
        });

        // Average progress over the whole filtered set (was page-derived):
        // light id/course rows + grouped completed counts.
        $allRows = (clone $base)->get(['id', 'course_id']);
        $allCompleted = LessonProgress::query()
            ->whereIn('enrollment_id', $allRows->pluck('id'))
            ->where('is_completed', true)
            ->selectRaw('enrollment_id, COUNT(*) as total')
            ->groupBy('enrollment_id')
            ->pluck('total', 'enrollment_id');
        $avgProgress = $allRows->isEmpty() ? 0 : (int) round($allRows->avg(function (Enrollment $e) use ($lessonCounts, $allCompleted) {
            $total = (int) ($lessonCounts[$e->course_id] ?? 0);

            return $total > 0 ? ((int) ($allCompleted[$e->id] ?? 0) / $total) * 100 : 0;
        }));

        return Inertia::render('Instructor/Students/Index', [
            'students' => $students,
            'courses' => $courses,
            'filters' => ['course_id' => $courseFilter ?: null],
            'avgProgress' => $avgProgress,
        ]);
    }

    private function relativeLabel($date): string
    {
        if (! $date) {
            return '—';
        }
        $date = Carbon::parse($date);
        if ($date->isToday()) {
            return 'ယနေ့';
        }
        if ($date->isYesterday()) {
            return 'မနေ့က';
        }
        $days = $date->diffInDays(now());

        return $days < 30 ? 'လွန်ခဲ့သော '.$days.' ရက်' : $date->toDateString();
    }
}

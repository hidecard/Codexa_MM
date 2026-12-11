<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CoursePayment;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\LessonProgress;
use App\Models\LiveSession;
use App\Models\Submission;
use App\Models\SupportTicket;
use App\Models\User;
use App\Support\AcademyAnalytics;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $now = now();
        $monthStart = $now->copy()->startOfMonth();
        $prevMonthStart = $now->copy()->subMonth()->startOfMonth();
        $prevMonthEnd = $now->copy()->subMonth()->endOfMonth();

        // Month / previous-month / 6-month revenue in one conditional
        // aggregate (was three separate sums over course_payments).
        $revenue = CoursePayment::query()
            ->where('status', 'approved')
            ->selectRaw(
                'SUM(CASE WHEN created_at >= ? THEN amount ELSE 0 END) as month_revenue, '.
                'SUM(CASE WHEN created_at >= ? AND created_at <= ? THEN amount ELSE 0 END) as prev_revenue, '.
                'SUM(CASE WHEN created_at >= ? THEN amount ELSE 0 END) as six_month_revenue',
                [$monthStart, $prevMonthStart, $prevMonthEnd, $now->copy()->subMonths(5)->startOfMonth()],
            )
            ->first();
        $monthRevenue = (float) ($revenue->month_revenue ?? 0);
        $prevRevenue = (float) ($revenue->prev_revenue ?? 0);
        $monthChange = $prevRevenue > 0 ? round((($monthRevenue - $prevRevenue) / $prevRevenue) * 100, 1) : null;

        $monthlyRevenue = AcademyAnalytics::monthlyRevenue(6);

        $studentStats = User::role('student')
            ->selectRaw('COUNT(*) as total, SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) as new_week', [$now->copy()->subDays(7)])
            ->first();
        $totalStudents = (int) ($studentStats->total ?? 0);
        $newStudentsWeek = (int) ($studentStats->new_week ?? 0);

        $courseStats = Course::query()
            ->selectRaw("COUNT(*) as total, SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published, SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft, SUM(CASE WHEN status = 'review' THEN 1 ELSE 0 END) as review")
            ->first();

        $avgCompletion = $this->averageCompletion();
        $activeToday = LessonProgress::query()
            ->where('updated_at', '>=', $now->copy()->startOfDay())
            ->distinct('enrollment_id')
            ->count('enrollment_id');

        $recentPayments = CoursePayment::query()
            ->with(['student:id,name', 'course:id,title'])
            ->latest()
            ->limit(4)
            ->get()
            ->map(fn (CoursePayment $p) => [
                'id' => $p->displayCode(),
                'n' => $p->student?->name ?? '—',
                'item' => $p->course?->title ?? ($p->order_id ? 'Order #'.$p->order_id : '—'),
                'method' => AcademyAnalytics::methodLabel($p->method),
                'amount' => (float) $p->amount,
                'date' => $this->myanmarDateTime($p->created_at),
                'status' => $p->status === 'approved' ? 'success' : ($p->status === 'pending' ? 'pending' : $p->status),
            ])->values();

        $pendingPayments = CoursePayment::query()->where('status', 'pending')->count();
        $reviewCourses = Course::query()->where('status', 'review')->get(['id', 'title']);
        $ungraded = Submission::query()->whereNotIn('status', ['graded', 'returned'])->count();
        $openTickets = SupportTicket::query()->whereIn('status', ['open', 'in_progress', 'waiting_client'])->count();

        $tasks = [
            [
                'title' => 'Bank transfer အတည်ပြုရန်',
                'desc' => 'စောင့်ဆိုင်းနေသော ပေးချေမှု '.$pendingPayments.' ခု',
                'count' => $pendingPayments,
                'href' => '/admin/academy/payments',
            ],
            [
                'title' => 'သင်တန်း review လုပ်ရန်',
                'desc' => $reviewCourses->isNotEmpty() ? $reviewCourses->pluck('title')->join(' · ') : 'Review လုပ်ရန် သင်တန်း မရှိပါ',
                'count' => $reviewCourses->count(),
                'href' => '/admin/academy/courses',
            ],
            [
                'title' => 'Assignment အမှတ်ပေးရန်',
                'desc' => 'စစ်ဆေးရန် စောင့်နေသော တင်သွင်းမှု '.$ungraded.' ခု',
                'count' => $ungraded,
                'href' => '/admin/academy/assignments',
            ],
            [
                'title' => 'Support ticket ဖြေကြားရန်',
                'desc' => 'မဖြေရသေးသော ticket '.$openTickets.' ခု ရှိပါတယ်',
                'count' => $openTickets,
                'href' => '/admin/academy/tickets',
            ],
        ];

        $liveToday = LiveSession::query()
            ->with('instructor:id,name')
            ->where('status', 'live')
            ->orWhere(fn ($q) => $q->where('status', 'scheduled')->whereDate('scheduled_at', $now->toDateString()))
            ->orderBy('scheduled_at')
            ->first()
            ?? LiveSession::query()->with('instructor:id,name')
                ->where('status', 'scheduled')
                ->where('scheduled_at', '>=', $now)
                ->orderBy('scheduled_at')
                ->first();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'monthRevenue' => $monthRevenue,
                'monthRevenueChange' => $monthChange,
                'totalStudents' => $totalStudents,
                'newStudentsWeek' => $newStudentsWeek,
                'totalCourses' => (int) ($courseStats->total ?? 0),
                'publishedCourses' => (int) ($courseStats->published ?? 0),
                'draftCourses' => (int) ($courseStats->draft ?? 0),
                'reviewCourses' => (int) ($courseStats->review ?? 0),
                'avgCompletion' => $avgCompletion,
                'activeToday' => $activeToday,
            ],
            'monthlyRevenue' => $monthlyRevenue,
            'monthlyRevenueTotal' => (float) ($revenue->six_month_revenue ?? 0),
            'topCourses' => AcademyAnalytics::topCourses(null, 5),
            'recentPayments' => $recentPayments,
            'paymentMix' => AcademyAnalytics::paymentMix(),
            'tasks' => $tasks,
            'liveToday' => $liveToday ? [
                'title' => $liveToday->title,
                'instructor' => $liveToday->instructor?->name ?? '—',
                'time' => $liveToday->scheduled_at ? LiveSession::myanmarTimeRange($liveToday->scheduled_at, $liveToday->ends_at) : '—',
                'when' => $liveToday->scheduled_at ? LiveSession::myanmarWhen($liveToday->scheduled_at) : '—',
                'joined' => 0,
                'liveNow' => $liveToday->status === LiveSession::STATUS_LIVE,
            ] : null,
        ]);
    }

    /** Average lesson-completion % across active/completed enrollments. */
    private function averageCompletion(): int
    {
        // Grouped by course so no enrollment rows are loaded: the mean
        // over enrollments of completed/total equals, per course,
        // (sum of completed progress / lessons in course) summed over
        // courses, divided by the enrollment count.
        $enrollmentsPerCourse = Enrollment::query()
            ->whereIn('status', ['active', 'completed'])
            ->selectRaw('course_id, COUNT(*) as total')
            ->groupBy('course_id')
            ->pluck('total', 'course_id');

        $enrollmentCount = (int) $enrollmentsPerCourse->sum();
        if ($enrollmentCount === 0) {
            return 0;
        }

        $lessonCounts = Lesson::query()
            ->join('course_modules', 'lessons.module_id', '=', 'course_modules.id')
            ->whereIn('course_modules.course_id', $enrollmentsPerCourse->keys())
            ->selectRaw('course_modules.course_id as course_id, COUNT(*) as total')
            ->groupBy('course_modules.course_id')
            ->pluck('total', 'course_id');

        $completedPerCourse = LessonProgress::query()
            ->join('enrollments', 'lesson_progress.enrollment_id', '=', 'enrollments.id')
            ->whereIn('enrollments.status', ['active', 'completed'])
            ->where('lesson_progress.is_completed', true)
            ->selectRaw('enrollments.course_id as course_id, COUNT(*) as total')
            ->groupBy('enrollments.course_id')
            ->pluck('total', 'course_id');

        $sum = 0.0;
        foreach ($enrollmentsPerCourse->keys() as $courseId) {
            $total = (int) ($lessonCounts[$courseId] ?? 0);
            if ($total > 0) {
                $sum += ((int) ($completedPerCourse[$courseId] ?? 0) / $total) * 100;
            }
        }

        return (int) round($sum / $enrollmentCount);
    }

    private function myanmarDateTime($date): string
    {
        if (! $date) {
            return '—';
        }

        return LiveSession::myanmarMonth((int) $date->format('n')).' '.$date->format('d').' · '.$date->format('g:i');
    }
}

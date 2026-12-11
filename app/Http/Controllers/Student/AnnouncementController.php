<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\CourseAnnouncement;
use App\Models\Enrollment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AnnouncementController extends Controller
{
    public function index(Request $request): Response
    {
        $filter = in_array($request->query('filter'), ['pinned', 'general', 'schedule', 'assignment', 'exam'], true) ? $request->query('filter') : 'all';

        $courseIds = Enrollment::query()
            ->where('student_id', $request->user()->id)
            ->pluck('course_id');

        $announcements = CourseAnnouncement::query()
            ->with('course:id,title,slug')
            ->whereIn('course_id', $courseIds)
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())
            // Audience: students see 'all' (default) and 'students';
            // 'instructors' announcements are instructor-only.
            ->whereIn('audience', ['all', 'students'])
            ->when($filter === 'pinned', fn ($q) => $q->where('is_pinned', true))
            ->when($filter !== 'all' && $filter !== 'pinned', fn ($q) => $q->where('type', $filter))
            ->orderByDesc('is_pinned')
            ->latest('published_at')
            ->latest('created_at')
            ->paginate(50)
            ->withQueryString()
            ->through(fn (CourseAnnouncement $a) => [
                'id' => $a->id,
                'title' => $a->title,
                'content' => $a->content,
                'published_at' => optional($a->published_at ?? $a->created_at)?->toDateTimeString(),
                'category' => $a->type,
                'audience' => $a->audience,
                'pinned' => (bool) $a->is_pinned,
                'course' => $a->course ? [
                    'id' => $a->course->id,
                    'title' => $a->course->title,
                    'slug' => $a->course->slug,
                ] : null,
            ]);

        return Inertia::render('Student/Announcements/Index', [
            'announcements' => $announcements,
            'filters' => ['filter' => $filter],
        ]);
    }
}

<?php

namespace App\Http\Controllers\Admin\Academy;

use App\Http\Controllers\Controller;
use App\Models\Assignment;
use App\Models\Submission;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AssignmentController extends Controller
{
    public function index(Request $request): Response
    {
        $tab = in_array($request->query('tab'), ['open', 'closed'], true) ? $request->query('tab') : 'all';
        $q = trim((string) $request->query('q', ''));
        $like = '%'.addcslashes($q, '%_\\').'%';

        // Ungraded submissions across every assignment (was page-derived).
        $pending = Submission::query()
            ->whereNotIn('status', ['graded', 'returned'])
            ->count();

        $assignments = Assignment::query()
            ->with(['course:id,title,instructor_id', 'course.instructor:id,name'])
            ->withCount(['submissions', 'submissions as graded_count' => fn ($q) => $q->whereIn('status', ['graded', 'returned'])])
            ->when($tab === 'closed', fn ($query) => $query->whereNotNull('due_at')->where('due_at', '<', now()))
            ->when($tab === 'open', fn ($query) => $query->where(fn ($w) => $w->whereNull('due_at')->orWhere('due_at', '>=', now())))
            ->when($q !== '', fn ($query) => $query->where(fn ($w) => $w
                ->where('title', 'like', $like)
                ->orWhereHas('course', fn ($c) => $c->where('title', 'like', $like))))
            ->latest()
            ->paginate(50)
            ->withQueryString()
            ->through(fn (Assignment $a) => [
                'id' => $a->id,
                'title' => $a->title,
                'course' => $a->course?->title ?? '—',
                'instructor' => $a->course?->instructor?->name ?? '—',
                'max_score' => $a->max_score,
                'due_at' => optional($a->due_at)?->toDateString(),
                'submissions' => $a->submissions_count,
                'graded' => $a->graded_count,
                'status' => $a->due_at && $a->due_at->isPast() ? 'closed' : 'open',
            ]);

        return Inertia::render('Admin/Academy/Assignments/Index', [
            'assignments' => $assignments,
            'filters' => ['tab' => $tab, 'q' => $q],
            'pending' => $pending,
        ]);
    }
}

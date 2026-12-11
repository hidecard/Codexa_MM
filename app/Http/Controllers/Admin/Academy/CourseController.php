<?php

namespace App\Http\Controllers\Admin\Academy;

use App\Http\Controllers\Controller;
use App\Models\Course;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CourseController extends Controller
{
    public function index(Request $request): Response
    {
        // 'review' is a UI tab with no DB status yet, so it matches nothing
        // server-side instead of only filtering the current page.
        $tab = in_array($request->query('tab'), ['published', 'draft', 'review'], true) ? $request->query('tab') : 'all';
        $q = trim((string) $request->query('q', ''));

        $courses = Course::query()
            ->with(['category:id,name', 'instructor:id,name'])
            ->withCount(['modules', 'lessons', 'enrollments'])
            ->withAvg('reviews', 'rating')
            ->when($tab !== 'all', fn ($query) => $query->where('status', $tab))
            ->when($q !== '', fn ($query) => $query->where('title', 'like', '%'.addcslashes($q, '%_\\').'%'))
            ->latest()
            ->paginate(50)
            ->withQueryString()
            ->through(fn (Course $c) => [
                'id' => $c->id,
                'title' => $c->title,
                'slug' => $c->slug,
                'status' => $c->status,
                'pricing_type' => $c->pricing_type,
                'price' => (float) $c->price,
                'level' => $c->level,
                'category' => $c->category?->name,
                'instructor' => $c->instructor?->name,
                'modules_count' => $c->modules_count,
                'lessons_count' => $c->lessons_count,
                'enrollments_count' => $c->enrollments_count,
                'rating' => $c->reviews_avg_rating ? round((float) $c->reviews_avg_rating, 1) : null,
            ]);

        return Inertia::render('Admin/Academy/Courses/Index', [
            'courses' => $courses,
            'filters' => ['tab' => $tab, 'q' => $q],
        ]);
    }
}

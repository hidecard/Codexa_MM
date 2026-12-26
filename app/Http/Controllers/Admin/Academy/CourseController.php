<?php

namespace App\Http\Controllers\Admin\Academy;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Support\ActivityLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CourseController extends Controller
{
    public function index(): Response
    {
        $courses = Course::query()
            ->with(['category:id,name', 'instructor:id,name'])
            ->withCount(['modules', 'lessons', 'enrollments'])
            ->withAvg('reviews', 'rating')
            ->latest()
            ->get()
            ->map(fn (Course $c) => [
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
            ])->values();

        return Inertia::render('Admin/Academy/Courses/Index', [
            'courses' => $courses,
        ]);
    }

    /** Approve a course submitted for review and publish it. Admin-only route. */
    public function approve(Request $request, Course $course): RedirectResponse
    {
        abort_unless($request->user()->hasAnyRole(['admin', 'super-admin']), 403);
        abort_unless($course->status === 'review', 422, 'Only courses in review can be approved.');

        $course->update([
            'status' => 'published',
            'published_at' => $course->published_at ?? now(),
        ]);

        ActivityLog::record('course.approved', 'Approved and published course '.$course->title, $course);

        return back()->with('success', 'Course approved and published.');
    }

    /** Send a course in review back to draft. Admin-only route. */
    public function reject(Request $request, Course $course): RedirectResponse
    {
        abort_unless($request->user()->hasAnyRole(['admin', 'super-admin']), 403);
        abort_unless($course->status === 'review', 422, 'Only courses in review can be sent back.');

        $course->update(['status' => 'draft']);

        ActivityLog::record('course.review_rejected', 'Sent course '.$course->title.' back to draft', $course, level: 'warning');

        return back()->with('success', 'Course sent back to draft.');
    }
}

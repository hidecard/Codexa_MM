<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Enrollment;
use App\Models\StudentNote;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class NoteController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $courseFilter = (int) $request->query('course_id', 0);
        $q = trim((string) $request->query('q', ''));
        $like = '%'.addcslashes($q, '%_\\').'%';

        $notes = StudentNote::query()
            ->with(['course:id,title', 'lesson:id,title'])
            ->where('student_id', $user->id)
            ->when($courseFilter > 0, fn ($query) => $query->where('course_id', $courseFilter))
            ->when($q !== '', fn ($query) => $query->where(fn ($w) => $w
                ->where('title', 'like', $like)
                ->orWhere('content', 'like', $like)
                ->orWhereHas('lesson', fn ($l) => $l->where('title', 'like', $like))))
            ->latest()
            ->paginate(50)
            ->withQueryString()
            ->through(fn (StudentNote $n) => [
                'id' => $n->id,
                'courseId' => $n->course_id,
                'course' => $n->course?->title,
                'lessonId' => $n->lesson_id,
                'lesson' => $n->title ?? $n->lesson?->title ?? 'မှတ်စု',
                'body' => $n->content,
                'date' => optional($n->created_at)?->toDateString(),
            ]);

        $courses = Enrollment::query()
            ->with('course:id,title')
            ->where('student_id', $user->id)
            ->whereIn('status', ['active', 'completed'])
            ->get()
            ->map(fn (Enrollment $e) => $e->course)
            ->filter()
            ->unique('id')
            ->map(fn ($c) => ['id' => $c->id, 'title' => $c->title])
            ->values();

        $lastNoteAt = StudentNote::query()->where('student_id', $user->id)->max('created_at');

        return Inertia::render('Student/Notes/Index', [
            'notes' => $notes,
            'courses' => $courses,
            'filters' => ['course_id' => $courseFilter ?: null, 'q' => $q],
            'courseCount' => StudentNote::query()->where('student_id', $user->id)->distinct()->count('course_id'),
            'lastDate' => $lastNoteAt ? Carbon::parse($lastNoteAt)->toDateString() : null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'course_id' => ['nullable', 'integer', 'exists:courses,id'],
            'lesson_id' => ['nullable', 'integer', 'exists:lessons,id'],
            'title' => ['nullable', 'string', 'max:255'],
            'content' => ['required', 'string'],
        ]);

        StudentNote::create([
            'student_id' => $request->user()->id,
            'course_id' => $validated['course_id'] ?? null,
            'lesson_id' => $validated['lesson_id'] ?? null,
            'title' => $validated['title'] ?? null,
            'content' => $validated['content'],
        ]);

        return back()->with('success', 'မှတ်စု သိမ်းပြီးပါပြီ');
    }

    public function update(Request $request, StudentNote $note): RedirectResponse
    {
        abort_unless($note->student_id === $request->user()->id, 403);

        $validated = $request->validate([
            'course_id' => ['nullable', 'integer', 'exists:courses,id'],
            'lesson_id' => ['nullable', 'integer', 'exists:lessons,id'],
            'title' => ['nullable', 'string', 'max:255'],
            'content' => ['required', 'string'],
        ]);

        $note->update([
            'course_id' => $validated['course_id'] ?? null,
            'lesson_id' => $validated['lesson_id'] ?? null,
            'title' => $validated['title'] ?? null,
            'content' => $validated['content'],
        ]);

        return back()->with('success', 'မှတ်စု ပြင်ဆင်ပြီးပါပြီ');
    }

    public function destroy(Request $request, StudentNote $note): RedirectResponse
    {
        abort_unless($note->student_id === $request->user()->id, 403);

        $note->delete();

        return back()->with('success', 'မှတ်စု ဖျက်ပြီးပါပြီ');
    }
}

<?php

namespace App\Http\Controllers\Admin\Academy;

use App\Http\Controllers\Controller;
use App\Models\Lesson;
use App\Models\LessonResource;
use App\Services\LessonResourceService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LessonController extends Controller
{
    public function index(Request $request): Response
    {
        $type = in_array($request->query('type'), ['video', 'text', 'quiz', 'assignment'], true) ? $request->query('type') : 'all';
        $q = trim((string) $request->query('q', ''));
        $like = '%'.addcslashes($q, '%_\\').'%';

        $query = Lesson::query()
            ->when($type !== 'all', fn ($query) => $query->where('type', $type))
            ->when($q !== '', fn ($query) => $query->where(fn ($w) => $w
                ->where('title', 'like', $like)
                ->orWhereHas('module', fn ($m) => $m->where('title', 'like', $like)
                    ->orWhereHas('course', fn ($c) => $c->where('title', 'like', $like)))));

        $totalMinutes = (int) (clone $query)->sum('duration');

        $lessons = $query
            ->with(['module:id,course_id,title', 'module.course:id,title'])
            ->orderBy('module_id')
            ->orderBy('position')
            ->paginate(50)
            ->withQueryString()
            ->through(fn (Lesson $l) => [
                'id' => $l->id,
                'title' => $l->title,
                'course' => $l->module?->course?->title ?? '—',
                'module' => $l->module?->title ?? '—',
                'type' => $l->type,
                'duration' => $l->duration,
                'is_free' => (bool) $l->is_free,
            ]);

        return Inertia::render('Admin/Academy/Lessons/Index', [
            'lessons' => $lessons,
            'filters' => ['type' => $type, 'q' => $q],
            'totalMinutes' => $totalMinutes,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'module_id' => ['required', 'integer', 'exists:course_modules,id'],
            'title' => ['required', 'string', 'max:255'],
            'content' => ['nullable', 'string'],
            'video_url' => ['nullable', 'url', 'max:2048'],
            'duration' => ['nullable', 'integer', 'min:0'],
            'position' => ['nullable', 'integer', 'min:1'],
            'type' => ['required', Rule::in(['video', 'text', 'quiz', 'assignment'])],
            'is_free' => ['boolean'],
        ]);
        $validated['duration'] = $validated['duration'] ?? 0;
        $validated['position'] = $validated['position'] ?? ((Lesson::query()->where('module_id', $validated['module_id'])->max('position') ?? 0) + 1);
        $validated['is_free'] = (bool) ($validated['is_free'] ?? false);
        Lesson::query()->create($validated);

        return back()->with('success', 'Lesson added.');
    }

    public function update(Request $request, Lesson $lesson): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['nullable', 'string'],
            'video_url' => ['nullable', 'url', 'max:2048'],
            'duration' => ['nullable', 'integer', 'min:0'],
            'position' => ['nullable', 'integer', 'min:1'],
            'type' => ['required', Rule::in(['video', 'text', 'quiz', 'assignment'])],
            'is_free' => ['boolean'],
        ]);
        $validated['is_free'] = (bool) ($validated['is_free'] ?? $lesson->is_free);
        $lesson->update($validated);

        return back()->with('success', 'Lesson updated.');
    }

    public function destroy(Lesson $lesson): RedirectResponse
    {
        app(LessonResourceService::class)->deleteForLesson($lesson);
        $lesson->delete();

        return back()->with('success', 'Lesson removed.');
    }

    public function storeResource(Request $request, Lesson $lesson): RedirectResponse
    {
        $validated = $request->validate([
            'file' => ['required', 'file', 'max:20480', 'mimes:pdf,doc,docx,ppt,pptx,xls,xlsx,zip,txt,csv,png,jpg,jpeg'],
        ]);
        app(LessonResourceService::class)->store($lesson, $validated['file']);

        return back()->with('success', 'Resource uploaded.');
    }

    public function destroyResource(Lesson $lesson, LessonResource $resource): RedirectResponse
    {
        abort_unless($resource->lesson_id === $lesson->id, 404);
        app(LessonResourceService::class)->delete($resource);

        return back()->with('success', 'Resource removed.');
    }
}

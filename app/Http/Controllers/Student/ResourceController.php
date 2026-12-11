<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Enrollment;
use App\Models\LessonResource;
use App\Support\DownloadName;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ResourceController extends Controller
{
    public function index(Request $request): Response
    {
        $courseIds = Enrollment::query()
            ->where('student_id', $request->user()->id)
            ->whereIn('status', ['active', 'completed'])
            ->pluck('course_id');

        $tab = in_array($request->query('tab'), ['slides', 'code', 'cheat', 'worksheet'], true) ? $request->query('tab') : 'all';
        $q = trim((string) $request->query('q', ''));
        $like = '%'.addcslashes($q, '%_\\').'%';

        // mapType() precedence pushed into SQL: code (zip) > slides
        // (presentation/slide) > cheat (name) > worksheet > cheat default.
        $resources = LessonResource::query()
            ->with(['lesson.module.course:id,title'])
            ->whereHas('lesson.module', fn ($q) => $q->whereIn('course_id', $courseIds))
            ->when($tab === 'code', fn ($query) => $query->where(fn ($w) => $w
                ->where('file_type', 'like', '%zip%')
                ->orWhere('original_name', 'like', '%.zip')))
            ->when($tab === 'slides', fn ($query) => $query
                ->whereNot(fn ($n) => $n->where('file_type', 'like', '%zip%')->orWhere('original_name', 'like', '%.zip'))
                ->where(fn ($w) => $w
                    ->where('file_type', 'like', '%presentation%')
                    ->orWhere('file_type', 'like', '%powerpoint%')
                    ->orWhere('original_name', 'like', '%slide%')))
            ->when($tab === 'worksheet', fn ($query) => $query
                ->whereNot(fn ($n) => $n->where('file_type', 'like', '%zip%')->orWhere('original_name', 'like', '%.zip'))
                ->whereNot(fn ($n) => $n->where('file_type', 'like', '%presentation%')->orWhere('file_type', 'like', '%powerpoint%')->orWhere('original_name', 'like', '%slide%'))
                ->where('original_name', 'not like', '%cheat%')
                ->where(fn ($w) => $w
                    ->where('original_name', 'like', '%worksheet%')
                    ->orWhere('original_name', 'like', '%exercise%')))
            ->when($tab === 'cheat', fn ($query) => $query
                ->whereNot(fn ($n) => $n->where('file_type', 'like', '%zip%')->orWhere('original_name', 'like', '%.zip'))
                ->whereNot(fn ($n) => $n->where('file_type', 'like', '%presentation%')->orWhere('file_type', 'like', '%powerpoint%')->orWhere('original_name', 'like', '%slide%'))
                ->where(fn ($w) => $w
                    ->where('original_name', 'like', '%cheat%')
                    ->orWhere(fn ($d) => $d
                        ->where('original_name', 'not like', '%worksheet%')
                        ->where('original_name', 'not like', '%exercise%'))))
            ->when($q !== '', fn ($query) => $query->where(fn ($w) => $w
                ->where('original_name', 'like', $like)
                ->orWhereHas('lesson.module.course', fn ($c) => $c->where('title', 'like', $like))))
            ->latest()
            ->paginate(50)
            ->withQueryString()
            ->through(function (LessonResource $resource) {
                $course = $resource->lesson?->module?->course;
                $type = $this->mapType($resource->file_type, $resource->original_name);

                return [
                    'id' => $resource->id,
                    'type' => $type,
                    'label' => $this->typeLabel($type),
                    'title' => $resource->original_name,
                    'course' => $course?->title ?? '—',
                    'courseId' => $course?->id ?? 0,
                    'size' => $this->formatSize((int) $resource->file_size),
                    'meta' => $this->metaLabel($resource->file_type),
                ];
            });

        return Inertia::render('Student/Resources/Index', [
            'resources' => $resources,
            'filters' => ['tab' => $tab, 'q' => $q],
        ]);
    }

    /**
     * Download a resource the student is enrolled for. Seeded resources
     * point at paths that may not exist on disk yet — those return the
     * student to the list with an honest message instead of a fake file.
     */
    public function download(Request $request, LessonResource $resource): StreamedResponse|RedirectResponse
    {
        $resource->load('lesson.module.course:id');

        $enrolled = Enrollment::query()
            ->where('student_id', $request->user()->id)
            ->where('course_id', $resource->lesson?->module?->course_id)
            ->whereIn('status', ['active', 'completed'])
            ->exists();

        abort_unless($enrolled, 403);

        if (! $resource->file_path || ! Storage::disk('local')->exists($resource->file_path)) {
            return back()->withErrors(['download' => 'ဖိုင် မတွေ့ပါ — ဆရာထံ မေးမြန်းပါ။']);
        }

        return Storage::disk('local')->download($resource->file_path, DownloadName::sanitize($resource->original_name, basename($resource->file_path)));
    }

    /** LessonResource has only a MIME type, so map it onto the UI's 4 tabs. */
    private function mapType(?string $mime, ?string $name): string
    {
        $mime = strtolower($mime ?? '');
        $name = strtolower($name ?? '');

        if (str_contains($mime, 'zip') || str_contains($mime, 'x-tar') || str_contains($name, '.zip')) {
            return 'code';
        }
        if (str_contains($mime, 'presentation') || str_contains($mime, 'powerpoint') || str_contains($name, 'slide')) {
            return 'slides';
        }
        if (str_contains($name, 'cheat')) {
            return 'cheat';
        }
        if (str_contains($name, 'worksheet') || str_contains($name, 'exercise')) {
            return 'worksheet';
        }

        return 'cheat';
    }

    private function typeLabel(string $type): string
    {
        return match ($type) {
            'slides' => 'Slides',
            'code' => 'Starter Code',
            'worksheet' => 'Worksheet',
            default => 'Cheat Sheet',
        };
    }

    private function metaLabel(?string $mime): string
    {
        return match (true) {
            str_contains((string) $mime, 'pdf') => 'PDF',
            str_contains((string) $mime, 'zip') => 'ZIP',
            str_contains((string) $mime, 'presentation') => 'Slides',
            str_contains((string) $mime, 'word') => 'Word',
            default => $mime ?: 'File',
        };
    }

    private function formatSize(int $bytes): string
    {
        if ($bytes <= 0) {
            return '—';
        }
        if ($bytes < 1024 * 1024) {
            return round($bytes / 1024, 1).' KB';
        }

        return round($bytes / (1024 * 1024), 1).' MB';
    }
}

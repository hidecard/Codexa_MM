<?php

namespace App\Http\Controllers\Api\V1;

use App\Models\Course;
use App\Models\Enrollment;
use App\Services\EnrollmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CourseController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $courses = Course::query()
            ->published()
            ->with(['category:id,name,slug', 'instructor:id,name'])
            ->when($request->filled('search'), fn ($q) => $q->where('title', 'like', '%'.$request->string('search').'%'))
            ->when($request->filled('category_id'), fn ($q) => $q->where('category_id', $request->integer('category_id')))
            ->latest('published_at')
            ->paginate($this->perPage($request->input('per_page')));

        return $this->paginated($courses, fn (Course $course) => $this->coursePayload($course));
    }

    public function show(Course $course): JsonResponse
    {
        abort_unless($course->status === 'published' && $course->published_at, 404);
        $course->load(['category:id,name,slug', 'instructor:id,name', 'modules.lessons:id,module_id,title,duration,position,is_free']);

        return $this->success($this->coursePayload($course, detailed: true));
    }

    public function enrollments(Request $request): JsonResponse
    {
        $enrollments = Enrollment::query()
            ->where('student_id', $request->user()->id)
            ->with('course:id,title,slug,thumbnail')
            ->latest('enrolled_at')
            ->paginate($this->perPage($request->input('per_page')));

        return $this->paginated($enrollments, fn (Enrollment $enrollment) => [
            'id' => $enrollment->id,
            'status' => $enrollment->status,
            'price_paid' => (float) $enrollment->price_paid,
            'enrolled_at' => optional($enrollment->enrolled_at)?->toIso8601String(),
            'completed_at' => optional($enrollment->completed_at)?->toIso8601String(),
            'course' => $enrollment->course ? [
                'id' => $enrollment->course->id,
                'title' => $enrollment->course->title,
                'slug' => $enrollment->course->slug,
            ] : null,
        ]);
    }

    public function enroll(Request $request, Course $course, EnrollmentService $service): JsonResponse
    {
        abort_unless($request->user()->hasRole('student'), 403, 'Only students can enroll.');

        $enrollment = $service->enroll($request->user(), $course);

        return $this->success([
            'id' => $enrollment->id,
            'course_id' => $enrollment->course_id,
            'status' => $enrollment->status,
            'enrolled_at' => optional($enrollment->enrolled_at)?->toIso8601String(),
        ], $enrollment->wasRecentlyCreated ? 201 : 200);
    }

    /** @return array<string, mixed> */
    private function coursePayload(Course $course, bool $detailed = false): array
    {
        $payload = [
            'id' => $course->id,
            'title' => $course->title,
            'slug' => $course->slug,
            'short_description' => $course->short_description,
            'thumbnail' => $course->thumbnail,
            'price' => (float) $course->price,
            'sale_price' => $course->sale_price !== null ? (float) $course->sale_price : null,
            'pricing_type' => $course->pricing_type,
            'level' => $course->level,
            'language' => $course->language,
            'duration' => $course->duration,
            'category' => $course->category ? ['id' => $course->category->id, 'name' => $course->category->name, 'slug' => $course->category->slug] : null,
            'instructor' => $course->instructor ? ['id' => $course->instructor->id, 'name' => $course->instructor->name] : null,
        ];

        if ($detailed) {
            $payload['description'] = $course->description;
            $payload['modules'] = $course->modules->map(fn ($module) => [
                'id' => $module->id,
                'title' => $module->title,
                'position' => $module->position,
                'lessons' => $module->lessons->map(fn ($lesson) => [
                    'id' => $lesson->id,
                    'title' => $lesson->title,
                    'duration' => $lesson->duration,
                    'position' => $lesson->position,
                    'is_free' => (bool) $lesson->is_free,
                ])->values(),
            ])->values();
        }

        return $payload;
    }
}

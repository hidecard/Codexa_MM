<?php

namespace App\Http\Controllers\Instructor;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CourseQuestion;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class QaController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $courseIds = Course::query()
            ->where(fn (Builder $q) => $q->where('instructor_id', $user->id)->orWhereHas('instructors', fn (Builder $qq) => $qq->whereKey($user->id)))
            ->pluck('id');

        $tab = $request->string('tab')->value();
        $tab = in_array($tab, ['all', 'open', 'answered'], true) ? $tab : 'all';

        $base = CourseQuestion::query()->whereIn('course_id', $courseIds);
        $counts = [
            'all' => (clone $base)->count(),
            'open' => (clone $base)->where('is_answered', false)->count(),
        ];
        $counts['answered'] = $counts['all'] - $counts['open'];

        $questions = (clone $base)
            ->with(['student:id,name', 'course:id,title', 'lesson:id,title'])
            ->when($tab === 'open', fn ($q) => $q->where('is_answered', false))
            ->when($tab === 'answered', fn ($q) => $q->where('is_answered', true))
            ->latest()
            ->paginate(50)
            ->withQueryString()
            ->through(fn (CourseQuestion $q) => [
                'id' => $q->id,
                'student' => $q->student?->name ?? 'ကျောင်းသား',
                'courseId' => $q->course_id,
                'courseTitle' => $q->course?->title ?? '',
                'lesson' => $q->lesson?->title ?? '',
                'q' => $q->question,
                'time' => optional($q->created_at)?->toDateString(),
                'answer' => $q->answer ?? '',
                'is_answered' => (bool) $q->is_answered,
            ]);

        return Inertia::render('Instructor/QA/Index', [
            'questions' => $questions,
            'tab' => $tab,
            'counts' => $counts,
        ]);
    }

    public function answer(Request $request, CourseQuestion $question): RedirectResponse
    {
        $validated = $request->validate([
            'answer' => ['required', 'string', 'max:5000'],
        ]);

        abort_unless($this->teaches($request->user(), $question->course), 403);

        $question->update([
            'answer' => $validated['answer'],
            'answered_by' => $request->user()->id,
            'answered_at' => now(),
            'is_answered' => true,
        ]);

        return back()->with('success', 'အဖြေ ပို့ပြီးပါပြီ');
    }

    private function teaches(User $user, ?Course $course): bool
    {
        if ($course === null) {
            return false;
        }

        return $course->instructor_id === $user->id
            || $course->instructors()->whereKey($user->id)->exists();
    }
}

<?php

namespace App\Http\Controllers\Admin\Academy;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\QuizQuestion;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class QuizController extends Controller
{
    public function index(Request $request): Response
    {
        $courseId = (int) $request->query('course_id', 0);

        // The admin quiz page lists individual questions (prototype style).
        $questions = QuizQuestion::query()
            ->with(['quiz:id,title,course_id', 'quiz.course:id,title', 'options:id,question_id,option_text,is_correct,position'])
            ->when($courseId > 0, fn ($query) => $query->whereHas('quiz', fn ($quiz) => $quiz->where('course_id', $courseId)))
            ->latest()
            ->paginate(50)
            ->withQueryString()
            ->through(function (QuizQuestion $q) {
                $options = $q->options->sortBy('position')->values();

                return [
                    'id' => $q->id,
                    'course' => $q->quiz?->course?->title ?? $q->quiz?->title ?? '—',
                    'q' => $q->question,
                    'options' => $options->map(fn ($o) => $o->option_text)->values()->all(),
                    'correct' => max(0, $options->search(fn ($o) => (bool) $o->is_correct)),
                ];
            });

        return Inertia::render('Admin/Academy/Quizzes/Index', [
            'questions' => $questions,
            // Lookup for the course select (id/title only).
            'courses' => Course::query()->orderBy('title')->get(['id', 'title']),
            'filters' => ['course_id' => $courseId ?: null],
        ]);
    }
}

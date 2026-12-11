<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\CourseCategory;
use App\Models\CourseReview;
use App\Models\Enrollment;
use App\Models\Setting;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class PublicHomeController extends Controller
{
    public function __invoke(): Response
    {
        $courses = Course::query()
            ->published()
            ->with(['category:id,name,slug', 'instructor:id,name'])
            ->latest('published_at')
            ->take(12)
            ->get();

        $categories = CourseCategory::query()
            ->where('is_active', true)
            ->withCount(['courses' => fn ($query) => $query->published()])
            ->orderBy('position')
            ->get(['id', 'name', 'slug']);

        // The role() scope throws when the role does not exist yet (fresh,
        // unseeded database), so only query instructors when the role exists.
        $hasInstructorRole = Role::query()->where('name', 'instructor')->where('guard_name', 'web')->exists();

        // Published courses taught as primary instructor plus co-taught
        // courses, counted in the instructor query itself (was one count
        // query per instructor). The whereColumn keeps a course whose
        // primary instructor is also in the co-instructor pivot from
        // being counted twice, matching the old OR query.
        $instructors = $hasInstructorRole
            ? User::query()->role('instructor')->with('profile')
                ->withCount([
                    'taughtCourses as taught_courses_count' => fn ($query) => $query->published(),
                    'instructedCourses as co_taught_courses_count' => fn ($query) => $query->published()
                        ->whereColumn('courses.instructor_id', '!=', 'course_instructors.instructor_id'),
                ])
                ->orderBy('name')->take(6)->get()
            : collect();

        $instructors->each(function (User $instructor) {
            $instructor->setAttribute(
                'courses_count',
                (int) $instructor->taught_courses_count + (int) $instructor->co_taught_courses_count,
            );
        });

        return Inertia::render('Public/Home', [
            'courses' => $courses,
            'categories' => $categories,
            'instructors' => $instructors,
            // Landing-page content from the admin CMS (keys landing_promo,
            // landing_hero_title, landing_hero_intro). Null when no CMS
            // value exists yet — the page falls back to its hardcoded copy.
            'landing' => [
                'promo' => Setting::getValue('landing_promo'),
                'heroTitle' => Setting::getValue('landing_hero_title'),
                'heroIntro' => Setting::getValue('landing_hero_intro'),
            ],
            'stats' => [
                'courses' => Course::query()->published()->count(),
                'students' => Enrollment::query()->distinct('student_id')->count('student_id'),
                'instructors' => $hasInstructorRole ? User::query()->role('instructor')->count() : 0,
                'rating' => round((float) CourseReview::query()->where('is_approved', true)->avg('rating'), 1) ?: null,
            ],
        ]);
    }
}

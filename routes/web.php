<?php

use App\Http\Controllers\CertificateVerificationController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\InstructorApplicationController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\NotificationPreferenceController;
use App\Http\Controllers\PublicBlogController;
use App\Http\Controllers\PublicCourseController;
use App\Http\Controllers\PublicFaqController;
use App\Http\Controllers\PublicHomeController;
use App\Http\Controllers\PublicInstructorController;
use App\Http\Controllers\PublicPortfolioController;
use App\Http\Controllers\PublicServiceController;
use App\Http\Controllers\SitemapController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', PublicHomeController::class)->name('home');

// UI language switch (en/my); guests persist to session, users to users.locale.
Route::post('/locale', [LocaleController::class, 'update'])->name('locale.update');

// Maintenance notice: authenticated non-admin users are redirected here
// while feature_maintenance is on (EnsureNotUnderMaintenance middleware).
Route::get('/maintenance', function () {
    return Inertia::render('Auth/Maintenance');
})->name('maintenance');

Route::get('/jobs', function () {
    return Inertia::render('Public/Jobs');
})->name('jobs');

Route::get('/teach', [InstructorApplicationController::class, 'show'])->name('teach');
Route::post('/teach/apply', [InstructorApplicationController::class, 'store'])
    ->middleware(['auth', 'verified'])
    ->name('teach.apply');

Route::get('/dashboard', function () {
    $user = request()->user();

    return match (true) {
        $user->hasRole('admin') => redirect()->route('admin.dashboard'),
        // Support/Finance staff enter the admin panel via `admin.access`.
        $user->hasAnyRole(['support', 'finance']) => redirect()->route('admin.dashboard'),
        $user->hasRole('instructor') => redirect()->route('instructor.dashboard'),
        $user->hasRole('client') => redirect()->route('client.dashboard'),
        $user->hasRole('student') => redirect()->route('student.dashboard'),
        default => abort(403, 'No portal role is assigned to this account.'),
    };
})->middleware('auth')->name('dashboard');

Route::put('/notification-preferences', [NotificationPreferenceController::class, 'update'])
    ->middleware('auth')
    ->name('notification-preferences.update');

Route::get('/about', function () {
    return Inertia::render('Public/About');
})->name('about');

Route::get('/courses', [PublicCourseController::class, 'index'])->name('courses.index');

Route::get('/courses/categories', [PublicCourseController::class, 'categories'])->name('courses.categories');

Route::get('/courses/{course:slug}', [PublicCourseController::class, 'show'])->name('courses.show');

Route::get('/courses/{course:slug}/curriculum', [PublicCourseController::class, 'curriculum'])->name('courses.curriculum');

Route::get('/services', [PublicServiceController::class, 'index'])->name('services.index');

Route::get('/services/{service:slug}', [PublicServiceController::class, 'show'])->name('services.show');

Route::get('/portfolio', [PublicPortfolioController::class, 'index'])->name('portfolio.index');

Route::get('/portfolio/{project:slug}', [PublicPortfolioController::class, 'show'])->name('portfolio.show');

Route::get('/instructors', [PublicInstructorController::class, 'index'])->name('instructors.index');

Route::get('/instructors/{instructor}', [PublicInstructorController::class, 'show'])->name('instructors.show');

Route::get('/blog', [PublicBlogController::class, 'index'])->name('blog.index');

Route::get('/blog/{post:slug}', [PublicBlogController::class, 'show'])->name('blog.show');

Route::get('/contact', function () {
    return Inertia::render('Public/Contact');
})->name('contact');
Route::post('/contact', [ContactController::class, 'store'])->middleware('throttle:10,1')->name('contact.store');

Route::get('/faq', PublicFaqController::class)->name('faq');

Route::get('/verify/{code}', CertificateVerificationController::class)
    ->middleware('throttle:30,1')
    ->name('certificates.verify');

Route::get('/privacy-policy', function () {
    return Inertia::render('Public/PrivacyPolicy');
})->name('privacy-policy');

Route::get('/terms', function () {
    return Inertia::render('Public/Terms');
})->name('terms');

Route::get('/sitemap.xml', SitemapController::class)->name('sitemap');

Route::get('/robots.txt', function () {
    return response("User-agent: *\nDisallow: /admin/\nDisallow: /student/\nDisallow: /instructor/\nDisallow: /client/\nSitemap: ".url('/sitemap.xml')."\n", 200, [
        'Content-Type' => 'text/plain; charset=UTF-8',
    ]);
})->name('robots');

require __DIR__.'/health.php';
require __DIR__.'/auth.php';
// Backend-completion write routes. The duplicate closure sample-data
// routes in academy.php/admin.php were removed at integration, so these
// controller routes are the only registration for their URIs.
require __DIR__.'/admin_commerce.php';
require __DIR__.'/admin_content.php';
require __DIR__.'/admin_platform.php';
require __DIR__.'/admin_ops.php';
require __DIR__.'/academy_writes.php';
require __DIR__.'/academy.php';
require __DIR__.'/solutions.php';
require __DIR__.'/admin.php';

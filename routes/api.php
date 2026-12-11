<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CourseController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\SolutionsController;
use Illuminate\Support\Facades\Route;

/*
| Versioned JSON API for future mobile clients. Sanctum bearer tokens,
| consistent envelope (see ApiController), throttled. Contract:
| docs/openapi.yaml.
*/
Route::prefix('v1')->name('api.v1.')->middleware('throttle:60,1')->group(function () {
    Route::post('/auth/login', [AuthController::class, 'login'])
        ->middleware('throttle:5,1')->name('auth.login');

    Route::get('/courses', [CourseController::class, 'index'])->name('courses.index');
    Route::get('/courses/{course}', [CourseController::class, 'show'])->name('courses.show');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout'])->name('auth.logout');
        Route::get('/me', [AuthController::class, 'me'])->name('me');
        Route::patch('/me', [AuthController::class, 'updateProfile'])->name('me.update');

        Route::get('/enrollments', [CourseController::class, 'enrollments'])->name('enrollments.index');
        Route::post('/courses/{course}/enroll', [CourseController::class, 'enroll'])->name('courses.enroll');

        Route::get('/projects', [SolutionsController::class, 'projects'])->name('projects.index');
        Route::get('/projects/{project}', [SolutionsController::class, 'project'])->name('projects.show');

        Route::get('/invoices', [SolutionsController::class, 'invoices'])->name('invoices.index');
        Route::get('/invoices/{invoice}', [SolutionsController::class, 'invoice'])->name('invoices.show');

        Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
        Route::post('/notifications/{notification}/read', [NotificationController::class, 'markRead'])->name('notifications.read');
        Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead'])->name('notifications.read-all');
    });
});

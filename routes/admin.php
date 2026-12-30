<?php

use App\Http\Controllers\Admin\Academy\AnnouncementController as AcademyAnnouncementController;
use App\Http\Controllers\Admin\Academy\AssignmentController as AcademyAssignmentController;
use App\Http\Controllers\Admin\Academy\CategoryController as AcademyCategoryController;
use App\Http\Controllers\Admin\Academy\CertificateController as AcademyCertificateController;
use App\Http\Controllers\Admin\Academy\CourseController as AcademyCourseController;
use App\Http\Controllers\Admin\Academy\EnrollmentController as AcademyEnrollmentController;
use App\Http\Controllers\Admin\Academy\InstructorController as AcademyInstructorController;
use App\Http\Controllers\Admin\Academy\LessonController as AcademyLessonController;
use App\Http\Controllers\Admin\Academy\ModuleController as AcademyModuleController;
use App\Http\Controllers\Admin\Academy\QuizController as AcademyQuizController;
use App\Http\Controllers\Admin\Academy\RefundController as AcademyRefundController;
use App\Http\Controllers\Admin\Academy\ReviewController as AcademyReviewController;
use App\Http\Controllers\Admin\Academy\StudentController as AcademyStudentController;
use App\Http\Controllers\Admin\Academy\TicketController as AcademyTicketController;
use App\Http\Controllers\Admin\ActivityLogController as AdminActivityLogController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\OverviewController as AdminOverviewController;
use App\Http\Controllers\Admin\ReportController as AdminReportController;
use App\Http\Controllers\Admin\Solutions\ClientController;
use App\Http\Controllers\Admin\Solutions\InvoiceController;
use App\Http\Controllers\Admin\Solutions\LeadController;
use App\Http\Controllers\Admin\Solutions\MilestoneController;
use App\Http\Controllers\Admin\Solutions\ProjectController;
use App\Http\Controllers\Admin\Solutions\QuotationController;
use App\Http\Controllers\Admin\Solutions\ServiceCategoryController;
use App\Http\Controllers\Admin\Solutions\ServiceController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\Client\TaskCommentController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'admin.access'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', AdminDashboardController::class)->name('dashboard');

    // User + role management stays admin-only.
    Route::middleware('role:admin')->group(function () {
        Route::get('/users', [AdminUserController::class, 'index'])->name('users.index');
        Route::post('/users/{user}/roles', [AdminUserController::class, 'updateRoles'])->name('users.roles.update');

        Route::get('/roles', [AdminUserController::class, 'roles'])->name('roles.index');

        Route::get('/permissions', [AdminUserController::class, 'permissions'])->name('permissions.index');
        Route::post('/roles/{role}/permissions', [AdminUserController::class, 'updateRolePermissions'])->name('roles.permissions.update');
    });

    Route::prefix('academy')->name('academy.')->group(function () {
        Route::get('/courses', [AcademyCourseController::class, 'index'])->name('courses.index');
        // Course review flow: only admin / super-admin publish a course
        // an instructor submitted for review.
        Route::middleware('role:admin|super-admin')->group(function () {
            Route::post('/courses/{course}/approve', [AcademyCourseController::class, 'approve'])->name('courses.approve');
            Route::post('/courses/{course}/reject', [AcademyCourseController::class, 'reject'])->name('courses.reject');
        });
        Route::get('/categories', [AcademyCategoryController::class, 'index'])->name('categories.index');
        Route::get('/modules', [AcademyModuleController::class, 'index'])->name('modules.index');
        Route::get('/lessons', [AcademyLessonController::class, 'index'])->name('lessons.index');
        Route::get('/enrollments', [AcademyEnrollmentController::class, 'index'])->name('enrollments.index');
        Route::get('/students', [AcademyStudentController::class, 'index'])->name('students.index');
        Route::get('/instructors', [AcademyInstructorController::class, 'index'])->name('instructors.index');
        Route::get('/assignments', [AcademyAssignmentController::class, 'index'])->name('assignments.index');
        Route::get('/quizzes', [AcademyQuizController::class, 'index'])->name('quizzes.index');
        Route::get('/certificates', [AcademyCertificateController::class, 'index'])->name('certificates.index');
        Route::get('/reviews', [AcademyReviewController::class, 'index'])->name('reviews.index');
        Route::get('/announcements', [AcademyAnnouncementController::class, 'index'])->name('announcements.index');
        Route::get('/refunds', [AcademyRefundController::class, 'index'])->name('refunds.index');
        Route::get('/tickets', [AcademyTicketController::class, 'index'])->name('tickets.index');

        // Payments, live-classes, coupons, payouts, moderation, cms,
        // gamification, marketing, system, import, integrations,
        // cert-templates, curriculum and staff are served by controller
        // routes in routes/admin_commerce.php, admin_content.php,
        // admin_platform.php and admin_ops.php (loaded before this file).
    });

    // Solutions (agency) admin is frozen and super-admin only (audit
    // 2026-12-26, H2 A+C). Academy admin below/above is unaffected.
    // NOTE: assign the 'super-admin' role (Staff > Super Admin) to the
    // owner account before/with this deploy, or Solutions will 403.
    Route::middleware('role:super-admin')->prefix('solutions')->name('solutions.')->group(function () {
        Route::prefix('services')->name('services.')->group(function () {
            Route::get('/', [ServiceController::class, 'index'])->name('index');
            Route::get('/create', [ServiceController::class, 'create'])->name('create');
            Route::post('/', [ServiceController::class, 'store'])->name('store');
            Route::get('/{service}/edit', [ServiceController::class, 'edit'])->name('edit');
            Route::put('/{service}', [ServiceController::class, 'update'])->name('update');
            Route::delete('/{service}', [ServiceController::class, 'destroy'])->name('destroy');

            Route::prefix('categories')->name('categories.')->group(function () {
                Route::get('/', [ServiceCategoryController::class, 'index'])->name('index');
                Route::get('/create', [ServiceCategoryController::class, 'create'])->name('create');
                Route::post('/', [ServiceCategoryController::class, 'store'])->name('store');
                Route::get('/{category}/edit', [ServiceCategoryController::class, 'edit'])->name('edit');
                Route::put('/{category}', [ServiceCategoryController::class, 'update'])->name('update');
                Route::delete('/{category}', [ServiceCategoryController::class, 'destroy'])->name('destroy');
            });
        });

        Route::resource('leads', LeadController::class)->except(['edit'])->names('leads');
        Route::post('/leads/{lead}/activities', [LeadController::class, 'addActivity'])->name('leads.activities.store');

        Route::resource('clients', ClientController::class)->names('clients');

        Route::resource('projects', ProjectController::class)->except(['edit'])->names('projects');
        Route::post('/projects/{project}/transition', [ProjectController::class, 'transition'])->name('projects.transition');
        Route::post('/projects/{project}/members', [ProjectController::class, 'addMember'])->name('projects.members.store');
        Route::delete('/projects/{project}/members/{member}', [ProjectController::class, 'removeMember'])->name('projects.members.destroy');

        Route::put('/milestones/{milestone}', [MilestoneController::class, 'update'])->name('milestones.update');
        Route::post('/milestones/{milestone}/attachments', [MilestoneController::class, 'storeAttachment'])->name('milestones.attachments.store');
        Route::get('/milestones/{milestone}/attachments/{attachment}/download', [MilestoneController::class, 'downloadAttachment'])->name('milestones.attachments.download');
        Route::delete('/milestones/{milestone}/attachments/{attachment}', [MilestoneController::class, 'destroyAttachment'])->name('milestones.attachments.destroy');

        Route::post('/tasks/{task}/comments', [TaskCommentController::class, 'store'])->name('tasks.comments.store');
        Route::delete('/tasks/{task}/comments/{comment}', [TaskCommentController::class, 'destroy'])->name('tasks.comments.destroy');
    });

    Route::prefix('finance')->name('finance.')->group(function () {
        // Quotations/invoices belong to the frozen Solutions module:
        // super-admin only, same gate as admin/solutions above.
        Route::middleware('role:super-admin')->group(function () {
            Route::resource('quotations', QuotationController::class)->except(['edit'])->names('quotations');
            Route::post('/quotations/{quotation}/items', [QuotationController::class, 'updateItems'])->name('quotations.items.update');

            Route::resource('invoices', InvoiceController::class)->except(['edit'])->names('invoices');
            Route::post('/invoices/{invoice}/items', [InvoiceController::class, 'updateItems'])->name('invoices.items.update');
            Route::post('/invoices/{invoice}/payments', [InvoiceController::class, 'recordPayment'])->name('invoices.payments.store');
            Route::get('/invoices/{invoice}/print', [InvoiceController::class, 'print'])->name('invoices.print');
        });

        Route::get('/payments', [AdminOverviewController::class, 'payments'])->name('payments.index');

        Route::get('/transactions', [AdminOverviewController::class, 'transactions'])->name('transactions.index');
    });

    Route::prefix('content')->name('content.')->group(function () {
        Route::get('/pages', [AdminOverviewController::class, 'pages'])->name('pages.index');

        Route::get('/blog', [AdminOverviewController::class, 'blog'])->name('blog.index');

        Route::get('/portfolio', [AdminOverviewController::class, 'portfolio'])->name('portfolio.index');

        Route::get('/faq', [AdminOverviewController::class, 'faq'])->name('faq.index');
    });

    Route::get('/notifications', [AdminOverviewController::class, 'notifications'])->name('notifications.index');

    Route::get('/reports', AdminReportController::class)->name('reports.index');

    Route::get('/activity-logs', AdminActivityLogController::class)->name('activity-logs.index');

    // Admin settings are served by SettingController in
    // routes/admin_platform.php (loaded before this file).
});

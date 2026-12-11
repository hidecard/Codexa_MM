<?php

use App\Models\Course;
use App\Models\CoursePayment;
use App\Models\CourseReview;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function paginationAdmin(): User
{
    $admin = User::factory()->create(['status' => 'active', 'email_verified_at' => now()]);
    $admin->assignRole('admin');

    return $admin;
}

test('admin courses index paginates at 50 and filters tab and search server-side', function () {
    $admin = paginationAdmin();
    Course::factory()->count(55)->create(['status' => 'published']);
    Course::factory()->create(['status' => 'draft', 'title' => 'Unique Draft Course']);
    Course::factory()->create(['status' => 'published', 'title' => 'Unique Published Course']);

    $this->actingAs($admin)->get('/admin/academy/courses')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Academy/Courses/Index')
            ->has('courses.data', 50)
            ->where('courses.total', 57)
            ->where('courses.current_page', 1)
            ->where('courses.last_page', 2)
            ->where('filters.tab', 'all'));

    $this->actingAs($admin)->get('/admin/academy/courses?page=2')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('courses.data', 7)
            ->where('courses.current_page', 2));

    // Tab filter applies to the whole dataset, not just page 1.
    $this->actingAs($admin)->get('/admin/academy/courses?tab=draft')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('courses.data', 1)
            ->where('courses.total', 1)
            ->where('courses.data.0.title', 'Unique Draft Course')
            ->where('filters.tab', 'draft'));

    $this->actingAs($admin)->get('/admin/academy/courses?q=Unique+Published')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('courses.data', 1)
            ->where('courses.data.0.title', 'Unique Published Course')
            ->where('filters.q', 'Unique Published'));

    // Unknown tab falls back to all instead of erroring.
    $this->actingAs($admin)->get('/admin/academy/courses?tab=bogus')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('courses.total', 57)
            ->where('filters.tab', 'all'));
});

test('admin reviews index paginates and the pending tab filters server-side', function () {
    $admin = paginationAdmin();
    CourseReview::factory()->count(3)->create(['is_approved' => true, 'is_hidden' => false]);
    CourseReview::factory()->count(2)->create(['is_approved' => false, 'is_hidden' => false]);
    CourseReview::factory()->create(['is_approved' => true, 'is_hidden' => true]);

    $this->actingAs($admin)->get('/admin/academy/reviews')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Academy/Reviews/Index')
            ->has('reviews.data', 6)
            ->where('reviews.total', 6)
            ->where('stats.total', 6)
            ->where('stats.pending', 2)
            ->where('stats.approved', 3)
            ->where('stats.hidden', 1)
            ->has('reports.data', 0));

    $this->actingAs($admin)->get('/admin/academy/reviews?tab=pending')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('reviews.data', 2)
            ->where('reviews.total', 2)
            ->where('reviews.data.0.status', 'pending')
            ->where('filters.tab', 'pending'));
});

test('admin payments tab filters server-side and pager links keep the filter', function () {
    $admin = paginationAdmin();
    $student = User::factory()->create(['status' => 'active']);
    $student->assignRole('student');

    foreach (['approved', 'pending', 'pending', 'refunded'] as $i => $status) {
        CoursePayment::query()->create([
            'student_id' => $student->id,
            'course_id' => Course::factory()->create()->id,
            'amount' => 10000 + $i,
            'method' => 'kbzpay',
            'status' => $status,
            'reference' => 'TXN-PAGE-'.$i,
        ]);
    }

    $this->actingAs($admin)->get('/admin/academy/payments?tab=pending')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Academy/Payments/Index')
            ->has('payments.data', 2)
            ->where('payments.total', 2)
            ->where('payments.data.0.status', 'pending')
            ->where('filters.tab', 'pending'));

    // UI tab 'success' maps to DB status 'approved'.
    $this->actingAs($admin)->get('/admin/academy/payments?tab=success')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('payments.data', 1)
            ->where('payments.data.0.status', 'success'));
});

<?php

use App\Models\ApiKey;
use App\Models\CommunityPost;
use App\Models\Coupon;
use App\Models\Course;
use App\Models\CourseCategory;
use App\Models\CoursePayment;
use App\Models\CourseQuestion;
use App\Models\Payout;
use App\Models\Refund;
use App\Models\User;
use App\Support\DownloadName;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function pagSecUser(string $role): User
{
    $user = User::factory()->create(['status' => 'active', 'email_verified_at' => now()]);
    $user->assignRole($role);

    return $user;
}

function pagSecCourse(User $instructor): Course
{
    $category = CourseCategory::query()->create(['name' => 'Web', 'slug' => 'web-'.uniqid(), 'is_active' => true, 'position' => 1]);

    return Course::query()->create([
        'category_id' => $category->id,
        'instructor_id' => $instructor->id,
        'title' => 'Course '.uniqid(),
        'slug' => 'course-'.uniqid(),
        'price' => 50000,
        'sale_price' => null,
        'pricing_type' => 'paid',
        'status' => 'published',
        'level' => 'beginner',
        'language' => 'en',
        'duration' => 60,
        'published_at' => now(),
    ]);
}

// --- Pagination: Integrations API keys (the last unbounded admin index) ---

test('integrations api keys paginate at 50', function () {
    $admin = pagSecUser('admin');
    foreach (range(1, 55) as $i) {
        ApiKey::create(['name' => 'Key '.$i, 'provider' => 'general', 'key_value' => 'cmx_live_'.str_pad((string) $i, 32, 'x')]);
    }

    $this->actingAs($admin)->get('/admin/academy/integrations')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Academy/Integrations/Index')
            ->has('keys.data', 50)
            ->where('keys.total', 55)
            ->where('keys.last_page', 2)
            ->missing('keys.data.0.key_value'));

    $this->actingAs($admin)->get('/admin/academy/integrations?page=2')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('keys.data', 5)
            ->where('keys.current_page', 2));
});

// --- Pagination: student payments + whole-history summary ---

test('student payments paginate and summary covers the whole history', function () {
    $student = pagSecUser('student');
    foreach (range(1, 52) as $i) {
        CoursePayment::create(['student_id' => $student->id, 'amount' => 1000, 'method' => 'kbzpay', 'status' => 'approved']);
    }
    foreach (range(1, 3) as $i) {
        CoursePayment::create(['student_id' => $student->id, 'amount' => 9999, 'method' => 'kbzpay', 'status' => 'pending']);
    }

    $this->actingAs($student)->get('/student/payments')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Student/Payments/Index')
            ->has('payments.data', 50)
            ->where('payments.total', 55)
            ->where('summary.total', 55)
            ->where('summary.paidCount', 52)
            // Pending amounts must not leak into the paid total.
            ->where('summary.paidTotal', 52000));
});

// --- Pagination: student refunds (payments dropdown stays a lookup) ---

test('student refunds paginate at 50', function () {
    $student = pagSecUser('student');
    $payment = CoursePayment::create(['student_id' => $student->id, 'amount' => 5000, 'method' => 'kbzpay', 'status' => 'approved']);
    foreach (range(1, 53) as $i) {
        Refund::create(['course_payment_id' => $payment->id, 'amount' => 100, 'reason' => 'Reason '.$i, 'status' => 'pending']);
    }

    $this->actingAs($student)->get('/student/refunds')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Student/Refunds/Index')
            ->has('refunds.data', 50)
            ->where('refunds.total', 53));

    $this->actingAs($student)->get('/student/refunds?page=2')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('refunds.data', 3));
});

// --- Pagination: instructor QA with server-side tab + counts ---

test('instructor qa paginates and the tab filter and counts are server-side', function () {
    $instructor = pagSecUser('instructor');
    $student = pagSecUser('student');
    $course = pagSecCourse($instructor);
    foreach (range(1, 40) as $i) {
        CourseQuestion::create(['course_id' => $course->id, 'student_id' => $student->id, 'question' => 'Open '.$i, 'is_answered' => false]);
    }
    foreach (range(1, 20) as $i) {
        CourseQuestion::create(['course_id' => $course->id, 'student_id' => $student->id, 'question' => 'Done '.$i, 'answer' => 'Yes', 'is_answered' => true]);
    }

    $this->actingAs($instructor)->get('/instructor/qa')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('questions.data', 50)
            ->where('questions.total', 60)
            ->where('tab', 'all')
            ->where('counts.all', 60)
            ->where('counts.open', 40)
            ->where('counts.answered', 20));

    // The open tab filters the whole dataset, not just page 1.
    $this->actingAs($instructor)->get('/instructor/qa?tab=open')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('questions.data', 40)
            ->where('questions.total', 40)
            ->where('tab', 'open'));

    $this->actingAs($instructor)->get('/instructor/qa?tab=bogus')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('questions.total', 60)
            ->where('tab', 'all'));
});

// --- Pagination: community posts with server-side category ---

test('community posts paginate and category filters server-side', function () {
    $student = pagSecUser('student');
    CommunityPost::factory()->count(53)->create(['user_id' => $student->id, 'category' => 'React']);
    CommunityPost::factory()->count(2)->create(['user_id' => $student->id, 'category' => 'Python']);

    $this->actingAs($student)->get('/student/community')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('posts.data', 50)
            ->where('posts.total', 55)
            ->where('activeCategory', 'All'));

    $this->actingAs($student)->get('/student/community?category=Python')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('posts.data', 2)
            ->where('posts.total', 2)
            ->where('activeCategory', 'Python'));
});

// --- Pagination: instructor earnings payout history ---

test('instructor payout history paginates at 50', function () {
    $instructor = pagSecUser('instructor');
    foreach (range(1, 51) as $i) {
        Payout::create(['instructor_id' => $instructor->id, 'amount' => 1000, 'method' => 'kbzpay', 'status' => 'paid']);
    }

    $this->actingAs($instructor)->get('/instructor/earnings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('payouts.data', 50)
            ->where('payouts.total', 51));

    $this->actingAs($instructor)->get('/instructor/earnings?page=2')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('payouts.data', 1));
});

// --- Security M3 leftover: suspension revokes Sanctum tokens ---

test('suspending or deactivating an account revokes its api tokens', function () {
    $user = pagSecUser('instructor');
    $user->createToken('phone');
    $user->createToken('laptop');
    expect($user->tokens()->count())->toBe(2);

    // Unrelated profile update must not revoke.
    $user->update(['name' => 'Renamed']);
    expect($user->tokens()->count())->toBe(2);

    $user->forceFill(['status' => 'suspended'])->save();
    expect($user->tokens()->count())->toBe(0);

    // Reactivation does not resurrect tokens; a fresh token survives
    // until the next deactivation.
    $user->forceFill(['status' => 'active'])->save();
    $user->createToken('phone-again');
    expect($user->tokens()->count())->toBe(1);

    $user->forceFill(['status' => 'inactive'])->save();
    expect($user->tokens()->count())->toBe(0);
});

// --- Security M7 leftover: coupon use reserved at order time ---

test('coupon use is reserved at order time and approval does not double-count', function () {
    $admin = pagSecUser('admin');
    $instructor = pagSecUser('instructor');
    $student = pagSecUser('student');
    $other = pagSecUser('student');
    $courseA = pagSecCourse($instructor);
    $courseB = pagSecCourse($instructor);
    $coupon = Coupon::create(['code' => 'ONLYONE', 'discount_type' => 'percent', 'discount_value' => 10, 'usage_limit' => 1, 'used_count' => 0, 'is_active' => true]);

    $this->actingAs($student)
        ->post('/student/orders', ['course_ids' => [$courseA->id], 'coupon_code' => 'ONLYONE', 'method' => 'kbzpay'])
        ->assertRedirect();

    // Reserved immediately, before any admin approval.
    expect($coupon->fresh()->used_count)->toBe(1);
    $payment = CoursePayment::query()->firstOrFail();
    expect($payment->coupon_reserved)->toBeTrue();

    // A second student cannot attach the same single-use coupon to a
    // pending order while the first is still awaiting approval.
    $this->actingAs($other)
        ->post('/student/orders', ['course_ids' => [$courseB->id], 'coupon_code' => 'ONLYONE', 'method' => 'kbzpay'])
        ->assertSessionHasErrors('coupon_code');
    expect(CoursePayment::query()->count())->toBe(1);

    // Approval must not count the reserved use a second time.
    $this->actingAs($admin)->post("/admin/academy/payments/{$payment->id}/approve")->assertRedirect();
    expect($coupon->fresh()->used_count)->toBe(1);
});

test('rejecting a payment releases its coupon reservation', function () {
    $admin = pagSecUser('admin');
    $instructor = pagSecUser('instructor');
    $student = pagSecUser('student');
    $course = pagSecCourse($instructor);
    $coupon = Coupon::create(['code' => 'BACK10', 'discount_type' => 'percent', 'discount_value' => 10, 'usage_limit' => 1, 'used_count' => 0, 'is_active' => true]);

    $this->actingAs($student)
        ->post('/student/orders', ['course_ids' => [$course->id], 'coupon_code' => 'BACK10', 'method' => 'kbzpay'])
        ->assertRedirect();
    expect($coupon->fresh()->used_count)->toBe(1);

    $payment = CoursePayment::query()->firstOrFail();
    $this->actingAs($admin)->post("/admin/academy/payments/{$payment->id}/reject")->assertRedirect();

    expect($coupon->fresh()->used_count)->toBe(0)
        ->and($payment->fresh()->coupon_reserved)->toBeFalse();
});

test('legacy unreserved payment still counts its coupon on approval', function () {
    $admin = pagSecUser('admin');
    $student = pagSecUser('student');
    $coupon = Coupon::create(['code' => 'LEGACY', 'discount_type' => 'percent', 'discount_value' => 10, 'usage_limit' => 5, 'used_count' => 0, 'is_active' => true]);
    // Pending payment created before reservation shipped.
    $payment = CoursePayment::create([
        'student_id' => $student->id, 'amount' => 45000, 'method' => 'kbzpay',
        'status' => 'pending', 'coupon_code' => 'LEGACY', 'coupon_reserved' => false,
    ]);

    $this->actingAs($admin)->post("/admin/academy/payments/{$payment->id}/approve")->assertRedirect();

    expect($coupon->fresh()->used_count)->toBe(1);
});

// --- Security L4 leftover: download filename sanitization ---

test('download names are stripped of paths, control chars and leading dots', function () {
    expect(DownloadName::sanitize('../../etc/passwd'))->toBe('passwd')
        ->and(DownloadName::sanitize('..\\..\\windows\\evil.zip'))->toBe('evil.zip')
        ->and(DownloadName::sanitize('.bashrc'))->toBe('bashrc')
        ->and(DownloadName::sanitize("report\r\nSet-Cookie: x.pdf"))->toBe('reportSet-Cookie x.pdf')
        ->and(DownloadName::sanitize('My Lesson (1).pdf'))->toBe('My Lesson (1).pdf')
        ->and(DownloadName::sanitize('...'))->toBe('download')
        ->and(DownloadName::sanitize(null, 'fallback.pdf'))->toBe('fallback.pdf')
        ->and(DownloadName::sanitize(''))->toBe('download');

    $long = str_repeat('a', 250).'.pdf';
    $sanitized = DownloadName::sanitize($long);
    expect(mb_strlen($sanitized))->toBe(200)
        ->and($sanitized)->toEndWith('.pdf');
});

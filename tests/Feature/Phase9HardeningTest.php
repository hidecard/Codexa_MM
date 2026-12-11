<?php

use App\Models\Client;
use App\Models\Course;
use App\Models\CourseReview;
use App\Models\Enrollment;
use App\Models\Invoice;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\QuizOption;
use App\Models\QuizQuestion;
use App\Models\Quotation;
use App\Models\Setting;
use App\Models\SystemLog;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function p9User(string $role, array $attributes = []): User
{
    $user = User::factory()->create(array_merge([
        'status' => 'active',
        'email_verified_at' => now(),
    ], $attributes));
    $user->assignRole($role);

    return $user;
}

/**
 * Enrolled student + quiz with two 10-point single-choice questions.
 * Returns [student, quiz, correctOptionQ1, correctOptionQ2].
 */
function p9QuizScenario(array $quizAttributes = []): array
{
    $course = Course::factory()->create(['status' => 'published', 'published_at' => now()]);
    $student = p9User('student');
    Enrollment::create([
        'student_id' => $student->id,
        'course_id' => $course->id,
        'status' => 'active',
        'price_paid' => 0,
        'enrolled_at' => now(),
    ]);

    $quiz = Quiz::create(array_merge([
        'course_id' => $course->id,
        'title' => 'Phase 9 Quiz',
        'pass_mark' => 60,
        'time_limit' => null,
    ], $quizAttributes));

    $correct = [];
    foreach ([1, 2] as $position) {
        $question = QuizQuestion::create([
            'quiz_id' => $quiz->id,
            'question' => "Question {$position}?",
            'type' => 'single_choice',
            'points' => 10,
            'position' => $position,
        ]);
        $correct[] = QuizOption::create([
            'question_id' => $question->id,
            'option_text' => 'Right',
            'is_correct' => true,
            'position' => 1,
        ]);
        QuizOption::create([
            'question_id' => $question->id,
            'option_text' => 'Wrong',
            'is_correct' => false,
            'position' => 2,
        ]);
        $correct[$position - 1]->question_id = $question->id;
    }

    return [$student, $quiz, $correct[0], $correct[1]];
}

function p9StartAttempt(User $student, Quiz $quiz, $startedAt): QuizAttempt
{
    return QuizAttempt::create([
        'quiz_id' => $quiz->id,
        'student_id' => $student->id,
        'status' => 'in_progress',
        'started_at' => $startedAt,
    ]);
}

// --- M5: quiz scoring + time limit ---

test('quiz scoring counts unanswered questions as zero and dedupes repeated answers', function () {
    [$student, $quiz, $correctQ1] = p9QuizScenario();
    $attempt = p9StartAttempt($student, $quiz, now());

    // Answer only question 1 correctly, twice. Previously this scored
    // 100% (only answered questions counted, duplicates inflated it).
    $this->actingAs($student)
        ->post("/student/quizzes/{$quiz->id}/submit", [
            'answers' => [
                ['question_id' => $correctQ1->question_id, 'answer' => $correctQ1->id],
                ['question_id' => $correctQ1->question_id, 'answer' => $correctQ1->id],
            ],
        ])
        ->assertRedirect();

    $attempt->refresh();
    expect((float) $attempt->score)->toBe(50.0)
        ->and($attempt->status)->toBe('failed')
        ->and($attempt->answers()->count())->toBe(1);
});

test('quiz submission after the time limit is recorded but cannot pass', function () {
    [$student, $quiz, $correctQ1, $correctQ2] = p9QuizScenario(['time_limit' => 10]);
    $attempt = p9StartAttempt($student, $quiz, now()->subMinutes(30));

    $this->actingAs($student)
        ->post("/student/quizzes/{$quiz->id}/submit", [
            'answers' => [
                ['question_id' => $correctQ1->question_id, 'answer' => $correctQ1->id],
                ['question_id' => $correctQ2->question_id, 'answer' => $correctQ2->id],
            ],
        ])
        ->assertRedirect()
        ->assertSessionHas('error');

    $attempt->refresh();
    expect((float) $attempt->score)->toBe(100.0)
        ->and($attempt->status)->toBe('failed')
        ->and($attempt->completed_at)->not->toBeNull();

    // The attempt is finalized, so a fresh attempt can be started.
    $this->actingAs($student)->post("/student/quizzes/{$quiz->id}/start")->assertRedirect();
    expect(QuizAttempt::query()->where('status', 'in_progress')->count())->toBe(1);
});

test('quiz submission within the time limit plus grace still passes', function () {
    [$student, $quiz, $correctQ1, $correctQ2] = p9QuizScenario(['time_limit' => 10]);
    // 30 seconds past the limit is inside the 60-second grace window.
    $attempt = p9StartAttempt($student, $quiz, now()->subMinutes(10)->subSeconds(30));

    $this->actingAs($student)
        ->post("/student/quizzes/{$quiz->id}/submit", [
            'answers' => [
                ['question_id' => $correctQ1->question_id, 'answer' => $correctQ1->id],
                ['question_id' => $correctQ2->question_id, 'answer' => $correctQ2->id],
            ],
        ])
        ->assertRedirect()
        ->assertSessionMissing('error');

    expect($attempt->refresh()->status)->toBe('passed');
});

// --- M7 regression: draft courses cannot be ordered ---

test('ordering a draft course is blocked and creates no order', function () {
    $student = p9User('student');
    $draft = Course::factory()->draft()->create(['price' => 50000, 'pricing_type' => 'paid']);

    $this->actingAs($student)
        ->post('/student/orders', ['course_ids' => [$draft->id], 'method' => 'kbzpay'])
        ->assertSessionHasErrors('course_ids');

    $this->assertDatabaseCount('orders', 0);
});

// --- Client ownership at HTTP level (invoice/quotation detail) ---

test('client cannot view or approve another clients invoice and quotation', function () {
    $owner = p9User('client');
    $ownerClient = Client::create([
        'user_id' => $owner->id,
        'company_name' => 'Owner Co',
        'company_email' => $owner->email,
        'status' => 'active',
    ]);
    $invoice = Invoice::create([
        'client_id' => $ownerClient->id,
        'invoice_number' => 'INV-P9-1',
        'total' => 50000,
        'due_date' => now()->addDay()->toDateString(),
        'status' => 'sent',
    ]);
    $quotation = Quotation::create([
        'client_id' => $ownerClient->id,
        'quotation_number' => 'QUO-P9-1',
        'total' => 50000,
        'status' => 'sent',
    ]);

    $other = p9User('client');
    Client::create([
        'user_id' => $other->id,
        'company_name' => 'Other Co',
        'company_email' => $other->email,
        'status' => 'active',
    ]);

    $this->actingAs($other)->get("/client/invoices/{$invoice->id}")->assertStatus(403);
    $this->actingAs($other)->get("/client/quotations/{$quotation->id}")->assertStatus(403);
    $this->actingAs($other)->post("/client/quotations/{$quotation->id}/approve")->assertStatus(403);
    expect($quotation->refresh()->status)->toBe('sent');

    $this->actingAs($owner)->get("/client/invoices/{$invoice->id}")->assertOk();
    $this->actingAs($owner)->get("/client/quotations/{$quotation->id}")->assertOk();
});

// --- M3 regression: suspended account loses API access ---

test('suspended user cannot log in via api and an existing token stops working', function () {
    $student = p9User('student', ['status' => 'suspended']);

    $this->postJson('/api/v1/auth/login', [
        'email' => $student->email,
        'password' => 'password',
    ])->assertStatus(422);

    $this->actingAs($student, 'sanctum')->getJson('/api/v1/me')
        ->assertStatus(403)
        ->assertJsonPath('error.code', 'account_inactive');
});

// --- L2: mass-assignment surface ---

test('user status and email verification are not mass assignable', function () {
    $user = User::create([
        'name' => 'Mass Assign',
        'email' => 'mass-assign@example.com',
        'password' => 'password',
        'status' => 'suspended',
        'email_verified_at' => now(),
    ]);

    expect($user->refresh()->status)->toBe('active')
        ->and($user->email_verified_at)->toBeNull();
});

test('system log only accepts its explicit fillable fields', function () {
    $log = SystemLog::create([
        'id' => 999999,
        'level' => 'info',
        'channel' => 'application',
        'event' => 'p9.test',
        'message' => 'hello',
    ]);

    expect($log->id)->not->toBe(999999)
        ->and($log->event)->toBe('p9.test');
});

// --- L7: setting cache ---

test('setting reads are cached and setValue busts the cache', function () {
    Setting::setValue('p9_key', 'first', 'general');
    expect(Setting::getValue('p9_key'))->toBe('first');

    // A write bypassing the model is not visible until the cache busts.
    DB::table('settings')->where('key', 'p9_key')->update(['value' => 'sneaky']);
    expect(Setting::getValue('p9_key'))->toBe('first');

    Setting::setValue('p9_key', 'second', 'general');
    expect(Setting::getValue('p9_key'))->toBe('second')
        ->and(Setting::valuesForGroup('general')['p9_key'] ?? null)->toBe('second');

    // Missing keys return each caller's own default.
    expect(Setting::getValue('p9_missing', 'fallback'))->toBe('fallback')
        ->and(Setting::getValue('p9_missing'))->toBeNull();
    Setting::setValue('p9_missing', 'now-set', 'general');
    expect(Setting::getValue('p9_missing', 'fallback'))->toBe('now-set');
});

// --- L7: homepage instructor course counts ---

test('home instructor courses_count includes co-taught published courses once', function () {
    $instructor = p9User('instructor', ['name' => 'Aaa Instructor']);

    $own = Course::factory()->create([
        'instructor_id' => $instructor->id,
        'status' => 'published',
        'published_at' => now(),
    ]);
    // Primary instructor also in the co-instructor pivot: count once.
    $own->instructors()->attach($instructor->id);

    $coTaught = Course::factory()->create(['status' => 'published', 'published_at' => now()]);
    $coTaught->instructors()->attach($instructor->id);

    Course::factory()->draft()->create(['instructor_id' => $instructor->id]);

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Public/Home')
            ->where('instructors.0.id', $instructor->id)
            ->where('instructors.0.courses_count', 2));
});

// --- L7: student reviews index mapping ---

test('student reviews index maps existing reviews onto enrolled courses', function () {
    $student = p9User('student');
    $reviewed = Course::factory()->create(['status' => 'published', 'published_at' => now()]);
    $unreviewed = Course::factory()->create(['status' => 'published', 'published_at' => now()]);

    foreach ([$reviewed, $unreviewed] as $course) {
        Enrollment::create([
            'student_id' => $student->id,
            'course_id' => $course->id,
            'status' => 'active',
            'price_paid' => 0,
            'enrolled_at' => now(),
        ]);
    }

    CourseReview::create([
        'student_id' => $student->id,
        'course_id' => $reviewed->id,
        'rating' => 5,
        'comment' => 'Great',
        'is_approved' => true,
    ]);

    $this->actingAs($student)->get('/student/reviews')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Student/Reviews/Index')
            ->has('enrolledCourses', 2)
            ->where('enrolledCourses.0.id', $reviewed->id)
            ->where('enrolledCourses.0.review.rating', 5)
            ->where('enrolledCourses.1.id', $unreviewed->id)
            ->where('enrolledCourses.1.review', null));
});

// --- Certificate verification throttle ---

test('certificate verification endpoint is rate limited', function () {
    for ($i = 0; $i < 30; $i++) {
        $this->get('/verify/NOPE-CODE')->assertOk();
    }

    $this->get('/verify/NOPE-CODE')->assertTooManyRequests();
});

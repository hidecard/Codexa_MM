<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('guest can switch locale and it persists in the session', function () {
    $this->from('/')
        ->post('/locale', ['locale' => 'en'])
        ->assertRedirect('/')
        ->assertSessionHas('locale', 'en')
        ->assertSessionHasNoErrors();

    // SetLocale middleware applies the stored session locale and the
    // shared Inertia props carry it plus the English UI strings.
    $this->withSession(['locale' => 'en'])
        ->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Public/Home')
            ->where('locale', 'en')
            ->where('translations.nav.courses', 'Courses')
            ->where('translations.auth.sign_in', 'Sign in')
            ->where('translations.page.view_courses', 'View courses')
            ->where('translations.common.opens_in_new_tab', '(opens in new tab)'));
});

test('locale switch rejects unsupported locales', function () {
    $this->from('/')
        ->post('/locale', ['locale' => 'fr'])
        ->assertRedirect('/')
        ->assertSessionHasErrors('locale');

    $this->from('/')
        ->post('/locale', [])
        ->assertSessionHasErrors('locale');
});

test('signed-in user locale persists to the user record', function () {
    $user = User::factory()->create(['status' => 'active', 'locale' => null]);

    $this->actingAs($user)
        ->from('/')
        ->post('/locale', ['locale' => 'en'])
        ->assertRedirect('/')
        ->assertSessionHas('locale', 'en');

    expect($user->fresh()->locale)->toBe('en');
});

test('middleware defaults to Burmese and falls back to English for untranslated keys', function () {
    // No session/user preference: Burmese-first UI is preserved, nav
    // strings come from lang/my, and keys without a Burmese string yet
    // (e.g. nav.login, auth.email) fall back to lang/en.
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Public/Home')
            ->where('locale', 'my')
            ->where('translations.nav.courses', 'သင်တန်းများ')
            ->where('translations.nav.login', 'Login')
            ->where('translations.auth.email', 'Email address')
            ->where('translations.page.view_courses', 'သင်တန်းများ ကြည့်ရန်')
            ->where('translations.common.save', 'သိမ်းရန်'));
});

test('middleware uses the signed-in user locale when the session has none', function () {
    $user = User::factory()->create(['status' => 'active', 'locale' => 'en']);

    $this->actingAs($user)
        ->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('locale', 'en')
            ->where('translations.nav.courses', 'Courses'));
});

test('middleware ignores an unsupported stored locale', function () {
    $this->withSession(['locale' => 'fr'])
        ->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('locale', 'my'));
});

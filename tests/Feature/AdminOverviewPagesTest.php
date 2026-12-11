<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

function overviewAdmin(): User
{
    $user = User::factory()->create(['status' => 'active']);
    $user->assignRole('admin');

    return $user;
}

it('serves admin overview pages with real data props', function (string $url, string $component, string $prop) {
    $this->actingAs(overviewAdmin())
        ->get($url)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component($component)
            ->has($prop)
        );
})->with([
    ['/admin/content/pages', 'Admin/Content/Pages/Index', 'counts'],
    ['/admin/content/blog', 'Admin/Content/Blog/Index', 'posts'],
    ['/admin/content/portfolio', 'Admin/Content/Portfolio/Index', 'projects'],
    ['/admin/content/faq', 'Admin/Content/Faq/Index', 'faqs'],
    ['/admin/finance/payments', 'Admin/Finance/Payments/Index', 'payments'],
    ['/admin/finance/transactions', 'Admin/Finance/Transactions/Index', 'transactions'],
    ['/admin/notifications', 'Admin/Notifications/Index', 'notifications'],
]);

it('blocks guests from admin overview pages', function () {
    $this->get('/admin/content/pages')->assertRedirect('/login');
    $this->get('/admin/finance/payments')->assertRedirect('/login');
});

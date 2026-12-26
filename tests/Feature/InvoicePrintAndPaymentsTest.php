<?php

use App\Models\Client;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\PaymentTransaction;
use App\Models\User;
use App\Payments\FakePaymentProvider;
use App\Payments\LogPaymentProvider;
use App\Payments\PaymentProviderManager;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function ipInvoice(string $status = 'sent'): array
{
    $clientUser = User::factory()->create(['status' => 'active', 'email_verified_at' => now()]);
    $clientUser->assignRole('client');
    $client = Client::query()->create(['user_id' => $clientUser->id, 'company_name' => 'Acme Co', 'status' => 'active']);
    $invoice = Invoice::query()->create([
        'client_id' => $client->id,
        'invoice_number' => 'INV-IP-1',
        'subtotal' => 100000,
        'tax_amount' => 0,
        'total' => 100000,
        'paid_amount' => 0,
        'due_date' => now()->addDays(7)->toDateString(),
        'status' => $status,
    ]);
    $invoice->items()->create(['description' => 'Website build', 'quantity' => 1, 'unit_price' => 100000, 'total' => 100000, 'position' => 0]);

    return [$clientUser, $invoice];
}

test('client and admin can open the printable invoice; other clients cannot', function () {
    [$clientUser, $invoice] = ipInvoice();
    $admin = User::factory()->create(['status' => 'active', 'email_verified_at' => now()]);
    $admin->assignRole('admin');
    $admin->assignRole(Role::findOrCreate('super-admin', 'web')); // Solutions gate (2026-12-26)
    $other = User::factory()->create(['status' => 'active', 'email_verified_at' => now()]);
    $other->assignRole('client');

    $this->actingAs($clientUser)->get(route('client.invoices.print', $invoice->id))
        ->assertOk()
        ->assertSee('INV-IP-1')
        ->assertSee('Website build')
        ->assertSee('Balance due');

    $this->actingAs($admin)->get(route('admin.finance.invoices.print', $invoice->id))
        ->assertOk()
        ->assertSee('Acme Co');

    $this->actingAs($other)->get(route('client.invoices.print', $invoice->id))
        ->assertForbidden();
});

test('online payment is refused while the provider flag is off', function () {
    [$clientUser, $invoice] = ipInvoice();
    config(['payments.enabled' => false]);

    $this->actingAs($clientUser)
        ->post(route('client.invoices.pay', $invoice->id), ['amount' => 100000])
        ->assertSessionHasErrors('payment');

    expect(Payment::query()->count())->toBe(0)
        ->and($invoice->fresh()->status)->toBe('sent');
});

test('fake provider payment completes, records transaction and settles the invoice', function () {
    [$clientUser, $invoice] = ipInvoice();
    config(['payments.enabled' => true, 'payments.default' => 'fake']);

    $this->actingAs($clientUser)
        ->post(route('client.invoices.pay', $invoice->id), ['amount' => 60000])
        ->assertRedirect()->assertSessionHas('success');

    $payment = Payment::query()->firstOrFail();
    expect($payment->status)->toBe('completed')
        ->and($payment->method)->toBe('fake')
        ->and($invoice->fresh()->status)->toBe('partial')
        ->and((float) $invoice->fresh()->paid_amount)->toBe(60000.0);

    $transaction = PaymentTransaction::query()->firstOrFail();
    expect($transaction->payment_id)->toBe($payment->id)
        ->and($transaction->provider_reference)->toStartWith('fake_');

    $this->actingAs($clientUser)
        ->post(route('client.invoices.pay', $invoice->id), [])
        ->assertRedirect()->assertSessionHas('success');
    expect($invoice->fresh()->status)->toBe('paid');
});

test('log provider leaves payment pending and does not settle the invoice', function () {
    [$clientUser, $invoice] = ipInvoice();
    config(['payments.enabled' => true, 'payments.default' => 'log']);

    $this->actingAs($clientUser)
        ->post(route('client.invoices.pay', $invoice->id), ['amount' => 100000])
        ->assertRedirect();

    expect(Payment::query()->firstOrFail()->status)->toBe('pending')
        ->and($invoice->fresh()->status)->toBe('sent')
        ->and((float) $invoice->fresh()->paid_amount)->toBe(0.0);
});

test('payment manager resolves drivers and rejects unknown ones', function () {
    $manager = new PaymentProviderManager;
    expect($manager->driver('log'))->toBeInstanceOf(LogPaymentProvider::class)
        ->and($manager->driver('fake'))->toBeInstanceOf(FakePaymentProvider::class)
        ->and($manager->driver('fake')->charge(['amount' => 1, 'currency' => 'MMK', 'invoice_number' => 'X'])->success)->toBeTrue();

    $manager->driver('nope');
})->throws(InvalidArgumentException::class);

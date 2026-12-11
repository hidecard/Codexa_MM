<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Notifications\PaymentRecorded;
use App\Payments\PaymentProviderManager;
use App\Support\ActivityLog;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class InvoiceController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $client = $user->client;

        if (! $client) {
            return Inertia::render('Client/Invoices/Index', [
                'invoices' => collect(),
            ]);
        }

        $invoices = $client->invoices()
            ->with(['items', 'payments'])
            ->filter($request->only(['status', 'search']))
            ->latest()
            ->paginate(20);

        return Inertia::render('Client/Invoices/Index', [
            'invoices' => $invoices,
            'filters' => $request->only(['status', 'search']),
            'statuses' => ['draft', 'sent', 'partial', 'paid', 'overdue', 'cancelled'],
        ]);
    }

    public function print(Request $request, Invoice $invoice): View
    {
        $this->authorize('view', $invoice);
        $invoice->load(['client', 'project:id,title', 'items', 'payments']);

        return view('invoices.print', ['invoice' => $invoice]);
    }

    /**
     * Pay (part of) an invoice through the configured payment provider.
     * Flag-gated: with payments disabled nothing is charged or recorded.
     */
    public function pay(Request $request, Invoice $invoice, PaymentProviderManager $providers): RedirectResponse
    {
        $this->authorize('pay', $invoice);

        if (! $providers->enabled()) {
            return back()->withErrors(['payment' => 'Online payment is not enabled yet. Please contact us to arrange payment.']);
        }

        $balance = max(0, (float) $invoice->total - (float) $invoice->paid_amount);
        if ($balance <= 0) {
            return back()->withErrors(['payment' => 'This invoice has no balance due.']);
        }
        $validated = $request->validate([
            'amount' => ['nullable', 'numeric', 'min:0.01', 'max:'.$balance],
        ]);
        $amount = (float) ($validated['amount'] ?? $balance);

        $provider = $providers->driver();
        $result = $provider->charge([
            'amount' => $amount,
            'currency' => 'MMK',
            'invoice_number' => $invoice->invoice_number,
            'description' => 'Payment for invoice '.$invoice->invoice_number,
        ]);

        $payment = DB::transaction(function () use ($invoice, $amount, $provider, $result) {
            $payment = $invoice->payments()->create([
                'amount' => $amount,
                'method' => $provider->name(),
                'status' => $result->status,
                'paid_at' => $result->success ? now() : null,
            ]);
            $payment->transactions()->create([
                'provider_reference' => $result->reference,
                'payload' => ['provider' => $provider->name(), 'message' => $result->message] + $result->raw,
            ]);

            if ($result->success) {
                $invoice->paid_amount = (float) $invoice->paid_amount + $amount;
                $invoice->status = $invoice->paid_amount >= (float) $invoice->total ? 'paid' : 'partial';
                $invoice->save();
            }

            return $payment;
        });

        ActivityLog::record('payment.'.$result->status, 'Provider payment ('.$provider->name().') of '.number_format($amount).' Ks on invoice '.$invoice->invoice_number.': '.$result->status, $invoice);

        if ($result->success) {
            $request->user()->notify(new PaymentRecorded($payment));

            return back()->with('success', 'Payment completed. Thank you.');
        }

        return back()->with('info', 'Payment is pending confirmation. We will update the invoice once it clears.');
    }

    public function show(Request $request, Invoice $invoice): Response
    {
        $this->authorize('view', $invoice);
        $invoice->load(['items', 'payments', 'project:id,title', 'quotation:id,quotation_number']);

        return Inertia::render('Client/Invoices/Show', [
            'invoice' => $invoice,
            'paymentsEnabled' => app(PaymentProviderManager::class)->enabled(),
        ]);
    }
}

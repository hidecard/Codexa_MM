<?php

namespace App\Payments;

use Illuminate\Support\Str;

/** Deterministic success driver for local/testing only. */
class FakePaymentProvider implements PaymentProvider
{
    public function name(): string
    {
        return 'fake';
    }

    public function charge(array $params): PaymentResult
    {
        return new PaymentResult(true, 'completed', 'fake_'.Str::uuid(), 'Fake charge completed.', $params);
    }

    public function refund(string $providerReference, float $amount): PaymentResult
    {
        return new PaymentResult(true, 'completed', $providerReference, 'Fake refund completed.');
    }
}

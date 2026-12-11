<?php

namespace App\Payments;

use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/** Records the charge intent in the log and leaves it pending. */
class LogPaymentProvider implements PaymentProvider
{
    public function name(): string
    {
        return 'log';
    }

    public function charge(array $params): PaymentResult
    {
        $reference = 'log_'.Str::uuid();
        Log::info('payments.log.charge', ['reference' => $reference] + $params);

        return new PaymentResult(false, 'pending', $reference, 'Logged only; awaiting manual confirmation.', $params);
    }

    public function refund(string $providerReference, float $amount): PaymentResult
    {
        Log::info('payments.log.refund', ['reference' => $providerReference, 'amount' => $amount]);

        return new PaymentResult(false, 'pending', $providerReference, 'Logged only; awaiting manual confirmation.');
    }
}

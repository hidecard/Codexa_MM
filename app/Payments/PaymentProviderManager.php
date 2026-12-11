<?php

namespace App\Payments;

use InvalidArgumentException;

class PaymentProviderManager
{
    public function driver(?string $name = null): PaymentProvider
    {
        $name ??= (string) config('payments.default', 'log');

        return match ($name) {
            'log' => new LogPaymentProvider,
            'fake' => new FakePaymentProvider,
            default => throw new InvalidArgumentException("Unknown payment provider driver [{$name}]."),
        };
    }

    public function enabled(): bool
    {
        return (bool) config('payments.enabled', false);
    }
}

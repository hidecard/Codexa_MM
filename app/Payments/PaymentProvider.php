<?php

namespace App\Payments;

/**
 * Abstraction over an online payment provider. Implementations must
 * never be given real credentials until the owner selects a provider;
 * see config/payments.php (flag-gated, log/fake drivers only).
 */
interface PaymentProvider
{
    public function name(): string;

    /**
     * @param  array{amount: float, currency: string, invoice_number: string, description?: string}  $params
     */
    public function charge(array $params): PaymentResult;

    public function refund(string $providerReference, float $amount): PaymentResult;
}

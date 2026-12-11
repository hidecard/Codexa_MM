<?php

namespace App\Payments;

readonly class PaymentResult
{
    /** @param array<string, mixed> $raw Provider payload stored on the transaction record. */
    public function __construct(
        public bool $success,
        public string $status, // completed|pending|failed
        public string $reference,
        public string $message = '',
        public array $raw = [],
    ) {}
}

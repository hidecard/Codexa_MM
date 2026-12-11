<?php

return [
    /*
    | Online payment collection is OFF by default. No real Myanmar
    | payment provider is integrated yet (owner decision + credentials
    | pending); only the log/fake drivers below exist. Enabling this
    | flag with the fake driver records payments as completed, so only
    | enable it in local/testing until a real provider is wired in.
    */
    'enabled' => env('PAYMENTS_PROVIDER_ENABLED', false),

    'default' => env('PAYMENT_PROVIDER', 'log'),

    'drivers' => [
        'log' => ['driver' => 'log'],
        'fake' => ['driver' => 'fake'],
    ],
];

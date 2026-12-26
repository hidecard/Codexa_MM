<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Solutions tax rate
    |--------------------------------------------------------------------------
    |
    | Fraction applied to the subtotal when invoice/quotation line items are
    | recalculated (e.g. 0.05 = 5%). The default preserves the previous
    | hardcoded behaviour; set SOLUTIONS_TAX_RATE in .env once the correct
    | accounting rate is confirmed. A manually entered tax_amount on an
    | invoice/quotation always overrides this rate.
    |
    */
    'tax_rate' => (float) env('SOLUTIONS_TAX_RATE', 0.18),
];

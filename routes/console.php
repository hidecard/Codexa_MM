<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Dispatch email campaigns whose scheduled time has arrived.
Schedule::command('campaigns:send-scheduled')->everyMinute();

// Failed-job hygiene: keep one week of failures for inspection, then
// prune so the table cannot grow unbounded (monitor via queue:failed).
Schedule::command('queue:prune-failed --hours=168')->weekly();
Schedule::command('queue:prune-batches --hours=168')->weekly();

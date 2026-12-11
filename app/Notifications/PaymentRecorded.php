<?php

namespace App\Notifications;

use App\Models\Payment;
use App\Models\NotificationPreference;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Queued email: sent to the client when a payment is recorded against their invoice. Safe with log/array mailers (no-op delivery). */
class PaymentRecorded extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Payment $payment) {}

    public function via(object $notifiable): array
    {
        return NotificationPreference::emailEnabledFor($notifiable) ? ['mail'] : [];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $invoice = $this->payment->invoice;

        return (new MailMessage)
            ->subject('Payment received'.($invoice ? ' for invoice '.$invoice->invoice_number : ''))
            ->greeting('Hello '.$notifiable->name.',')
            ->line('We recorded a payment of '.number_format((float) $this->payment->amount).' Ks ('.$this->payment->method.').')
            ->line($invoice ? 'Invoice status: '.$invoice->status.'. Balance due: '.number_format(max(0, (float) $invoice->total - (float) $invoice->paid_amount)).' Ks.' : 'Thank you.')
            ->action('View invoice', url('/client/invoices/'.($invoice?->id ?? '')));
    }
}

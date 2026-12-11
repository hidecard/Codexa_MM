<?php

namespace App\Notifications;

use App\Models\Invoice;
use App\Models\NotificationPreference;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Queued email: sent to the client when an invoice leaves draft (issued/sent). Safe with log/array mailers (no-op delivery). */
class InvoiceIssued extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Invoice $invoice) {}

    public function via(object $notifiable): array
    {
        return NotificationPreference::emailEnabledFor($notifiable) ? ['mail'] : [];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Invoice '.$this->invoice->invoice_number.' from Codexa MM')
            ->greeting('Hello '.$notifiable->name.',')
            ->line('A new invoice is ready. Total: '.number_format((float) $this->invoice->total).' Ks.')
            ->line($this->invoice->due_date ? 'Due date: '.$this->invoice->due_date->toDateString() : 'Please see the invoice for payment details.')
            ->action('View invoice', url('/client/invoices/'.$this->invoice->id));
    }
}

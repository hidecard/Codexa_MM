<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\CoursePayment;
use App\Models\LiveSession;
use App\Support\AcademyAnalytics;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    /**
     * The student's own payment history. Academy money flows through
     * CoursePayment ONLY — the invoice/project-based Payment model is
     * never queried here.
     */
    public function index(Request $request): Response
    {
        $base = CoursePayment::query()->where('student_id', $request->user()->id);
        $paidStatuses = ['approved', 'paid', 'completed', 'success'];

        // Aggregates over the whole history (the page list is paginated,
        // so these can no longer be computed client-side from the rows).
        $summary = [
            'total' => (clone $base)->count(),
            'paidCount' => (clone $base)->whereIn('status', $paidStatuses)->count(),
            'paidTotal' => (float) (clone $base)->whereIn('status', $paidStatuses)->sum('amount'),
        ];

        $payments = (clone $base)
            ->with(['course:id,title,slug', 'order:id'])
            ->latest()
            ->paginate(50)
            ->withQueryString()
            ->through(fn (CoursePayment $payment) => [
                'id' => $payment->id,
                'order_id' => $payment->displayCode(),
                'title' => $payment->course?->title ?? ($payment->order_id ? 'Order #'.$payment->order_id : 'သင်တန်း'),
                'course_slug' => $payment->course?->slug,
                'amount' => (float) $payment->amount,
                'method' => AcademyAnalytics::methodLabel($payment->method),
                'status' => $payment->status,
                'paid_at' => optional($payment->reviewed_at ?? $payment->created_at)?->toDateString(),
                'date' => $this->myanmarDate($payment->created_at),
            ]);

        return Inertia::render('Student/Payments/Index', [
            'payments' => $payments,
            'summary' => $summary,
        ]);
    }

    private function myanmarDate($date): string
    {
        if (! $date) {
            return '—';
        }

        return LiveSession::myanmarMonth((int) $date->format('n')).' '.$date->format('d');
    }
}

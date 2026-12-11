<?php

namespace App\Http\Controllers\Admin\Academy;

use App\Http\Controllers\Controller;
use App\Models\Refund;
use App\Support\ActivityLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RefundController extends Controller
{
    public function index(Request $request): Response
    {
        $tab = in_array($request->query('tab'), ['pending', 'approved', 'rejected'], true) ? $request->query('tab') : 'all';

        // Course-linked refunds show the student/course; invoice-linked
        // refunds (Solutions) still show the payment reference.
        $refunds = Refund::query()
            ->with(['payment:id,amount,method,invoice_id', 'coursePayment.student:id,name', 'coursePayment.course:id,title'])
            ->when($tab === 'approved', fn ($query) => $query->whereIn('status', ['approved', 'processed']))
            ->when($tab !== 'all' && $tab !== 'approved', fn ($query) => $query->where('status', $tab))
            ->latest()
            ->paginate(50)
            ->withQueryString()
            ->through(function (Refund $r) {
                $cp = $r->coursePayment;

                return [
                    'id' => $r->id,
                    'student' => $cp?->student?->name ?? 'Payment #'.$r->payment_id,
                    'course' => $cp
                        ? ($cp->course?->title ?? 'Pro Plan — လစဉ်')
                        : ($r->payment ? ($r->payment->method.' · Invoice #'.$r->payment->invoice_id) : '—'),
                    'amount' => (float) $r->amount,
                    'reason' => $r->reason,
                    'date' => optional($r->created_at)?->toDateString() ?? '',
                    'status' => $r->status,
                ];
            });

        return Inertia::render('Admin/Academy/Refunds/Index', [
            'refunds' => $refunds,
            'filters' => ['tab' => $tab],
            'stats' => [
                'pending' => Refund::query()->where('status', 'pending')->count(),
                'pendingTotal' => (float) Refund::query()->where('status', 'pending')->sum('amount'),
                'approved' => Refund::query()->whereIn('status', ['approved', 'processed'])->count(),
                'rejected' => Refund::query()->where('status', 'rejected')->count(),
            ],
        ]);
    }

    public function approve(Refund $refund): RedirectResponse
    {
        if ($refund->status !== 'pending') {
            return back()->with('error', 'စောင့်ဆိုင်းဆဲ တောင်းခံမှုကိုသာ အတည်ပြုနိုင်ပါတယ်။');
        }

        $refund->update(['status' => 'approved']);

        // A course-linked refund also marks the original payment refunded
        // (and revokes the enrollment); invoice-linked refunds only change
        // the refund status.
        $refund->coursePayment?->markRefunded();

        ActivityLog::record('refund.approved', 'Approved refund request #'.$refund->id.' ('.number_format((float) $refund->amount).' Ks)', $refund);

        return back()->with('success', 'Refund တောင်းခံမှုကို အတည်ပြုပြီးပါပြီ။');
    }

    public function reject(Refund $refund): RedirectResponse
    {
        if ($refund->status !== 'pending') {
            return back()->with('error', 'စောင့်ဆိုင်းဆဲ တောင်းခံမှုကိုသာ ပယ်ချနိုင်ပါတယ်။');
        }

        $refund->update(['status' => 'rejected']);

        ActivityLog::record('refund.rejected', 'Rejected refund request #'.$refund->id, $refund, level: 'warning');

        return back()->with('success', 'Refund တောင်းခံမှုကို ပယ်ချပြီးပါပြီ။');
    }

    public function process(Refund $refund): RedirectResponse
    {
        if ($refund->status !== 'approved') {
            return back()->with('error', 'အတည်ပြုပြီး တောင်းခံမှုကိုသာ ငွေပြန်အမ်းပြီး မှတ်နိုင်ပါတယ်။');
        }

        $refund->update(['status' => 'processed']);

        ActivityLog::record('refund.processed', 'Processed refund #'.$refund->id.' ('.number_format((float) $refund->amount).' Ks)', $refund);

        return back()->with('success', 'Refund ငွေပြန်အမ်းပြီးအဖြစ် မှတ်သားပြီးပါပြီ။');
    }
}

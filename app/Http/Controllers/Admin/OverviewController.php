<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use App\Models\Faq;
use App\Models\Payment;
use App\Models\PaymentTransaction;
use App\Models\PortfolioProject;
use App\Models\StudentNotification;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Read-only overview pages for admin areas that previously rendered
 * Inertia components with no data (and no page component at all).
 * Editing stays in the dedicated controllers (CMS, Academy, Solutions).
 */
class OverviewController extends Controller
{
    public function pages(): Response
    {
        return Inertia::render('Admin/Content/Pages/Index', [
            'counts' => [
                'blog' => BlogPost::query()->count(),
                'blog_published' => BlogPost::query()->published()->count(),
                'portfolio' => PortfolioProject::query()->count(),
                'portfolio_published' => PortfolioProject::query()->published()->count(),
                'faq' => Faq::query()->count(),
                'faq_published' => Faq::query()->where('is_published', true)->count(),
            ],
        ]);
    }

    public function blog(): Response
    {
        return Inertia::render('Admin/Content/Blog/Index', [
            'posts' => BlogPost::query()
                ->with(['category:id,name', 'author:id,name'])
                ->latest()
                ->paginate(20)
                ->through(fn (BlogPost $post) => [
                    'id' => $post->id,
                    'title' => $post->title,
                    'slug' => $post->slug,
                    'status' => $post->status,
                    'category' => $post->category?->name,
                    'author' => $post->author?->name,
                    'published_at' => $post->published_at?->toDateTimeString(),
                    'created_at' => $post->created_at?->toDateTimeString(),
                ]),
        ]);
    }

    public function portfolio(): Response
    {
        return Inertia::render('Admin/Content/Portfolio/Index', [
            'projects' => PortfolioProject::query()
                ->orderBy('position')
                ->latest()
                ->paginate(20)
                ->through(fn (PortfolioProject $project) => [
                    'id' => $project->id,
                    'title' => $project->title,
                    'slug' => $project->slug,
                    'client_name' => $project->client_name,
                    'status' => $project->status,
                    'published_at' => $project->published_at?->toDateTimeString(),
                ]),
        ]);
    }

    public function faq(): Response
    {
        return Inertia::render('Admin/Content/Faq/Index', [
            'faqs' => Faq::query()
                ->orderBy('sort_order')
                ->paginate(50)
                ->through(fn (Faq $faq) => [
                    'id' => $faq->id,
                    'question' => $faq->question,
                    'category' => $faq->category,
                    'sort_order' => $faq->sort_order,
                    'is_published' => (bool) $faq->is_published,
                ]),
        ]);
    }

    public function payments(): Response
    {
        return Inertia::render('Admin/Finance/Payments/Index', [
            'payments' => Payment::query()
                ->with('invoice:id,invoice_number,client_id')
                ->latest()
                ->paginate(20)
                ->through(fn (Payment $payment) => [
                    'id' => $payment->id,
                    'invoice_number' => $payment->invoice?->invoice_number,
                    'amount' => (float) $payment->amount,
                    'method' => $payment->method,
                    'status' => $payment->status,
                    'paid_at' => $payment->paid_at?->toDateTimeString(),
                    'created_at' => $payment->created_at?->toDateTimeString(),
                ]),
            'total_paid' => (float) Payment::query()->where('status', 'completed')->sum('amount'),
        ]);
    }

    public function transactions(): Response
    {
        return Inertia::render('Admin/Finance/Transactions/Index', [
            'transactions' => PaymentTransaction::query()
                ->with('payment:id,invoice_id,amount,method,status')
                ->latest()
                ->paginate(20)
                ->through(fn (PaymentTransaction $transaction) => [
                    'id' => $transaction->id,
                    'provider_reference' => $transaction->provider_reference,
                    'payment_id' => $transaction->payment_id,
                    'amount' => $transaction->payment ? (float) $transaction->payment->amount : null,
                    'method' => $transaction->payment?->method,
                    'status' => $transaction->payment?->status,
                    'created_at' => $transaction->created_at?->toDateTimeString(),
                ]),
        ]);
    }

    public function notifications(): Response
    {
        return Inertia::render('Admin/Notifications/Index', [
            'notifications' => StudentNotification::query()
                ->with('user:id,name,email')
                ->latest()
                ->paginate(20)
                ->through(fn (StudentNotification $notification) => [
                    'id' => $notification->id,
                    'type' => $notification->type,
                    'title' => $notification->title,
                    'message' => $notification->message,
                    'is_read' => (bool) $notification->is_read,
                    'user' => $notification->user?->name,
                    'created_at' => $notification->created_at?->toDateTimeString(),
                ]),
            'unread_count' => StudentNotification::query()->where('is_read', false)->count(),
        ]);
    }
}

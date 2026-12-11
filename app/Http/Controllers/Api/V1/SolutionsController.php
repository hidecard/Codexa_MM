<?php

namespace App\Http\Controllers\Api\V1;

use App\Models\Invoice;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Client solutions + billing reads. Scoping mirrors the web portals:
 * clients see only their own records, project members their projects,
 * and only admin/finance staff see all invoices. The invoices.view
 * permission alone is NOT enough: students hold it for their own course
 * payments and must never enumerate Solutions billing.
 */
class SolutionsController extends ApiController
{
    public function projects(Request $request): JsonResponse
    {
        $user = $request->user();
        $projects = Project::query()
            ->with('client:id,company_name')
            ->when(! $user->can('projects.view'), function ($query) use ($user) {
                $query->where(function ($scoped) use ($user) {
                    $scoped->whereHas('client', fn ($q) => $q->where('user_id', $user->id))
                        ->orWhereHas('members', fn ($q) => $q->where('user_id', $user->id));
                });
            })
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->latest()
            ->paginate($this->perPage($request->input('per_page')));

        return $this->paginated($projects, fn (Project $project) => $this->projectPayload($project));
    }

    public function project(Request $request, Project $project): JsonResponse
    {
        $this->authorize('view', $project);
        $project->load(['client:id,company_name', 'milestones.assignee:id,name', 'milestones.tasks:id,milestone_id,title,status,priority,due_date,assigned_to']);

        return $this->success($this->projectPayload($project, detailed: true));
    }

    public function invoices(Request $request): JsonResponse
    {
        $user = $request->user();
        $invoices = Invoice::query()
            ->when($user->hasRole('client'), fn ($q) => $q->whereHas('client', fn ($c) => $c->where('user_id', $user->id)))
            ->when(! $user->hasRole('client') && ! $user->hasAnyRole(['admin', 'finance']), fn ($q) => $q->whereRaw('1 = 0'))
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->latest()
            ->paginate($this->perPage($request->input('per_page')));

        return $this->paginated($invoices, fn (Invoice $invoice) => $this->invoicePayload($invoice));
    }

    public function invoice(Request $request, Invoice $invoice): JsonResponse
    {
        $user = $request->user();
        // InvoicePolicy::view is permissive for staff; enforce client
        // ownership and the invoices.view permission explicitly here.
        $allowed = $user->hasRole('client')
            ? $invoice->client?->user_id === $user->id
            : $user->hasAnyRole(['admin', 'finance']);
        abort_unless($allowed, 403);

        $invoice->load(['items', 'payments']);

        return $this->success($this->invoicePayload($invoice, detailed: true));
    }

    /** @return array<string, mixed> */
    private function projectPayload(Project $project, bool $detailed = false): array
    {
        $payload = [
            'id' => $project->id,
            'title' => $project->title,
            'description' => $project->description,
            'status' => $project->status,
            'start_date' => optional($project->start_date)?->toDateString(),
            'due_date' => optional($project->due_date)?->toDateString(),
            'client' => $project->client ? ['id' => $project->client->id, 'company_name' => $project->client->company_name] : null,
        ];

        if ($detailed) {
            $payload['milestones'] = $project->milestones->map(fn ($milestone) => [
                'id' => $milestone->id,
                'title' => $milestone->title,
                'status' => $milestone->status,
                'completion_percentage' => $milestone->completion_percentage,
                'due_date' => optional($milestone->due_date)?->toDateString(),
                'assignee' => $milestone->assignee ? ['id' => $milestone->assignee->id, 'name' => $milestone->assignee->name] : null,
                'tasks' => $milestone->tasks->map(fn ($task) => [
                    'id' => $task->id,
                    'title' => $task->title,
                    'status' => $task->status,
                    'priority' => $task->priority,
                    'due_date' => optional($task->due_date)?->toDateString(),
                ])->values(),
            ])->values();
        }

        return $payload;
    }

    /** @return array<string, mixed> */
    private function invoicePayload(Invoice $invoice, bool $detailed = false): array
    {
        $payload = [
            'id' => $invoice->id,
            'invoice_number' => $invoice->invoice_number,
            'status' => $invoice->status,
            'subtotal' => (float) $invoice->subtotal,
            'tax_amount' => (float) $invoice->tax_amount,
            'total' => (float) $invoice->total,
            'paid_amount' => (float) $invoice->paid_amount,
            'balance_due' => max(0, (float) $invoice->total - (float) $invoice->paid_amount),
            'due_date' => optional($invoice->due_date)?->toDateString(),
        ];

        if ($detailed) {
            $payload['items'] = $invoice->items->map(fn ($item) => [
                'id' => $item->id,
                'description' => $item->description,
                'quantity' => $item->quantity,
                'unit_price' => (float) $item->unit_price,
                'total' => (float) $item->total,
            ])->values();
            $payload['payments'] = $invoice->payments->map(fn ($payment) => [
                'id' => $payment->id,
                'amount' => (float) $payment->amount,
                'method' => $payment->method,
                'status' => $payment->status,
                'paid_at' => optional($payment->paid_at)?->toIso8601String(),
            ])->values();
        }

        return $payload;
    }
}

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Invoice {{ $invoice->invoice_number }} — Codexa MM</title>
    <style>
        body { font-family: -apple-system, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; background: #f1f5f9; }
        .sheet { max-width: 820px; margin: 32px auto; background: #fff; padding: 48px; box-shadow: 0 1px 4px rgba(15,23,42,.12); }
        header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #2563eb; padding-bottom: 20px; }
        .brand { font-size: 28px; font-weight: 800; } .brand span { color: #2563eb; }
        .tagline { font-size: 11px; letter-spacing: .18em; color: #64748b; text-transform: uppercase; }
        h1 { font-size: 20px; margin: 0; text-align: right; }
        .meta { text-align: right; color: #475569; font-size: 13px; margin-top: 6px; }
        .parties { display: flex; justify-content: space-between; gap: 24px; margin: 28px 0; font-size: 14px; }
        .parties h2 { font-size: 12px; text-transform: uppercase; letter-spacing: .12em; color: #64748b; margin: 0 0 8px; }
        table { width: 100%; border-collapse: collapse; font-size: 14px; }
        th { text-align: left; border-bottom: 2px solid #e2e8f0; padding: 10px 8px; color: #64748b; }
        td { border-bottom: 1px solid #e2e8f0; padding: 10px 8px; }
        .num { text-align: right; }
        .totals { margin-left: auto; width: 300px; margin-top: 20px; font-size: 14px; }
        .totals div { display: flex; justify-content: space-between; padding: 6px 0; }
        .totals .grand { border-top: 2px solid #0f172a; font-weight: 800; font-size: 16px; }
        .status { display: inline-block; padding: 2px 10px; border-radius: 999px; background: #eff6ff; color: #1d4ed8; font-weight: 700; font-size: 12px; text-transform: uppercase; }
        .notes { margin-top: 28px; font-size: 13px; color: #475569; white-space: pre-line; }
        footer { margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 16px; font-size: 12px; color: #94a3b8; }
        .print-btn { display: block; margin: 0 auto 24px; padding: 10px 22px; border: 0; border-radius: 8px; background: #2563eb; color: #fff; font-weight: 700; cursor: pointer; }
        @media print {
            body { background: #fff; } .sheet { box-shadow: none; margin: 0; max-width: none; padding: 24px; }
            .print-btn { display: none; }
            @page { margin: 14mm; }
        }
    </style>
</head>
<body>
    <div class="sheet">
        <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
        <header>
            <div>
                <div class="brand">Codexa <span>MM</span></div>
                <div class="tagline">Learn. Build. Innovate.</div>
            </div>
            <div>
                <h1>Invoice {{ $invoice->invoice_number }}</h1>
                <div class="meta">
                    <span class="status">{{ str_replace('_', ' ', $invoice->status) }}</span><br>
                    Issued: {{ optional($invoice->created_at)->toDateString() }}<br>
                    Due: {{ optional($invoice->due_date)->toDateString() ?? '—' }}
                </div>
            </div>
        </header>

        <div class="parties">
            <div>
                <h2>Billed to</h2>
                <strong>{{ $invoice->client?->company_name ?? '—' }}</strong><br>
                @if ($invoice->client?->company_address){{ $invoice->client->company_address }}<br>@endif
                @if ($invoice->client?->company_email){{ $invoice->client->company_email }}<br>@endif
                @if ($invoice->client?->company_phone){{ $invoice->client->company_phone }}@endif
            </div>
            @if ($invoice->project)
                <div>
                    <h2>Project</h2>
                    {{ $invoice->project->title }}
                </div>
            @endif
        </div>

        <table>
            <thead>
                <tr><th>Description</th><th class="num">Qty</th><th class="num">Unit price</th><th class="num">Total</th></tr>
            </thead>
            <tbody>
                @forelse ($invoice->items as $item)
                    <tr>
                        <td>{{ $item->description }}</td>
                        <td class="num">{{ $item->quantity }}</td>
                        <td class="num">{{ number_format((float) $item->unit_price) }} Ks</td>
                        <td class="num">{{ number_format((float) $item->total) }} Ks</td>
                    </tr>
                @empty
                    <tr><td colspan="4">No line items.</td></tr>
                @endforelse
            </tbody>
        </table>

        <div class="totals">
            <div><span>Subtotal</span><span>{{ number_format((float) $invoice->subtotal) }} Ks</span></div>
            <div><span>Tax</span><span>{{ number_format((float) $invoice->tax_amount) }} Ks</span></div>
            <div class="grand"><span>Total</span><span>{{ number_format((float) $invoice->total) }} Ks</span></div>
            <div><span>Paid</span><span>{{ number_format((float) $invoice->paid_amount) }} Ks</span></div>
            <div class="grand"><span>Balance due</span><span>{{ number_format(max(0, (float) $invoice->total - (float) $invoice->paid_amount)) }} Ks</span></div>
        </div>

        @if ($invoice->notes)
            <div class="notes"><strong>Notes</strong><br>{{ $invoice->notes }}</div>
        @endif

        <footer>Codexa MM — thank you for your business. This is a computer-generated invoice.</footer>
    </div>
</body>
</html>

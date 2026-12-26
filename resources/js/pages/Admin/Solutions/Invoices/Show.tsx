import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import {
    BackLink,
    DeleteButton,
    DetailList,
    Field,
    FormActions,
    LineItemsEditor,
    LineItemsTable,
    PageShell,
    RowLink,
    SectionCard,
    Select,
    StatusPill,
    TotalsSummary,
    btnAccentCls,
    btnGhostCls,
    dateInputValue,
    formatDate,
    inputCls,
    itemsSubtotal,
    money,
    mutedCls,
    num,
    statusLabel,
    tdCls,
    withItemTotals,
    type LineItem,
    type UserRef,
} from '../_shared';

type Invoice = {
    id: number;
    client_id: number;
    project_id: number | null;
    quotation_id: number | null;
    invoice_number: string;
    subtotal: string | number;
    tax_amount: string | number;
    total: string | number;
    paid_amount: string | number;
    due_date: string | null;
    status: string;
    notes: string | null;
    created_at: string | null;
    client?: { id: number; company_name: string; user?: UserRef | null } | null;
    project?: { id: number; title: string } | null;
    quotation?: { id: number; quotation_number: string } | null;
    items?: LineItem[];
    payments?: {
        id: number;
        amount: string | number;
        method: string;
        status: string;
        paid_at: string | null;
    }[];
};

type Props = { invoice: Invoice; statuses: string[]; taxRate?: number };

export default function Show({ invoice, statuses, taxRate = 0 }: Props) {
    const [editingItems, setEditingItems] = useState(false);
    const balance = num(invoice.total) - num(invoice.paid_amount);

    const itemsForm = useForm<{ items: LineItem[] }>({
        items: (invoice.items ?? []).map((i) => ({
            ...i,
            quantity: num(i.quantity),
            unit_price: num(i.unit_price),
            total: num(i.total),
        })),
    });
    const payment = useForm({
        amount: balance > 0 ? balance : '',
        method: '',
        paid_at: '',
    });
    const edit = useForm({
        client_id: invoice.client_id,
        project_id: invoice.project_id ? String(invoice.project_id) : '',
        quotation_id: invoice.quotation_id ? String(invoice.quotation_id) : '',
        invoice_number: invoice.invoice_number,
        subtotal: num(invoice.subtotal),
        tax_amount: num(invoice.tax_amount),
        total: num(invoice.total),
        due_date: dateInputValue(invoice.due_date),
        status: invoice.status,
        notes: invoice.notes ?? '',
    });

    const saveItems = () => {
        itemsForm.transform((data) => ({ items: withItemTotals(data.items) }));
        itemsForm.post(`/admin/finance/invoices/${invoice.id}/items`, {
            preserveScroll: true,
            onSuccess: () => setEditingItems(false),
        });
    };

    return (
        <PageShell
            title={`Invoice ${invoice.invoice_number}`}
            eyebrow="FINANCE"
            description={invoice.client?.company_name}
            actions={
                <>
                    <BackLink href="/admin/finance/invoices" label="Invoices" />
                    <a
                        href={`/admin/finance/invoices/${invoice.id}/print`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-bold text-blue-700 hover:text-blue-900"
                    >
                        Print / PDF
                    </a>
                    <DeleteButton href={`/admin/finance/invoices/${invoice.id}`} confirmText={`Delete invoice ${invoice.invoice_number}?`} />
                </>
            }
        >
            <SectionCard title="Invoice details">
                <DetailList
                    items={[
                        ['Status', <StatusPill key="s" status={invoice.status} />],
                        [
                            'Client',
                            invoice.client ? (
                                <RowLink key="c" href={`/admin/solutions/clients/${invoice.client.id}`}>
                                    {invoice.client.company_name}
                                </RowLink>
                            ) : (
                                '—'
                            ),
                        ],
                        [
                            'Project',
                            invoice.project ? (
                                <RowLink key="p" href={`/admin/solutions/projects/${invoice.project.id}`}>
                                    {invoice.project.title}
                                </RowLink>
                            ) : (
                                '—'
                            ),
                        ],
                        [
                            'Quotation',
                            invoice.quotation ? (
                                <RowLink key="q" href={`/admin/finance/quotations/${invoice.quotation.id}`}>
                                    {invoice.quotation.quotation_number}
                                </RowLink>
                            ) : (
                                '—'
                            ),
                        ],
                        ['Due date', formatDate(invoice.due_date)],
                        ['Issued', formatDate(invoice.created_at)],
                        ['Paid so far', money(invoice.paid_amount)],
                        ['Balance due', money(balance)],
                        ['Notes', invoice.notes ?? '—'],
                    ]}
                />
            </SectionCard>

            <SectionCard
                title="Line items"
                actions={
                    !editingItems && (
                        <button type="button" className={btnGhostCls} onClick={() => setEditingItems(true)}>
                            Edit items
                        </button>
                    )
                }
            >
                {editingItems ? (
                    <div>
                        <LineItemsEditor
                            items={itemsForm.data.items}
                            onChange={(items) => itemsForm.setData('items', items)}
                            errors={itemsForm.errors as Record<string, string | undefined>}
                        />
                        <p className={`mt-3 text-xs ${mutedCls}`}>
                            Saving items recalculates the subtotal and applies the configured tax rate ({Math.round(taxRate * 10000) / 100}%) on the server,
                            unless a manual tax amount is set.
                        </p>
                        <div className="mt-4">
                            <TotalsSummary
                                subtotal={itemsSubtotal(itemsForm.data.items)}
                                tax={itemsSubtotal(itemsForm.data.items) * taxRate}
                                total={itemsSubtotal(itemsForm.data.items) * (1 + taxRate)}
                            />
                        </div>
                        <div className="mt-4 flex gap-2.5">
                            <button type="button" className={btnAccentCls} disabled={itemsForm.processing} onClick={saveItems}>
                                {itemsForm.processing ? 'Saving…' : 'Save items'}
                            </button>
                            <button type="button" className={btnGhostCls} onClick={() => setEditingItems(false)}>
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        <LineItemsTable items={invoice.items ?? []} />
                        <div className="mt-4">
                            <TotalsSummary subtotal={num(invoice.subtotal)} tax={num(invoice.tax_amount)} total={num(invoice.total)} />
                        </div>
                    </>
                )}
            </SectionCard>

            <SectionCard title="Payments">
                {(invoice.payments ?? []).length === 0 ? (
                    <p className={`text-sm ${mutedCls}`}>No payments recorded yet.</p>
                ) : (
                    <table className="w-full border-collapse">
                        <tbody className="divide-y divide-slate-100 dark:divide-[#1e2c52]/60">
                            {(invoice.payments ?? []).map((p) => (
                                <tr key={p.id}>
                                    <td className={`${tdCls} font-bold`}>{money(p.amount)}</td>
                                    <td className={`${tdCls} ${mutedCls}`}>{p.method}</td>
                                    <td className={tdCls}>
                                        <StatusPill status={p.status} />
                                    </td>
                                    <td className={`${tdCls} text-right ${mutedCls}`}>{formatDate(p.paid_at)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}

                <form
                    className="mt-6 grid gap-4 border-t border-slate-200 pt-5 dark:border-[#1e2c52] sm:grid-cols-3"
                    onSubmit={(e) => {
                        e.preventDefault();
                        payment.transform((data) => ({
                            ...data,
                            amount: num(data.amount),
                            paid_at: data.paid_at || null,
                        }));
                        payment.post(`/admin/finance/invoices/${invoice.id}/payments`, {
                            preserveScroll: true,
                            onSuccess: () => payment.reset('method', 'paid_at'),
                        });
                    }}
                >
                    <Field label="Amount (ကျပ်)" error={payment.errors.amount}>
                        <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={payment.data.amount}
                            onChange={(e) => payment.setData('amount', e.target.value)}
                            className={inputCls}
                        />
                    </Field>
                    <Field label="Method" error={payment.errors.method} hint="e.g. bank transfer, KBZPay, cash">
                        <input value={payment.data.method} onChange={(e) => payment.setData('method', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Paid at" error={payment.errors.paid_at}>
                        <input type="date" value={payment.data.paid_at} onChange={(e) => payment.setData('paid_at', e.target.value)} className={inputCls} />
                    </Field>
                    <div className="sm:col-span-3">
                        <button type="submit" className={btnAccentCls} disabled={payment.processing}>
                            {payment.processing ? 'Recording…' : 'Record payment'}
                        </button>
                    </div>
                </form>
            </SectionCard>

            <SectionCard title="Update invoice">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        edit.transform((data) => ({
                            ...data,
                            project_id: data.project_id || null,
                            quotation_id: data.quotation_id || null,
                            subtotal: num(data.subtotal),
                            tax_amount: num(data.tax_amount),
                            total: num(data.total),
                        }));
                        edit.put(`/admin/finance/invoices/${invoice.id}`, {
                            preserveScroll: true,
                        });
                    }}
                    className="grid gap-4 sm:grid-cols-2"
                >
                    <Field label="Invoice number" error={edit.errors.invoice_number}>
                        <input value={edit.data.invoice_number} onChange={(e) => edit.setData('invoice_number', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Status" error={edit.errors.status}>
                        <Select
                            value={edit.data.status}
                            onChange={(v) => edit.setData('status', v)}
                            options={statuses.map((s) => ({
                                value: s,
                                label: statusLabel(s),
                            }))}
                        />
                    </Field>
                    <Field label="Due date" error={edit.errors.due_date}>
                        <input type="date" value={edit.data.due_date} onChange={(e) => edit.setData('due_date', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Subtotal (ကျပ်)" error={edit.errors.subtotal}>
                        <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={edit.data.subtotal}
                            onChange={(e) => edit.setData('subtotal', Number(e.target.value))}
                            className={inputCls}
                        />
                    </Field>
                    <Field label="Tax amount (ကျပ်)" error={edit.errors.tax_amount}>
                        <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={edit.data.tax_amount}
                            onChange={(e) => edit.setData('tax_amount', Number(e.target.value))}
                            className={inputCls}
                        />
                    </Field>
                    <Field label="Total (ကျပ်)" error={edit.errors.total}>
                        <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={edit.data.total}
                            onChange={(e) => edit.setData('total', Number(e.target.value))}
                            className={inputCls}
                        />
                    </Field>
                    <Field label="Notes" error={edit.errors.notes} className="sm:col-span-2">
                        <textarea
                            rows={3}
                            value={edit.data.notes}
                            onChange={(e) => edit.setData('notes', e.target.value)}
                            className={`${inputCls} h-auto py-2.5`}
                        />
                    </Field>
                    <div className="sm:col-span-2">
                        <FormActions processing={edit.processing} submitLabel="Save changes" cancelHref="/admin/finance/invoices" />
                    </div>
                </form>
            </SectionCard>
        </PageShell>
    );
}

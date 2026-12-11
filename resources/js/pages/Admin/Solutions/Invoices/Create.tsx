import { useForm } from '@inertiajs/react';
import { useTranslation } from '@/lib/i18n';
import {
    BackLink,
    Field,
    FormActions,
    FormCard,
    LineItemsEditor,
    PageShell,
    Select,
    TotalsSummary,
    inputCls,
    itemsSubtotal,
    money,
    num,
    statusLabel,
    withItemTotals,
    type ClientRef,
    type LineItem,
    type ProjectRef,
} from '../_shared';

const STATUSES = ['draft', 'sent', 'partial', 'paid', 'overdue', 'cancelled'];

type QuotationRef = { id: number; quotation_number: string; client_id: number; total: string | number };

type Props = { clients: ClientRef[]; projects: ProjectRef[]; quotations: QuotationRef[] };

export default function Create({ clients, projects, quotations }: Props) {
    const { t: tp } = useTranslation();
    const form = useForm({
        client_id: '',
        project_id: '',
        quotation_id: '',
        invoice_number: '',
        subtotal: 0,
        tax_amount: 0,
        total: 0,
        due_date: '',
        status: 'draft',
        notes: '',
        items: [{ description: '', quantity: 1, unit_price: 0, total: 0 }] as LineItem[],
    });

    const subtotal = itemsSubtotal(form.data.items);
    const total = subtotal + num(form.data.tax_amount);
    const clientProjects = form.data.client_id ? projects.filter((p) => String(p.client_id) === form.data.client_id) : projects;
    const clientQuotations = form.data.client_id ? quotations.filter((q) => String(q.client_id) === form.data.client_id) : quotations;

    const submit = () => {
        form.transform((data) => ({
            ...data,
            project_id: data.project_id || null,
            quotation_id: data.quotation_id || null,
            subtotal,
            tax_amount: num(data.tax_amount),
            total,
            items: withItemTotals(data.items),
        }));
        form.post('/admin/finance/invoices');
    };

    return (
        <PageShell title="New invoice" eyebrow="FINANCE" actions={<BackLink href="/admin/finance/invoices" label="Invoices" />}>
            <FormCard>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        submit();
                    }}
                    className="grid gap-4 sm:grid-cols-2"
                >
                    <Field label="Client" error={form.errors.client_id} hint={clients.length === 0 ? 'Create an active client first.' : undefined}>
                        <Select
                            value={form.data.client_id}
                            onChange={(v) => {
                                form.setData('client_id', v);
                                form.setData('project_id', '');
                                form.setData('quotation_id', '');
                            }}
                            placeholder="Select a client…"
                            options={clients.map((c) => ({ value: c.id, label: c.company_name }))}
                        />
                    </Field>
                    <Field label="Invoice number" error={form.errors.invoice_number}>
                        <input
                            value={form.data.invoice_number}
                            onChange={(e) => form.setData('invoice_number', e.target.value)}
                            placeholder="e.g. INV-2026-001"
                            className={inputCls}
                        />
                    </Field>
                    <Field label="Project (optional)" error={form.errors.project_id}>
                        <Select
                            value={form.data.project_id}
                            onChange={(v) => form.setData('project_id', v)}
                            placeholder="No project"
                            options={clientProjects.map((p) => ({ value: p.id, label: p.title }))}
                        />
                    </Field>
                    <Field label="Approved quotation (optional)" error={form.errors.quotation_id}>
                        <Select
                            value={form.data.quotation_id}
                            onChange={(v) => form.setData('quotation_id', v)}
                            placeholder="No quotation"
                            options={clientQuotations.map((q) => ({ value: q.id, label: `${q.quotation_number} · ${money(q.total)}` }))}
                        />
                    </Field>
                    <Field label="Status" error={form.errors.status}>
                        <Select
                            value={form.data.status}
                            onChange={(v) => form.setData('status', v)}
                            options={STATUSES.map((s) => ({ value: s, label: statusLabel(s) }))}
                        />
                    </Field>
                    <Field label="Due date" error={form.errors.due_date}>
                        <input type="date" value={form.data.due_date} onChange={(e) => form.setData('due_date', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label={tp('page.tax_amount_kyat')} error={form.errors.tax_amount}>
                        <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={form.data.tax_amount}
                            onChange={(e) => form.setData('tax_amount', Number(e.target.value))}
                            className={inputCls}
                        />
                    </Field>
                    <div className="sm:col-span-2">
                        <p className="mb-2 text-sm font-medium text-slate-700 dark:text-[#97a6c6]">Line items</p>
                        <LineItemsEditor
                            items={form.data.items}
                            onChange={(items) => form.setData('items', items)}
                            errors={form.errors as Record<string, string | undefined>}
                        />
                    </div>
                    <Field label="Notes" error={form.errors.notes} className="sm:col-span-2">
                        <textarea
                            rows={3}
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                            className={`${inputCls} h-auto py-2.5`}
                        />
                    </Field>
                    <div className="sm:col-span-2">
                        <TotalsSummary subtotal={subtotal} tax={num(form.data.tax_amount)} total={total} />
                        <FormActions processing={form.processing} submitLabel="Create invoice" cancelHref="/admin/finance/invoices" />
                    </div>
                </form>
            </FormCard>
        </PageShell>
    );
}

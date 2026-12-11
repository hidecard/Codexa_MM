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
    num,
    statusLabel,
    withItemTotals,
    type ClientRef,
    type LineItem,
    type ProjectRef,
} from '../_shared';

const STATUSES = ['draft', 'sent', 'approved', 'rejected', 'expired'];

type Props = { clients: ClientRef[]; projects: ProjectRef[] };

export default function Create({ clients, projects }: Props) {
    const { t: tp } = useTranslation();
    const form = useForm({
        client_id: '',
        project_id: '',
        quotation_number: '',
        subtotal: 0,
        tax_amount: 0,
        total: 0,
        status: 'draft',
        valid_until: '',
        notes: '',
        items: [{ description: '', quantity: 1, unit_price: 0, total: 0 }] as LineItem[],
    });

    const subtotal = itemsSubtotal(form.data.items);
    const total = subtotal + num(form.data.tax_amount);
    const clientProjects = form.data.client_id ? projects.filter((p) => String(p.client_id) === form.data.client_id) : projects;

    const submit = () => {
        form.transform((data) => ({
            ...data,
            project_id: data.project_id || null,
            valid_until: data.valid_until || null,
            subtotal,
            tax_amount: num(data.tax_amount),
            total,
            items: withItemTotals(data.items),
        }));
        form.post('/admin/finance/quotations');
    };

    return (
        <PageShell title="New quotation" eyebrow="FINANCE" actions={<BackLink href="/admin/finance/quotations" label="Quotations" />}>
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
                            }}
                            placeholder="Select a client…"
                            options={clients.map((c) => ({ value: c.id, label: c.company_name }))}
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
                    <Field label="Quotation number" error={form.errors.quotation_number}>
                        <input
                            value={form.data.quotation_number}
                            onChange={(e) => form.setData('quotation_number', e.target.value)}
                            placeholder="Leave blank to auto-generate (QUO-YYYY-0001)"
                            className={inputCls}
                        />
                    </Field>
                    <Field label="Status" error={form.errors.status}>
                        <Select
                            value={form.data.status}
                            onChange={(v) => form.setData('status', v)}
                            options={STATUSES.map((s) => ({ value: s, label: statusLabel(s) }))}
                        />
                    </Field>
                    <Field label="Valid until" error={form.errors.valid_until}>
                        <input type="date" value={form.data.valid_until} onChange={(e) => form.setData('valid_until', e.target.value)} className={inputCls} />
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
                        <FormActions processing={form.processing} submitLabel="Create quotation" cancelHref="/admin/finance/quotations" />
                    </div>
                </form>
            </FormCard>
        </PageShell>
    );
}

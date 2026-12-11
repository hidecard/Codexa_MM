import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { useTranslation } from '@/lib/i18n';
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
    withItemTotals,
    type LineItem,
    type UserRef,
} from '../_shared';

type Quotation = {
    id: number;
    client_id: number;
    project_id: number | null;
    quotation_number: string;
    subtotal: string | number;
    tax_amount: string | number;
    total: string | number;
    status: string;
    valid_until: string | null;
    notes: string | null;
    created_at: string | null;
    client?: { id: number; company_name: string; user?: UserRef | null } | null;
    project?: { id: number; title: string } | null;
    items?: LineItem[];
};

type Props = { quotation: Quotation; statuses: string[] };

export default function Show({ quotation, statuses }: Props) {
    const { t: tp } = useTranslation();
    const [editingItems, setEditingItems] = useState(false);
    const itemsForm = useForm<{ items: LineItem[] }>({
        items: (quotation.items ?? []).map((i) => ({ ...i, quantity: num(i.quantity), unit_price: num(i.unit_price), total: num(i.total) })),
    });
    const edit = useForm({
        client_id: quotation.client_id,
        project_id: quotation.project_id ? String(quotation.project_id) : '',
        quotation_number: quotation.quotation_number,
        subtotal: num(quotation.subtotal),
        tax_amount: num(quotation.tax_amount),
        total: num(quotation.total),
        status: quotation.status,
        valid_until: dateInputValue(quotation.valid_until),
        notes: quotation.notes ?? '',
    });

    const saveItems = () => {
        itemsForm.transform((data) => ({ items: withItemTotals(data.items) }));
        itemsForm.post(`/admin/finance/quotations/${quotation.id}/items`, {
            preserveScroll: true,
            onSuccess: () => setEditingItems(false),
        });
    };

    return (
        <PageShell
            title={`Quotation ${quotation.quotation_number}`}
            eyebrow="FINANCE"
            description={quotation.client?.company_name}
            actions={
                <>
                    <BackLink href="/admin/finance/quotations" label="Quotations" />
                    <DeleteButton href={`/admin/finance/quotations/${quotation.id}`} confirmText={`Delete quotation ${quotation.quotation_number}?`} />
                </>
            }
        >
            <SectionCard title="Quotation details">
                <DetailList
                    items={[
                        ['Status', <StatusPill key="s" status={quotation.status} />],
                        [
                            'Client',
                            quotation.client ? (
                                <RowLink key="c" href={`/admin/solutions/clients/${quotation.client.id}`}>
                                    {quotation.client.company_name}
                                </RowLink>
                            ) : (
                                '—'
                            ),
                        ],
                        [
                            'Project',
                            quotation.project ? (
                                <RowLink key="p" href={`/admin/solutions/projects/${quotation.project.id}`}>
                                    {quotation.project.title}
                                </RowLink>
                            ) : (
                                '—'
                            ),
                        ],
                        ['Valid until', formatDate(quotation.valid_until)],
                        ['Issued', formatDate(quotation.created_at)],
                        ['Notes', quotation.notes ?? '—'],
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
                        <p className={`mt-3 text-xs ${mutedCls}`}>Saving items recalculates the subtotal and applies 18% tax on the server.</p>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                            <TotalsSummary
                                subtotal={itemsSubtotal(itemsForm.data.items)}
                                tax={itemsSubtotal(itemsForm.data.items) * 0.18}
                                total={itemsSubtotal(itemsForm.data.items) * 1.18}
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
                        <LineItemsTable items={quotation.items ?? []} />
                        <div className="mt-4">
                            <TotalsSummary subtotal={num(quotation.subtotal)} tax={num(quotation.tax_amount)} total={num(quotation.total)} />
                        </div>
                    </>
                )}
            </SectionCard>

            <SectionCard title="Update quotation">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        edit.transform((data) => ({
                            ...data,
                            project_id: data.project_id || null,
                            valid_until: data.valid_until || null,
                            subtotal: num(data.subtotal),
                            tax_amount: num(data.tax_amount),
                            total: num(data.total),
                        }));
                        edit.put(`/admin/finance/quotations/${quotation.id}`, { preserveScroll: true });
                    }}
                    className="grid gap-4 sm:grid-cols-2"
                >
                    <Field
                        label="Quotation number"
                        error={edit.errors.quotation_number}
                        hint={quotation.status !== 'draft' ? 'Issued — number is locked' : undefined}
                    >
                        <input
                            value={edit.data.quotation_number}
                            onChange={(e) => edit.setData('quotation_number', e.target.value)}
                            disabled={quotation.status !== 'draft'}
                            className={inputCls}
                        />
                    </Field>
                    <Field label="Status" error={edit.errors.status}>
                        <Select
                            value={edit.data.status}
                            onChange={(v) => edit.setData('status', v)}
                            options={statuses.map((s) => ({ value: s, label: statusLabel(s) }))}
                        />
                    </Field>
                    <Field label="Valid until" error={edit.errors.valid_until}>
                        <input type="date" value={edit.data.valid_until} onChange={(e) => edit.setData('valid_until', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label={tp('page.subtotal_kyat')} error={edit.errors.subtotal} hint={`Currently ${money(quotation.subtotal)}`}>
                        <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={edit.data.subtotal}
                            onChange={(e) => edit.setData('subtotal', Number(e.target.value))}
                            className={inputCls}
                        />
                    </Field>
                    <Field label={tp('page.tax_amount_kyat')} error={edit.errors.tax_amount}>
                        <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={edit.data.tax_amount}
                            onChange={(e) => edit.setData('tax_amount', Number(e.target.value))}
                            className={inputCls}
                        />
                    </Field>
                    <Field label={tp('page.total_kyat')} error={edit.errors.total}>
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
                        <FormActions processing={edit.processing} submitLabel="Save changes" cancelHref="/admin/finance/quotations" />
                    </div>
                </form>
            </SectionCard>
        </PageShell>
    );
}

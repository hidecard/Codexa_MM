import { useState } from 'react';
import { router } from '@inertiajs/react';
import {
    CreateLink,
    EmptyBox,
    FilterBar,
    PageShell,
    Pagination,
    RowLink,
    Select,
    StatusPill,
    TableCard,
    formatDate,
    money,
    mutedCls,
    num,
    statusLabel,
    tdCls,
    type ClientRef,
    type Paginated,
} from '../_shared';

type Invoice = {
    id: number;
    invoice_number: string;
    status: string;
    total: string | number;
    paid_amount: string | number;
    due_date: string | null;
    client?: { id: number; company_name: string } | null;
    quotation?: { id: number; quotation_number: string } | null;
};

type Props = {
    invoices: Paginated<Invoice>;
    clients: ClientRef[];
    filters: { status?: string | null; client_id?: string | number | null; search?: string | null };
    statuses: string[];
};

export default function Index({ invoices, clients, filters, statuses }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [clientId, setClientId] = useState(String(filters.client_id ?? 'all'));

    const apply = () =>
        router.get('/admin/finance/invoices', { search: search || undefined, status, client_id: clientId }, { preserveState: true, replace: true });

    return (
        <PageShell
            title="Invoices"
            eyebrow="FINANCE"
            description={`${invoices.total} invoices issued`}
            actions={<CreateLink href="/admin/finance/invoices/create" label="New invoice" />}
        >
            <FilterBar search={search} onSearchChange={setSearch} onSubmit={apply}>
                <Select
                    aria-label="Filter by status"
                    value={status}
                    onChange={setStatus}
                    className="w-44"
                    options={[{ value: 'all', label: 'All statuses' }, ...statuses.map((s) => ({ value: s, label: statusLabel(s) }))]}
                />
                <Select
                    aria-label="Filter by client"
                    value={clientId}
                    onChange={setClientId}
                    className="w-52"
                    options={[{ value: 'all', label: 'All clients' }, ...clients.map((c) => ({ value: c.id, label: c.company_name }))]}
                />
            </FilterBar>

            {invoices.data.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title="No invoices found" description="No invoice matches the current filters, or none has been created yet." />
                </div>
            ) : (
                <TableCard caption="Invoices" headers={['Number', 'Client', 'Status', 'Due', 'Total', 'Balance']}>
                    {invoices.data.map((invoice) => (
                        <tr key={invoice.id}>
                            <td className={tdCls}>
                                <RowLink href={`/admin/finance/invoices/${invoice.id}`}>{invoice.invoice_number}</RowLink>
                                {invoice.quotation && <span className={`block text-xs ${mutedCls}`}>from {invoice.quotation.quotation_number}</span>}
                            </td>
                            <td className={`${tdCls} ${mutedCls}`}>{invoice.client?.company_name ?? '—'}</td>
                            <td className={tdCls}>
                                <StatusPill status={invoice.status} />
                            </td>
                            <td className={`${tdCls} ${mutedCls}`}>{formatDate(invoice.due_date)}</td>
                            <td className={`${tdCls} text-right font-bold`}>{money(invoice.total)}</td>
                            <td className={`${tdCls} text-right font-bold`}>{money(num(invoice.total) - num(invoice.paid_amount))}</td>
                        </tr>
                    ))}
                </TableCard>
            )}
            <Pagination page={invoices} />
        </PageShell>
    );
}

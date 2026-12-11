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
    statusLabel,
    tdCls,
    type ClientRef,
    type Paginated,
} from '../_shared';

type Quotation = {
    id: number;
    quotation_number: string;
    status: string;
    total: string | number;
    valid_until: string | null;
    created_at: string | null;
    client?: { id: number; company_name: string } | null;
};

type Props = {
    quotations: Paginated<Quotation>;
    clients: ClientRef[];
    filters: { status?: string | null; client_id?: string | number | null; search?: string | null };
    statuses: string[];
};

export default function Index({ quotations, clients, filters, statuses }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [clientId, setClientId] = useState(String(filters.client_id ?? 'all'));

    const apply = () =>
        router.get('/admin/finance/quotations', { search: search || undefined, status, client_id: clientId }, { preserveState: true, replace: true });

    return (
        <PageShell
            title="Quotations"
            eyebrow="FINANCE"
            description={`${quotations.total} quotations issued`}
            actions={<CreateLink href="/admin/finance/quotations/create" label="New quotation" />}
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

            {quotations.data.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title="No quotations found" description="No quotation matches the current filters, or none has been created yet." />
                </div>
            ) : (
                <TableCard caption="Quotations" headers={['Number', 'Client', 'Status', 'Valid until', 'Total']}>
                    {quotations.data.map((quotation) => (
                        <tr key={quotation.id}>
                            <td className={tdCls}>
                                <RowLink href={`/admin/finance/quotations/${quotation.id}`}>{quotation.quotation_number}</RowLink>
                                <span className={`block text-xs ${mutedCls}`}>{formatDate(quotation.created_at)}</span>
                            </td>
                            <td className={`${tdCls} ${mutedCls}`}>{quotation.client?.company_name ?? '—'}</td>
                            <td className={tdCls}>
                                <StatusPill status={quotation.status} />
                            </td>
                            <td className={`${tdCls} ${mutedCls}`}>{formatDate(quotation.valid_until)}</td>
                            <td className={`${tdCls} text-right font-bold`}>{money(quotation.total)}</td>
                        </tr>
                    ))}
                </TableCard>
            )}
            <Pagination page={quotations} />
        </PageShell>
    );
}

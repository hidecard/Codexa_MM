import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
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
    mutedCls,
    tdCls,
    type Paginated,
    type UserRef,
} from '../_shared';

type Client = {
    id: number;
    company_name: string;
    company_email: string | null;
    company_phone: string | null;
    status: string;
    created_at: string | null;
    user?: UserRef | null;
};

type Props = {
    clients: Paginated<Client>;
    filters: { status?: string | null; search?: string | null };
};

export default function Index({ clients, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');

    const apply = () => router.get('/admin/solutions/clients', { search: search || undefined, status }, { preserveState: true, replace: true });

    return (
        <PageShell
            title="Clients"
            description={`${clients.total} client companies`}
            actions={<CreateLink href="/admin/solutions/clients/create" label="New client" />}
        >
            <FilterBar search={search} onSearchChange={setSearch} onSubmit={apply}>
                <Select
                    aria-label="Filter by status"
                    value={status}
                    onChange={setStatus}
                    className="w-44"
                    options={[
                        { value: 'all', label: 'All statuses' },
                        { value: 'active', label: 'Active' },
                        { value: 'inactive', label: 'Inactive' },
                    ]}
                />
            </FilterBar>

            {clients.data.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title="No clients found" description="No client matches the current filters, or none has been created yet." />
                </div>
            ) : (
                <TableCard caption="Clients" headers={['Company', 'Contact user', 'Email / phone', 'Status', 'Created', '']}>
                    {clients.data.map((client) => (
                        <tr key={client.id}>
                            <td className={tdCls}>
                                <RowLink href={`/admin/solutions/clients/${client.id}`}>{client.company_name}</RowLink>
                            </td>
                            <td className={tdCls}>
                                <span className="font-semibold">{client.user?.name ?? '—'}</span>
                                {client.user?.email && <span className={`block text-xs ${mutedCls}`}>{client.user.email}</span>}
                            </td>
                            <td className={`${tdCls} ${mutedCls}`}>
                                {client.company_email ?? '—'}
                                {client.company_phone && <span className="block text-xs">{client.company_phone}</span>}
                            </td>
                            <td className={tdCls}>
                                <StatusPill status={client.status} />
                            </td>
                            <td className={`${tdCls} ${mutedCls}`}>{formatDate(client.created_at)}</td>
                            <td className={`${tdCls} text-right`}>
                                <Link
                                    href={`/admin/solutions/clients/${client.id}/edit`}
                                    className="text-sm font-bold text-teal-700 hover:underline dark:text-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                >
                                    Edit
                                </Link>
                            </td>
                        </tr>
                    ))}
                </TableCard>
            )}
            <Pagination page={clients} />
        </PageShell>
    );
}

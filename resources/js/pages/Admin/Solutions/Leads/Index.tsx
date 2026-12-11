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
    mutedCls,
    statusLabel,
    tdCls,
    type Paginated,
    type UserRef,
} from '../_shared';

type Lead = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    source: string | null;
    status: string;
    created_at: string | null;
    assigned_to?: UserRef | null;
};

type Props = {
    leads: Paginated<Lead>;
    users: UserRef[];
    filters: { status?: string | null; assigned_to?: string | number | null; search?: string | null };
    statuses: string[];
};

export default function Index({ leads, users, filters, statuses }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [assignedTo, setAssignedTo] = useState(String(filters.assigned_to ?? 'all'));

    const apply = () =>
        router.get('/admin/solutions/leads', { search: search || undefined, status, assigned_to: assignedTo }, { preserveState: true, replace: true });

    return (
        <PageShell
            title="Leads"
            description={`${leads.total} leads in the pipeline`}
            actions={<CreateLink href="/admin/solutions/leads/create" label="New lead" />}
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
                    aria-label="Filter by assignee"
                    value={assignedTo}
                    onChange={setAssignedTo}
                    className="w-52"
                    options={[{ value: 'all', label: 'All assignees' }, ...users.map((u) => ({ value: u.id, label: u.name }))]}
                />
            </FilterBar>

            {leads.data.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title="No leads found" description="No lead matches the current filters, or none has been created yet." />
                </div>
            ) : (
                <TableCard caption="Leads" headers={['Lead', 'Contact', 'Source', 'Status', 'Assigned to', 'Created']}>
                    {leads.data.map((lead) => (
                        <tr key={lead.id}>
                            <td className={tdCls}>
                                <RowLink href={`/admin/solutions/leads/${lead.id}`}>{lead.name}</RowLink>
                            </td>
                            <td className={`${tdCls} ${mutedCls}`}>
                                {lead.email}
                                {lead.phone && <span className="block text-xs">{lead.phone}</span>}
                            </td>
                            <td className={`${tdCls} ${mutedCls}`}>{lead.source ?? '—'}</td>
                            <td className={tdCls}>
                                <StatusPill status={lead.status} />
                            </td>
                            <td className={`${tdCls} ${mutedCls}`}>{lead.assigned_to?.name ?? 'Unassigned'}</td>
                            <td className={`${tdCls} ${mutedCls}`}>{formatDate(lead.created_at)}</td>
                        </tr>
                    ))}
                </TableCard>
            )}
            <Pagination page={leads} />
        </PageShell>
    );
}

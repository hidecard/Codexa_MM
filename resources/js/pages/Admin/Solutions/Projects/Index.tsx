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
    type UserRef,
} from '../_shared';

type Project = {
    id: number;
    title: string;
    status: string;
    start_date: string | null;
    due_date: string | null;
    budget: string | number | null;
    client?: { id: number; company_name: string } | null;
    members?: { id: number; user?: UserRef | null }[];
};

type Props = {
    projects: Paginated<Project>;
    clients: ClientRef[];
    users: UserRef[];
    filters: { status?: string | null; client_id?: string | number | null; search?: string | null };
    statuses: string[];
};

export default function Index({ projects, clients, filters, statuses }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [clientId, setClientId] = useState(String(filters.client_id ?? 'all'));

    const apply = () =>
        router.get('/admin/solutions/projects', { search: search || undefined, status, client_id: clientId }, { preserveState: true, replace: true });

    return (
        <PageShell
            title="Projects"
            description={`${projects.total} client projects`}
            actions={<CreateLink href="/admin/solutions/projects/create" label="New project" />}
        >
            <FilterBar search={search} onSearchChange={setSearch} onSubmit={apply}>
                <Select
                    aria-label="Filter by status"
                    value={status}
                    onChange={setStatus}
                    className="w-48"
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

            {projects.data.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title="No projects found" description="No project matches the current filters, or none has been created yet." />
                </div>
            ) : (
                <TableCard caption="Projects" headers={['Project', 'Client', 'Status', 'Team', 'Due', 'Budget']}>
                    {projects.data.map((project) => (
                        <tr key={project.id}>
                            <td className={tdCls}>
                                <RowLink href={`/admin/solutions/projects/${project.id}`}>{project.title}</RowLink>
                            </td>
                            <td className={`${tdCls} ${mutedCls}`}>{project.client?.company_name ?? '—'}</td>
                            <td className={tdCls}>
                                <StatusPill status={project.status} />
                            </td>
                            <td className={`${tdCls} ${mutedCls}`}>
                                {(project.members ?? []).length === 0
                                    ? '—'
                                    : (project.members ?? [])
                                          .map((m) => m.user?.name)
                                          .filter(Boolean)
                                          .join(', ')}
                            </td>
                            <td className={`${tdCls} ${mutedCls}`}>{formatDate(project.due_date)}</td>
                            <td className={`${tdCls} text-right font-bold`}>{money(project.budget)}</td>
                        </tr>
                    ))}
                </TableCard>
            )}
            <Pagination page={projects} />
        </PageShell>
    );
}

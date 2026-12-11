import { useState } from 'react';
import { router } from '@inertiajs/react';
import {
    CreateLink,
    DeleteButton,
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
} from '../_shared';
import type { TaskRow } from './TaskForm';

type Props = {
    tasks: Paginated<TaskRow>;
    filters: { status?: string | null; priority?: string | number | null; search?: string | null };
    statuses: string[];
};

export default function Index({ tasks, filters, statuses }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');

    const apply = () => router.get('/admin/solutions/tasks', { search: search || undefined, status }, { preserveState: true, replace: true });

    return (
        <PageShell
            title="Tasks"
            eyebrow="SOLUTIONS"
            description={`${tasks.total} project tasks`}
            actions={<CreateLink href="/admin/solutions/tasks/create" label="New task" />}
        >
            <FilterBar search={search} onSearchChange={setSearch} onSubmit={apply}>
                <Select
                    aria-label="Filter by status"
                    value={status}
                    onChange={setStatus}
                    className="w-44"
                    options={[{ value: 'all', label: 'All statuses' }, ...statuses.map((s) => ({ value: s, label: statusLabel(s) }))]}
                />
            </FilterBar>

            {tasks.data.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title="No tasks found" description="No task matches the current filters, or none has been created yet." />
                </div>
            ) : (
                <>
                    <TableCard caption="Tasks" headers={['Task', 'Project / Milestone', 'Assignee', 'Status', 'Priority', 'Due', '']}>
                        {tasks.data.map((task) => (
                            <tr key={task.id}>
                                <td className={`${tdCls} font-semibold`}>
                                    <RowLink href={`/admin/solutions/tasks/${task.id}/edit`}>{task.title}</RowLink>
                                </td>
                                <td className={`${tdCls} ${mutedCls}`}>
                                    {task.milestone?.project?.title ?? '—'} / {task.milestone?.title ?? '—'}
                                </td>
                                <td className={tdCls}>{task.assignee?.name ?? 'Unassigned'}</td>
                                <td className={tdCls}>
                                    <StatusPill status={task.status} />
                                </td>
                                <td className={tdCls}>{task.priority}</td>
                                <td className={`${tdCls} ${mutedCls}`}>{formatDate(task.due_date)}</td>
                                <td className={tdCls}>
                                    <DeleteButton href={`/admin/solutions/tasks/${task.id}`} confirmText={`Delete task ${task.title}?`} />
                                </td>
                            </tr>
                        ))}
                    </TableCard>
                    <Pagination page={tasks} />
                </>
            )}
        </PageShell>
    );
}

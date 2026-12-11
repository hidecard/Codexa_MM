import { Head, Link } from '@inertiajs/react';
import { ClientPage, Meta, PortalCard, StatusBadge } from '@/components/client-portal';
import { CardContent } from '@/components/ui/card';

type Task = {
    id: number;
    title: string;
    description?: string | null;
    status: string;
    priority: number;
    due_date?: string | null;
    assignee?: { name: string; email?: string } | null;
    milestone?: { id: number; title: string; project?: { id: number; title: string } | null } | null;
};

const priorityLabel: Record<number, string> = { 1: 'Low', 2: 'Medium', 3: 'High', 4: 'Urgent' };

export default function Show({ task }: { task: Task }) {
    return (
        <ClientPage title={task.title} description={task.description || 'Task details.'}>
            <Head title={`Task — ${task.title}`} />
            <div className="mt-8 flex flex-wrap items-center gap-3">
                <StatusBadge value={task.status} />
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {priorityLabel[task.priority] || 'Priority'} priority
                </span>
                <Link href="/client/tasks" className="text-sm font-bold text-slate-500 hover:text-slate-800">All tasks</Link>
            </div>
            <PortalCard className="mt-6">
                <CardContent className="p-6">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-xl bg-slate-50 p-3"><span className="block text-slate-500">Due date</span><strong>{task.due_date || 'Not set'}</strong></div>
                        <div className="rounded-xl bg-slate-50 p-3"><span className="block text-slate-500">Assigned to</span><strong>{task.assignee?.name || 'Unassigned'}</strong></div>
                    </div>
                    {task.milestone && (
                        <Meta>
                            Milestone:{' '}
                            <Link href={`/client/milestones/${task.milestone.id}`} className="font-bold text-blue-700 hover:text-blue-900">
                                {task.milestone.title}
                            </Link>
                            {task.milestone.project && (
                                <>
                                    {' · Project: '}
                                    <Link href={`/client/projects/${task.milestone.project.id}`} className="font-bold text-blue-700 hover:text-blue-900">
                                        {task.milestone.project.title}
                                    </Link>
                                </>
                            )}
                        </Meta>
                    )}
                </CardContent>
            </PortalCard>
        </ClientPage>
    );
}

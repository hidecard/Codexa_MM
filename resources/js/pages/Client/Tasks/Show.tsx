import { Head, Link, useForm } from '@inertiajs/react';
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
    comments?: { id: number; body: string; created_at?: string; user?: { id: number; name: string } | null }[];
};

const priorityLabel: Record<number, string> = { 1: 'Low', 2: 'Medium', 3: 'High', 4: 'Urgent' };

type Activity = {
    id: number;
    event: string;
    message: string;
    created_at?: string;
    user?: { id: number; name: string } | null;
};

export default function Show({ task, activity = [] }: { task: Task; activity?: Activity[] }) {
    const form = useForm({ body: '' });

    return (
        <ClientPage title={task.title} description={task.description || 'Task details.'}>
            <Head title={`Task — ${task.title}`} />
            <div className="mt-8 flex flex-wrap items-center gap-3">
                <StatusBadge value={task.status} />
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {priorityLabel[task.priority] || 'Priority'} priority
                </span>
                <Link
                    href="/client/tasks"
                    className="text-sm font-bold text-slate-500 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                    All tasks
                </Link>
            </div>
            <PortalCard className="mt-6">
                <CardContent className="p-6">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-xl bg-slate-50 p-3">
                            <span className="block text-slate-500">Due date</span>
                            <strong>{task.due_date || 'Not set'}</strong>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-3">
                            <span className="block text-slate-500">Assigned to</span>
                            <strong>{task.assignee?.name || 'Unassigned'}</strong>
                        </div>
                    </div>
                    {task.milestone && (
                        <Meta>
                            Milestone:{' '}
                            <Link
                                href={`/client/milestones/${task.milestone.id}`}
                                className="font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                            >
                                {task.milestone.title}
                            </Link>
                            {task.milestone.project && (
                                <>
                                    {' · Project: '}
                                    <Link
                                        href={`/client/projects/${task.milestone.project.id}`}
                                        className="font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    >
                                        {task.milestone.project.title}
                                    </Link>
                                </>
                            )}
                        </Meta>
                    )}
                </CardContent>
            </PortalCard>
            <h2 className="mt-8 text-lg font-black text-slate-950">Activity history</h2>
            <div className="mt-4 space-y-3">
                {activity.length === 0 && <p className="text-sm text-slate-500">No activity recorded for this task yet.</p>}
                {activity.map((entry) => (
                    <div key={entry.id} className="flex gap-3 text-sm">
                        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-blue-600" aria-hidden="true" />
                        <div>
                            <p className="text-slate-700">{entry.message}</p>
                            <Meta>
                                {entry.user?.name || 'System'}
                                {entry.created_at ? ` · ${new Date(entry.created_at).toLocaleString()}` : ''}
                            </Meta>
                        </div>
                    </div>
                ))}
            </div>
            <h2 className="mt-8 text-lg font-black text-slate-950">Comments</h2>
            <div className="mt-4 space-y-3">
                {(task.comments ?? []).length === 0 && <p className="text-sm text-slate-500">No comments yet. Ask a question or leave an update below.</p>}
                {(task.comments ?? []).map((comment) => (
                    <PortalCard key={comment.id}>
                        <CardContent className="p-4">
                            <p className="text-sm font-black text-slate-950">{comment.user?.name || 'Team'}</p>
                            <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{comment.body}</p>
                            {comment.created_at && <Meta>{new Date(comment.created_at).toLocaleString()}</Meta>}
                        </CardContent>
                    </PortalCard>
                ))}
            </div>
            <form
                className="mt-4"
                onSubmit={(e) => {
                    e.preventDefault();
                    form.post(`/client/tasks/${task.id}/comments`, { preserveScroll: true, onSuccess: () => form.reset() });
                }}
            >
                <label htmlFor="task-comment" className="text-sm font-bold text-slate-700">
                    Add a comment
                </label>
                <textarea
                    id="task-comment"
                    value={form.data.body}
                    onChange={(e) => form.setData('body', e.target.value)}
                    rows={3}
                    required
                    className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-blue-500 focus:outline-none"
                    placeholder="Write a comment…"
                />
                {form.errors.body && (
                    <p role="alert" className="mt-1 text-sm text-red-600">
                        {form.errors.body}
                    </p>
                )}
                <button
                    type="submit"
                    disabled={form.processing}
                    className="mt-3 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                    Post comment
                </button>
            </form>
        </ClientPage>
    );
}

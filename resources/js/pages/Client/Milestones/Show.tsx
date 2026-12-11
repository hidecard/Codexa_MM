import { Head, Link } from '@inertiajs/react';
import { ClientEmpty, ClientPage, Meta, PortalCard, StatusBadge } from '@/components/client-portal';
import { CardContent } from '@/components/ui/card';

type Milestone = {
    id: number;
    title: string;
    description?: string | null;
    status: string;
    start_date?: string | null;
    due_date?: string | null;
    completion_percentage: number;
    project?: { id: number; title: string } | null;
    assignee?: { id: number; name: string; email?: string } | null;
    attachments?: { id: number; original_name?: string | null; file_size?: number | null; uploaded_by?: { name: string } | null }[];
    tasks?: { id: number; title: string; status: string; due_date?: string | null; assignee?: { name: string } | null }[];
};

export default function Show({ milestone }: { milestone: Milestone }) {
    const pct = Math.max(0, Math.min(100, milestone.completion_percentage ?? 0));
    return (
        <ClientPage title={milestone.title} description={milestone.description || 'Milestone details and its tasks.'}>
            <Head title={`Milestone — ${milestone.title}`} />
            <div className="mt-8 flex flex-wrap items-center gap-3">
                <StatusBadge value={milestone.status} />
                {milestone.project && (
                    <Link
                        href={`/client/projects/${milestone.project.id}`}
                        className="text-sm font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                        {milestone.project.title} →
                    </Link>
                )}
                <Link
                    href="/client/milestones"
                    className="text-sm font-bold text-slate-500 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                    All milestones
                </Link>
            </div>
            <PortalCard className="mt-6">
                <CardContent className="p-6">
                    <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                        <div className="rounded-xl bg-slate-50 p-3">
                            <span className="block text-slate-500">Assigned to</span>
                            <strong>{milestone.assignee?.name || 'Unassigned'}</strong>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-3">
                            <span className="block text-slate-500">Start date</span>
                            <strong>{milestone.start_date || 'Not set'}</strong>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-3">
                            <span className="block text-slate-500">Due date</span>
                            <strong>{milestone.due_date || 'Not set'}</strong>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-3">
                            <span className="block text-slate-500">Progress</span>
                            <strong>{pct}%</strong>
                        </div>
                    </div>
                    <div
                        className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                        aria-label="Milestone progress"
                        aria-valuenow={pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    >
                        <div className="h-full rounded-full bg-blue-600" style={{ width: `${pct}%` }} />
                    </div>
                </CardContent>
            </PortalCard>
            {(milestone.attachments ?? []).length > 0 && (
                <>
                    <h2 className="mt-8 text-lg font-black text-slate-950">Attachments</h2>
                    <div className="mt-4 space-y-3">
                        {(milestone.attachments ?? []).map((attachment) => (
                            <PortalCard key={attachment.id}>
                                <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                                    <div>
                                        <p className="text-sm font-black text-slate-950">{attachment.original_name || 'Attachment'}</p>
                                        <Meta>
                                            {attachment.uploaded_by?.name ? `Uploaded by ${attachment.uploaded_by.name}` : 'Uploaded by the team'}
                                            {attachment.file_size ? ` · ${Math.max(1, Math.round(attachment.file_size / 1024))} KB` : ''}
                                        </Meta>
                                    </div>
                                    <a
                                        href={`/client/milestones/${milestone.id}/attachments/${attachment.id}/download`}
                                        className="text-sm font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    >
                                        Download
                                    </a>
                                </CardContent>
                            </PortalCard>
                        ))}
                    </div>
                </>
            )}
            <h2 className="mt-8 text-lg font-black text-slate-950">Tasks</h2>
            {!milestone.tasks || milestone.tasks.length === 0 ? (
                <div className="mt-4">
                    <ClientEmpty title="No tasks yet" description="Tasks for this milestone will appear here." />
                </div>
            ) : (
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    {milestone.tasks.map((task) => (
                        <PortalCard key={task.id}>
                            <CardContent className="p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <Link
                                        href={`/client/tasks/${task.id}`}
                                        className="font-black text-slate-950 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    >
                                        {task.title}
                                    </Link>
                                    <StatusBadge value={task.status} />
                                </div>
                                <Meta>
                                    {task.assignee?.name ? `Assigned to ${task.assignee.name}` : 'Unassigned'}
                                    {task.due_date ? ` · due ${task.due_date}` : ''}
                                </Meta>
                            </CardContent>
                        </PortalCard>
                    ))}
                </div>
            )}
        </ClientPage>
    );
}

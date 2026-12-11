import { router, useForm } from '@inertiajs/react';
import { useTranslation } from '@/lib/i18n';
import { Trash2 } from 'lucide-react';
import {
    BackLink,
    DeleteButton,
    DetailList,
    Field,
    FormActions,
    PageShell,
    RowLink,
    SectionCard,
    Select,
    StatusPill,
    btnAccentCls,
    btnDangerCls,
    dateInputValue,
    formatDate,
    inkCls,
    inputCls,
    money,
    mutedCls,
    statusLabel,
    tdCls,
    type UserRef,
} from '../_shared';

/** Mirrors Project::STATUS_TRANSITIONS — the server re-checks every move. */
const TRANSITIONS: Record<string, string[]> = {
    inquiry: ['reviewing', 'cancelled'],
    reviewing: ['quoted', 'cancelled', 'on_hold'],
    quoted: ['approved', 'cancelled', 'on_hold'],
    approved: ['planning', 'cancelled', 'on_hold'],
    planning: ['in_progress', 'cancelled', 'on_hold'],
    in_progress: ['testing', 'on_hold', 'cancelled'],
    testing: ['client_review', 'in_progress', 'on_hold'],
    client_review: ['completed', 'in_progress', 'on_hold'],
    completed: ['on_hold'],
    cancelled: ['inquiry'],
    on_hold: ['in_progress', 'cancelled'],
};

type Project = {
    id: number;
    title: string;
    description: string | null;
    status: string;
    start_date: string | null;
    due_date: string | null;
    budget: string | number | null;
    created_at: string | null;
    client?: { id: number; company_name: string; user?: UserRef | null } | null;
    members?: { id: number; role: string; user?: UserRef | null }[];
    milestones?: {
        id: number;
        title: string;
        status: string;
        due_date: string | null;
        completion_percentage: number;
        assignee?: UserRef | null;
        attachments?: { id: number; original_name: string | null; file_size: number | null }[];
        tasks?: { id: number; title: string; status: string; due_date: string | null; assignee?: UserRef | null }[];
    }[];
    documents?: {
        id: number;
        original_name: string | null;
        file_path: string;
        file_type: string;
        created_at: string | null;
        uploaded_by?: { id: number; name: string } | null;
    }[];
    updates?: { id: number; content: string; is_internal?: boolean; created_at: string | null; user?: { id: number; name: string } | null }[];
    quotations?: { id: number; quotation_number: string; status: string; total: string | number }[];
    invoices?: { id: number; invoice_number: string; status: string; total: string | number; due_date: string | null }[];
    support_tickets?: { id: number; subject: string; status: string; priority: number }[];
};

type Props = { project: Project; users: UserRef[]; statuses: string[] };

export default function Show({ project, users, statuses }: Props) {
    const { t: tp } = useTranslation();
    const allowed = TRANSITIONS[project.status] ?? [];
    const transition = useForm({ status: allowed[0] ?? '' });
    const member = useForm({ user_id: '', role: 'member' });
    const note = useForm({ content: '' });
    const edit = useForm({
        title: project.title,
        description: project.description ?? '',
        status: project.status,
        start_date: dateInputValue(project.start_date),
        due_date: dateInputValue(project.due_date),
        budget: project.budget === null ? '' : String(project.budget),
    });

    const memberIds = new Set((project.members ?? []).map((m) => m.user?.id));
    const addableUsers = users.filter((u) => !memberIds.has(u.id));

    return (
        <PageShell
            title={project.title}
            description={project.client ? `Client: ${project.client.company_name}` : undefined}
            actions={
                <>
                    <BackLink href="/admin/solutions/projects" label="Projects" />
                    <DeleteButton href={`/admin/solutions/projects/${project.id}`} confirmText={`Delete project "${project.title}"?`} />
                </>
            }
        >
            <SectionCard title="Project details">
                <DetailList
                    items={[
                        ['Status', <StatusPill key="s" status={project.status} />],
                        [
                            'Client',
                            project.client ? (
                                <RowLink key="c" href={`/admin/solutions/clients/${project.client.id}`}>
                                    {project.client.company_name}
                                </RowLink>
                            ) : (
                                '—'
                            ),
                        ],
                        ['Start date', formatDate(project.start_date)],
                        ['Due date', formatDate(project.due_date)],
                        ['Budget', money(project.budget)],
                        ['Created', formatDate(project.created_at)],
                        ['Description', project.description ?? '—'],
                    ]}
                />
                {allowed.length > 0 && (
                    <form
                        className="mt-6 flex flex-wrap items-end gap-3 border-t border-slate-200 pt-5 dark:border-[#1e2c52]"
                        onSubmit={(e) => {
                            e.preventDefault();
                            transition.post(`/admin/solutions/projects/${project.id}/transition`, { preserveScroll: true });
                        }}
                    >
                        <Field label="Move status to" error={transition.errors.status} className="w-56">
                            <Select
                                value={transition.data.status}
                                onChange={(v) => transition.setData('status', v)}
                                options={allowed.map((s) => ({ value: s, label: statusLabel(s) }))}
                            />
                        </Field>
                        <button type="submit" className={btnAccentCls} disabled={transition.processing}>
                            {transition.processing ? 'Updating…' : 'Update status'}
                        </button>
                    </form>
                )}
            </SectionCard>

            <SectionCard title="Team members">
                {(project.members ?? []).length === 0 ? (
                    <p className={`text-sm ${mutedCls}`}>No members yet.</p>
                ) : (
                    <ul className="divide-y divide-slate-100 dark:divide-[#1e2c52]/60">
                        {(project.members ?? []).map((m) => (
                            <li key={m.id} className="flex flex-wrap items-center gap-3 py-3">
                                <div className="min-w-0 flex-1">
                                    <p className={`text-sm font-bold ${inkCls}`}>{m.user?.name ?? 'Unknown user'}</p>
                                    <p className={`text-xs ${mutedCls}`}>
                                        {m.user?.email} · {statusLabel(m.role)}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    className={btnDangerCls}
                                    aria-label={`Remove ${m.user?.name ?? 'member'}`}
                                    onClick={() => {
                                        if (window.confirm(`Remove ${m.user?.name ?? 'this member'} from the project?`)) {
                                            router.delete(`/admin/solutions/projects/${project.id}/members/${m.id}`, { preserveScroll: true });
                                        }
                                    }}
                                >
                                    <Trash2 className="size-4" /> Remove
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
                {addableUsers.length > 0 && (
                    <form
                        className="mt-5 flex flex-wrap items-end gap-3 border-t border-slate-200 pt-5 dark:border-[#1e2c52]"
                        onSubmit={(e) => {
                            e.preventDefault();
                            member.post(`/admin/solutions/projects/${project.id}/members`, {
                                preserveScroll: true,
                                onSuccess: () => member.reset(),
                            });
                        }}
                    >
                        <Field label="Add member" error={member.errors.user_id} className="w-64">
                            <Select
                                value={member.data.user_id}
                                onChange={(v) => member.setData('user_id', v)}
                                placeholder="Select a user…"
                                options={addableUsers.map((u) => ({ value: u.id, label: `${u.name} (${u.email})` }))}
                            />
                        </Field>
                        <Field label="Role" error={member.errors.role} className="w-44">
                            <input value={member.data.role} onChange={(e) => member.setData('role', e.target.value)} className={inputCls} />
                        </Field>
                        <button type="submit" className={btnAccentCls} disabled={member.processing}>
                            Add member
                        </button>
                    </form>
                )}
            </SectionCard>

            <SectionCard title="Milestones & tasks">
                {(project.milestones ?? []).length === 0 ? (
                    <p className={`text-sm ${mutedCls}`}>No milestones yet.</p>
                ) : (
                    <div className="space-y-5">
                        {(project.milestones ?? []).map((milestone) => (
                            <div key={milestone.id}>
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <p className={`text-sm font-extrabold ${inkCls}`}>{milestone.title}</p>
                                    <StatusPill status={milestone.status} />
                                    <span className={`text-xs font-semibold ${mutedCls}`}>
                                        {milestone.completion_percentage}% · due {formatDate(milestone.due_date)} · {milestone.assignee?.name ?? 'Unassigned'}
                                    </span>
                                    {(milestone.attachments ?? []).map((attachment) => (
                                        <a
                                            key={attachment.id}
                                            href={`/admin/solutions/milestones/${milestone.id}/attachments/${attachment.id}/download`}
                                            className="text-xs font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                        >
                                            {attachment.original_name || 'Attachment'}
                                        </a>
                                    ))}
                                </div>
                                {(milestone.tasks ?? []).length > 0 && (
                                    <ul className="mt-2 space-y-1.5 pl-4">
                                        {(milestone.tasks ?? []).map((task) => (
                                            <li key={task.id} className="flex flex-wrap items-center gap-2.5 text-sm">
                                                <span className={`font-semibold ${inkCls}`}>{task.title}</span>
                                                <StatusPill status={task.status} />
                                                <span className={`text-xs ${mutedCls}`}>
                                                    {task.assignee?.name ?? 'Unassigned'} · due {formatDate(task.due_date)}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </SectionCard>

            <div className="grid gap-6 lg:grid-cols-2">
                <SectionCard title="Quotations" className="mt-0 lg:mt-6">
                    {(project.quotations ?? []).length === 0 ? (
                        <p className={`text-sm ${mutedCls}`}>No quotations yet.</p>
                    ) : (
                        <table className="w-full border-collapse">
                            <caption className="sr-only">Support tickets</caption>
                            <caption className="sr-only">Invoices</caption>
                            <caption className="sr-only">Quotations</caption>
                            <tbody className="divide-y divide-slate-100 dark:divide-[#1e2c52]/60">
                                {(project.quotations ?? []).map((q) => (
                                    <tr key={q.id}>
                                        <td className={tdCls}>
                                            <RowLink href={`/admin/finance/quotations/${q.id}`}>{q.quotation_number}</RowLink>
                                        </td>
                                        <td className={tdCls}>
                                            <StatusPill status={q.status} />
                                        </td>
                                        <td className={`${tdCls} text-right font-bold`}>{money(q.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </SectionCard>
                <SectionCard title="Invoices" className="mt-0 lg:mt-6">
                    {(project.invoices ?? []).length === 0 ? (
                        <p className={`text-sm ${mutedCls}`}>No invoices yet.</p>
                    ) : (
                        <table className="w-full border-collapse">
                            <tbody className="divide-y divide-slate-100 dark:divide-[#1e2c52]/60">
                                {(project.invoices ?? []).map((inv) => (
                                    <tr key={inv.id}>
                                        <td className={tdCls}>
                                            <RowLink href={`/admin/finance/invoices/${inv.id}`}>{inv.invoice_number}</RowLink>
                                        </td>
                                        <td className={tdCls}>
                                            <StatusPill status={inv.status} />
                                        </td>
                                        <td className={`${tdCls} text-right font-bold`}>{money(inv.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </SectionCard>
            </div>

            <SectionCard title="Documents">
                {(project.documents ?? []).length === 0 ? (
                    <p className={`text-sm ${mutedCls}`}>No documents uploaded.</p>
                ) : (
                    <ul className="space-y-2.5">
                        {(project.documents ?? []).map((doc) => (
                            <li key={doc.id} className="flex flex-wrap items-center gap-2.5 text-sm">
                                <span className={`font-semibold ${inkCls}`}>{doc.original_name ?? doc.file_path}</span>
                                <span className={`text-xs ${mutedCls}`}>
                                    {doc.file_type} · {doc.uploaded_by?.name ?? 'Unknown'} · {formatDate(doc.created_at)}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </SectionCard>

            <SectionCard title="Updates">
                {(project.updates ?? []).length === 0 ? (
                    <p className={`text-sm ${mutedCls}`}>No updates posted.</p>
                ) : (
                    <ul className="space-y-4">
                        {(project.updates ?? []).map((update) => (
                            <li key={update.id} className="border-l-2 border-teal-600/40 pl-4">
                                <p className={`text-sm ${inkCls}`}>
                                    {update.is_internal && (
                                        <span className="mr-2 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                                            INTERNAL
                                        </span>
                                    )}
                                    {update.content}
                                </p>
                                <p className={`mt-0.5 text-xs font-semibold ${mutedCls}`}>
                                    {update.user?.name ?? 'Unknown'} · {formatDate(update.created_at)}
                                </p>
                            </li>
                        ))}
                    </ul>
                )}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        note.post(`/admin/solutions/projects/${project.id}/internal-notes`, {
                            preserveScroll: true,
                            onSuccess: () => note.reset(),
                        });
                    }}
                    className="mt-5 border-t border-slate-100 pt-4 dark:border-[#1e2c52]/60"
                >
                    <Field label="Add internal note (staff only — client cannot see this)" error={note.errors.content}>
                        <textarea
                            value={note.data.content}
                            onChange={(e) => note.setData('content', e.target.value)}
                            rows={3}
                            className={inputCls}
                            placeholder="Internal note…"
                        />
                    </Field>
                    <div className="mt-3 flex justify-end">
                        <button type="submit" disabled={note.processing || !note.data.content.trim()} className={btnAccentCls}>
                            Add internal note
                        </button>
                    </div>
                </form>
            </SectionCard>

            {(project.support_tickets ?? []).length > 0 && (
                <SectionCard title="Support tickets">
                    <table className="w-full border-collapse">
                        <tbody className="divide-y divide-slate-100 dark:divide-[#1e2c52]/60">
                            {(project.support_tickets ?? []).map((ticket) => (
                                <tr key={ticket.id}>
                                    <td className={`${tdCls} font-semibold`}>{ticket.subject}</td>
                                    <td className={tdCls}>
                                        <StatusPill status={ticket.status} />
                                    </td>
                                    <td className={`${tdCls} ${mutedCls}`}>Priority {ticket.priority}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </SectionCard>
            )}

            <SectionCard title="Edit project">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        edit.put(`/admin/solutions/projects/${project.id}`, { preserveScroll: true });
                    }}
                    className="grid gap-4 sm:grid-cols-2"
                >
                    <Field label="Title" error={edit.errors.title} className="sm:col-span-2">
                        <input value={edit.data.title} onChange={(e) => edit.setData('title', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Status" error={edit.errors.status} hint="Use “Move status to” above for workflow transitions.">
                        <Select
                            value={edit.data.status}
                            onChange={(v) => edit.setData('status', v)}
                            options={statuses.map((s) => ({ value: s, label: statusLabel(s) }))}
                        />
                    </Field>
                    <Field label={tp('page.budget_kyat')} error={edit.errors.budget}>
                        <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={edit.data.budget}
                            onChange={(e) => edit.setData('budget', e.target.value)}
                            className={inputCls}
                        />
                    </Field>
                    <Field label="Start date" error={edit.errors.start_date}>
                        <input type="date" value={edit.data.start_date} onChange={(e) => edit.setData('start_date', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Due date" error={edit.errors.due_date}>
                        <input type="date" value={edit.data.due_date} onChange={(e) => edit.setData('due_date', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Description" error={edit.errors.description} className="sm:col-span-2">
                        <textarea
                            rows={4}
                            value={edit.data.description}
                            onChange={(e) => edit.setData('description', e.target.value)}
                            className={`${inputCls} h-auto py-2.5`}
                        />
                    </Field>
                    <div className="sm:col-span-2">
                        <FormActions processing={edit.processing} submitLabel="Save changes" cancelHref="/admin/solutions/projects" />
                    </div>
                </form>
            </SectionCard>
        </PageShell>
    );
}

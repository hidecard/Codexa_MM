import { useForm } from '@inertiajs/react';
import {
    BackLink,
    DeleteButton,
    DetailList,
    Field,
    FormActions,
    PageShell,
    SectionCard,
    Select,
    StatusPill,
    formatDate,
    inputCls,
    mutedCls,
    statusLabel,
    type UserRef,
} from '../_shared';

type Lead = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    source: string | null;
    status: string;
    notes: string | null;
    created_at: string | null;
    // Eloquent serialises the assignedTo relation under the snake_case key,
    // which replaces the assigned_to foreign key in the payload.
    assigned_to?: UserRef | null;
    activities?: {
        id: number;
        activity_type: string;
        notes: string | null;
        created_at: string | null;
        user?: { id: number; name: string } | null;
    }[];
};

type Props = { lead: Lead; users: UserRef[]; statuses: string[] };

export default function Show({ lead, users, statuses }: Props) {
    const form = useForm({
        name: lead.name,
        email: lead.email,
        phone: lead.phone ?? '',
        source: lead.source ?? '',
        status: lead.status,
        notes: lead.notes ?? '',
        assigned_to: lead.assigned_to ? String(lead.assigned_to.id) : '',
    });
    const activityForm = useForm({ activity_type: 'call', notes: '' });

    return (
        <PageShell
            title={lead.name}
            description={`${lead.email}${lead.phone ? ` · ${lead.phone}` : ''}`}
            actions={
                <>
                    <BackLink href="/admin/solutions/leads" label="Leads" />
                    <DeleteButton href={`/admin/solutions/leads/${lead.id}`} confirmText={`Delete lead "${lead.name}"?`} />
                </>
            }
        >
            <SectionCard title="Lead details">
                <DetailList
                    items={[
                        ['Status', <StatusPill key="s" status={lead.status} />],
                        ['Assigned to', lead.assigned_to ? `${lead.assigned_to.name} (${lead.assigned_to.email})` : 'Unassigned'],
                        ['Source', lead.source ?? '—'],
                        ['Created', formatDate(lead.created_at)],
                        ['Notes', lead.notes ?? '—'],
                    ]}
                />
            </SectionCard>

            <SectionCard title="Update lead">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.put(`/admin/solutions/leads/${lead.id}`, { preserveScroll: true });
                    }}
                    className="grid gap-4 sm:grid-cols-2"
                >
                    <Field label="Name" error={form.errors.name}>
                        <input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Email" error={form.errors.email}>
                        <input type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Phone" error={form.errors.phone}>
                        <input value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Source" error={form.errors.source}>
                        <input value={form.data.source} onChange={(e) => form.setData('source', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Status" error={form.errors.status}>
                        <Select
                            value={form.data.status}
                            onChange={(v) => form.setData('status', v)}
                            options={statuses.map((s) => ({ value: s, label: statusLabel(s) }))}
                        />
                    </Field>
                    <Field label="Assigned to" error={form.errors.assigned_to}>
                        <Select
                            value={form.data.assigned_to}
                            onChange={(v) => form.setData('assigned_to', v)}
                            placeholder="Unassigned"
                            options={users.map((u) => ({ value: u.id, label: `${u.name} (${u.email})` }))}
                        />
                    </Field>
                    <Field label="Notes" error={form.errors.notes} className="sm:col-span-2">
                        <textarea
                            rows={4}
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                            className={`${inputCls} h-auto py-2.5`}
                        />
                    </Field>
                    <div className="sm:col-span-2">
                        <FormActions processing={form.processing} submitLabel="Save changes" cancelHref="/admin/solutions/leads" />
                    </div>
                </form>
            </SectionCard>

            <SectionCard title="Activity">
                <form
                    className="mb-6 grid gap-4 sm:grid-cols-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        activityForm.post(`/admin/solutions/leads/${lead.id}/activities`, {
                            preserveScroll: true,
                            onSuccess: () => activityForm.reset('notes'),
                        });
                    }}
                >
                    <Field label="Activity type" error={activityForm.errors.activity_type}>
                        <Select
                            value={activityForm.data.activity_type}
                            onChange={(v) => activityForm.setData('activity_type', v)}
                            options={['call', 'email', 'meeting', 'note', 'follow_up'].map((t) => ({ value: t, label: statusLabel(t) }))}
                        />
                    </Field>
                    <Field label="Notes" error={activityForm.errors.notes}>
                        <input
                            value={activityForm.data.notes}
                            onChange={(e) => activityForm.setData('notes', e.target.value)}
                            className={inputCls}
                            placeholder="What happened?"
                        />
                    </Field>
                    <div className="sm:col-span-2">
                        <FormActions processing={activityForm.processing} submitLabel="Add activity" cancelHref={`/admin/solutions/leads/${lead.id}`} />
                    </div>
                </form>
                {(lead.activities ?? []).length === 0 ? (
                    <p className={`text-sm ${mutedCls}`}>No activity recorded yet.</p>
                ) : (
                    <ul className="space-y-4">
                        {(lead.activities ?? []).map((activity) => (
                            <li key={activity.id} className="border-l-2 border-teal-600/40 pl-4">
                                <p className="text-sm font-bold">
                                    {statusLabel(activity.activity_type)}
                                    <span className={`ml-2 text-xs font-semibold ${mutedCls}`}>
                                        {activity.user?.name ?? 'Unknown'} · {formatDate(activity.created_at)}
                                    </span>
                                </p>
                                {activity.notes && <p className={`mt-0.5 text-sm ${mutedCls}`}>{activity.notes}</p>}
                            </li>
                        ))}
                    </ul>
                )}
            </SectionCard>
        </PageShell>
    );
}

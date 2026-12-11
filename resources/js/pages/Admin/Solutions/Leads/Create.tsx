import { useForm } from '@inertiajs/react';
import { BackLink, Field, FormActions, FormCard, PageShell, Select, inputCls, statusLabel, type UserRef } from '../_shared';

const STATUSES = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];

export default function Create({ users }: { users: UserRef[] }) {
    const form = useForm({
        name: '',
        email: '',
        phone: '',
        source: '',
        status: 'new',
        notes: '',
        assigned_to: '',
    });

    return (
        <PageShell title="New lead" actions={<BackLink href="/admin/solutions/leads" label="Leads" />}>
            <FormCard>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/admin/solutions/leads');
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
                    <Field label="Source" error={form.errors.source} hint="e.g. website, referral, Facebook">
                        <input value={form.data.source} onChange={(e) => form.setData('source', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Status" error={form.errors.status}>
                        <Select
                            value={form.data.status}
                            onChange={(v) => form.setData('status', v)}
                            options={STATUSES.map((s) => ({ value: s, label: statusLabel(s) }))}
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
                        <FormActions processing={form.processing} submitLabel="Create lead" cancelHref="/admin/solutions/leads" />
                    </div>
                </form>
            </FormCard>
        </PageShell>
    );
}

import { useForm } from '@inertiajs/react';
import { useTranslation } from '@/lib/i18n';
import { BackLink, Field, FormActions, FormCard, PageShell, Select, inputCls, mutedCls, statusLabel, type ClientRef, type UserRef } from '../_shared';

type Props = { clients: ClientRef[]; users: UserRef[]; statuses: string[] };

export default function Create({ clients, users, statuses }: Props) {
    const { t: tp } = useTranslation();
    const form = useForm({
        client_id: '',
        title: '',
        description: '',
        status: 'inquiry',
        start_date: '',
        due_date: '',
        budget: '',
        member_ids: [] as number[],
    });

    const toggleMember = (id: number) =>
        form.setData('member_ids', form.data.member_ids.includes(id) ? form.data.member_ids.filter((m) => m !== id) : [...form.data.member_ids, id]);

    return (
        <PageShell title="New project" actions={<BackLink href="/admin/solutions/projects" label="Projects" />}>
            <FormCard>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/admin/solutions/projects');
                    }}
                    className="grid gap-4 sm:grid-cols-2"
                >
                    <Field label="Title" error={form.errors.title} className="sm:col-span-2">
                        <input value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Client" error={form.errors.client_id} hint={clients.length === 0 ? 'Create an active client first.' : undefined}>
                        <Select
                            value={form.data.client_id}
                            onChange={(v) => form.setData('client_id', v)}
                            placeholder="Select a client…"
                            options={clients.map((c) => ({ value: c.id, label: c.company_name }))}
                        />
                    </Field>
                    <Field label="Status" error={form.errors.status}>
                        <Select
                            value={form.data.status}
                            onChange={(v) => form.setData('status', v)}
                            options={statuses.map((s) => ({ value: s, label: statusLabel(s) }))}
                        />
                    </Field>
                    <Field label="Start date" error={form.errors.start_date}>
                        <input type="date" value={form.data.start_date} onChange={(e) => form.setData('start_date', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Due date" error={form.errors.due_date}>
                        <input type="date" value={form.data.due_date} onChange={(e) => form.setData('due_date', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label={tp('page.budget_kyat')} error={form.errors.budget}>
                        <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={form.data.budget}
                            onChange={(e) => form.setData('budget', e.target.value)}
                            className={inputCls}
                        />
                    </Field>
                    <Field label="Description" error={form.errors.description} className="sm:col-span-2">
                        <textarea
                            rows={4}
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                            className={`${inputCls} h-auto py-2.5`}
                        />
                    </Field>
                    <Field label="Team members" error={(form.errors as Record<string, string | undefined>).member_ids} className="sm:col-span-2">
                        {users.length === 0 ? (
                            <p className={`text-sm ${mutedCls}`}>No admin/staff users available.</p>
                        ) : (
                            <div className="flex flex-wrap gap-2">
                                {users.map((u) => (
                                    <label
                                        key={u.id}
                                        className="flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-bold dark:border-[#1e2c52]"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={form.data.member_ids.includes(u.id)}
                                            onChange={() => toggleMember(u.id)}
                                            className="accent-teal-600"
                                        />
                                        {u.name}
                                    </label>
                                ))}
                            </div>
                        )}
                    </Field>
                    <div className="sm:col-span-2">
                        <FormActions processing={form.processing} submitLabel="Create project" cancelHref="/admin/solutions/projects" />
                    </div>
                </form>
            </FormCard>
        </PageShell>
    );
}

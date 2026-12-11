import { useForm } from '@inertiajs/react';
import { BackLink, Field, FormActions, FormCard, PageShell, Select, inputCls, type UserRef } from '../_shared';

type Props = { users: UserRef[] };

export default function Create({ users }: Props) {
    const form = useForm({
        user_id: '',
        company_name: '',
        company_email: '',
        company_phone: '',
        company_address: '',
        tax_id: '',
        status: 'active',
    });

    return (
        <PageShell
            title="New client"
            description="Link an existing user account to a client company."
            actions={<BackLink href="/admin/solutions/clients" label="Clients" />}
        >
            <FormCard>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/admin/solutions/clients');
                    }}
                    className="grid gap-4 sm:grid-cols-2"
                >
                    <Field label="User account" error={form.errors.user_id} hint={users.length === 0 ? 'Every user already has a client profile.' : undefined}>
                        <Select
                            value={form.data.user_id}
                            onChange={(v) => form.setData('user_id', v)}
                            placeholder="Select a user…"
                            options={users.map((u) => ({ value: u.id, label: `${u.name} (${u.email})` }))}
                        />
                    </Field>
                    <Field label="Company name" error={form.errors.company_name}>
                        <input value={form.data.company_name} onChange={(e) => form.setData('company_name', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Company email" error={form.errors.company_email}>
                        <input
                            type="email"
                            value={form.data.company_email}
                            onChange={(e) => form.setData('company_email', e.target.value)}
                            className={inputCls}
                        />
                    </Field>
                    <Field label="Company phone" error={form.errors.company_phone}>
                        <input value={form.data.company_phone} onChange={(e) => form.setData('company_phone', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Tax ID" error={form.errors.tax_id}>
                        <input value={form.data.tax_id} onChange={(e) => form.setData('tax_id', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Status" error={form.errors.status}>
                        <Select
                            value={form.data.status}
                            onChange={(v) => form.setData('status', v)}
                            options={[
                                { value: 'active', label: 'Active' },
                                { value: 'inactive', label: 'Inactive' },
                            ]}
                        />
                    </Field>
                    <Field label="Company address" error={form.errors.company_address} className="sm:col-span-2">
                        <textarea
                            rows={3}
                            value={form.data.company_address}
                            onChange={(e) => form.setData('company_address', e.target.value)}
                            className={`${inputCls} h-auto py-2.5`}
                        />
                    </Field>
                    <div className="sm:col-span-2">
                        <FormActions processing={form.processing} submitLabel="Create client" cancelHref="/admin/solutions/clients" />
                    </div>
                </form>
            </FormCard>
        </PageShell>
    );
}

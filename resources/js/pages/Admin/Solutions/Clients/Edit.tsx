import { useForm } from '@inertiajs/react';
import { BackLink, DeleteButton, Field, FormActions, FormCard, PageShell, Select, inputCls } from '../_shared';

type Client = {
    id: number;
    company_name: string;
    company_email: string | null;
    company_phone: string | null;
    company_address: string | null;
    tax_id: string | null;
    status: string;
};

export default function Edit({ client }: { client: Client }) {
    const form = useForm({
        company_name: client.company_name,
        company_email: client.company_email ?? '',
        company_phone: client.company_phone ?? '',
        company_address: client.company_address ?? '',
        tax_id: client.tax_id ?? '',
        status: client.status,
    });

    return (
        <PageShell
            title={`Edit ${client.company_name}`}
            actions={
                <>
                    <BackLink href={`/admin/solutions/clients/${client.id}`} label="Client" />
                    <DeleteButton href={`/admin/solutions/clients/${client.id}`} confirmText={`Delete client "${client.company_name}"?`} />
                </>
            }
        >
            <FormCard>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.put(`/admin/solutions/clients/${client.id}`);
                    }}
                    className="grid gap-4 sm:grid-cols-2"
                >
                    <Field label="Company name" error={form.errors.company_name}>
                        <input value={form.data.company_name} onChange={(e) => form.setData('company_name', e.target.value)} className={inputCls} />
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
                    <Field label="Company address" error={form.errors.company_address} className="sm:col-span-2">
                        <textarea
                            rows={3}
                            value={form.data.company_address}
                            onChange={(e) => form.setData('company_address', e.target.value)}
                            className={`${inputCls} h-auto py-2.5`}
                        />
                    </Field>
                    <div className="sm:col-span-2">
                        <FormActions processing={form.processing} submitLabel="Save changes" cancelHref={`/admin/solutions/clients/${client.id}`} />
                    </div>
                </form>
            </FormCard>
        </PageShell>
    );
}

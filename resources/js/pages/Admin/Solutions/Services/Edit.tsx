import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { BackLink, DeleteButton, Field, FormActions, FormCard, PageShell, Select, inputCls } from '../_shared';

type Service = {
    id: number;
    category_id: number;
    title: string;
    slug: string;
    description: string | null;
    short_description: string | null;
    icon: string | null;
    features: string[] | null;
    status: string;
};

type Props = { service: Service; categories: { id: number; name: string }[] };

export default function Edit({ service, categories }: Props) {
    const [featuresText, setFeaturesText] = useState((service.features ?? []).join('\n'));
    const form = useForm({
        category_id: String(service.category_id),
        title: service.title,
        slug: service.slug,
        description: service.description ?? '',
        short_description: service.short_description ?? '',
        icon: service.icon ?? '',
        features: service.features ?? ([] as string[]),
        status: service.status,
    });

    const submit = () => {
        form.transform((data) => ({
            ...data,
            features: featuresText
                .split('\n')
                .map((f) => f.trim())
                .filter(Boolean),
        }));
        form.put(`/admin/solutions/services/${service.id}`);
    };

    return (
        <PageShell
            title={`Edit ${service.title}`}
            actions={
                <>
                    <BackLink href="/admin/solutions/services" label="Services" />
                    <DeleteButton href={`/admin/solutions/services/${service.id}`} confirmText={`Delete service "${service.title}"?`} />
                </>
            }
        >
            <FormCard>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        submit();
                    }}
                    className="grid gap-4 sm:grid-cols-2"
                >
                    <Field label="Title" error={form.errors.title}>
                        <input value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Slug" error={form.errors.slug}>
                        <input value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Category" error={form.errors.category_id}>
                        <Select
                            value={form.data.category_id}
                            onChange={(v) => form.setData('category_id', v)}
                            placeholder="Select a category…"
                            options={categories.map((c) => ({ value: c.id, label: c.name }))}
                        />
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
                    <Field label="Icon" error={form.errors.icon} hint="Icon name shown on the public site, if any.">
                        <input value={form.data.icon} onChange={(e) => form.setData('icon', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Short description" error={form.errors.short_description}>
                        <input
                            value={form.data.short_description}
                            onChange={(e) => form.setData('short_description', e.target.value)}
                            maxLength={500}
                            className={inputCls}
                        />
                    </Field>
                    <Field label="Description" error={form.errors.description} className="sm:col-span-2">
                        <textarea
                            required
                            rows={5}
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                            className={`${inputCls} h-auto py-2.5`}
                        />
                    </Field>
                    <Field
                        label="Features"
                        error={(form.errors as Record<string, string | undefined>).features}
                        hint="One feature per line."
                        className="sm:col-span-2"
                    >
                        <textarea rows={4} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} className={`${inputCls} h-auto py-2.5`} />
                    </Field>
                    <div className="sm:col-span-2">
                        <FormActions processing={form.processing} submitLabel="Save changes" cancelHref="/admin/solutions/services" />
                    </div>
                </form>
            </FormCard>
        </PageShell>
    );
}

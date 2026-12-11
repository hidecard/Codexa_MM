import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { BackLink, Field, FormActions, FormCard, PageShell, Select, inputCls, slugify } from '../_shared';

type Props = { categories: { id: number; name: string }[] };

export default function Create({ categories }: Props) {
    const [slugTouched, setSlugTouched] = useState(false);
    const [featuresText, setFeaturesText] = useState('');
    const form = useForm({
        category_id: '',
        title: '',
        slug: '',
        description: '',
        short_description: '',
        icon: '',
        features: [] as string[],
        status: 'active',
    });

    const submit = () => {
        form.transform((data) => ({
            ...data,
            features: featuresText
                .split('\n')
                .map((f) => f.trim())
                .filter(Boolean),
        }));
        form.post('/admin/solutions/services');
    };

    return (
        <PageShell title="New service" actions={<BackLink href="/admin/solutions/services" label="Services" />}>
            <FormCard>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        submit();
                    }}
                    className="grid gap-4 sm:grid-cols-2"
                >
                    <Field label="Title" error={form.errors.title}>
                        <input
                            value={form.data.title}
                            onChange={(e) => {
                                form.setData('title', e.target.value);
                                if (!slugTouched) form.setData('slug', slugify(e.target.value));
                            }}
                            className={inputCls}
                        />
                    </Field>
                    <Field label="Slug" error={form.errors.slug}>
                        <input
                            value={form.data.slug}
                            onChange={(e) => {
                                setSlugTouched(true);
                                form.setData('slug', e.target.value);
                            }}
                            className={inputCls}
                        />
                    </Field>
                    <Field
                        label="Category"
                        error={form.errors.category_id}
                        hint={categories.length === 0 ? 'Create an active service category first.' : undefined}
                    >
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
                        <FormActions processing={form.processing} submitLabel="Create service" cancelHref="/admin/solutions/services" />
                    </div>
                </form>
            </FormCard>
        </PageShell>
    );
}

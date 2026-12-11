import { useForm } from '@inertiajs/react';
import { BackLink, DeleteButton, Field, FormActions, FormCard, PageShell, inputCls } from '../../_shared';

type Category = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    position: number;
    is_active: boolean;
};

export default function Edit({ category }: { category: Category }) {
    const form = useForm({
        name: category.name,
        slug: category.slug,
        description: category.description ?? '',
        position: category.position,
        is_active: category.is_active,
    });

    return (
        <PageShell
            title={`Edit ${category.name}`}
            actions={
                <>
                    <BackLink href="/admin/solutions/services/categories" label="Categories" />
                    <DeleteButton
                        href={`/admin/solutions/services/categories/${category.id}`}
                        confirmText={`Delete category "${category.name}"? Its services will also be deleted.`}
                    />
                </>
            }
        >
            <FormCard>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.put(`/admin/solutions/services/categories/${category.id}`);
                    }}
                    className="grid gap-4 sm:grid-cols-2"
                >
                    <Field label="Name" error={form.errors.name}>
                        <input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Slug" error={form.errors.slug}>
                        <input value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Position" error={form.errors.position} hint="Lower numbers are listed first.">
                        <input
                            type="number"
                            min={0}
                            step={1}
                            value={form.data.position}
                            onChange={(e) => form.setData('position', Number(e.target.value))}
                            className={inputCls}
                        />
                    </Field>
                    <Field label="Active" error={form.errors.is_active}>
                        <label className="flex h-10 cursor-pointer items-center gap-2 text-sm font-semibold">
                            <input
                                type="checkbox"
                                checked={form.data.is_active}
                                onChange={(e) => form.setData('is_active', e.target.checked)}
                                className="size-4 accent-teal-600"
                            />
                            Visible on the public site
                        </label>
                    </Field>
                    <Field label="Description" error={form.errors.description} className="sm:col-span-2">
                        <textarea
                            rows={3}
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                            className={`${inputCls} h-auto py-2.5`}
                        />
                    </Field>
                    <div className="sm:col-span-2">
                        <FormActions processing={form.processing} submitLabel="Save changes" cancelHref="/admin/solutions/services/categories" />
                    </div>
                </form>
            </FormCard>
        </PageShell>
    );
}

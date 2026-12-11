import { useState, type FormEvent } from 'react';
import { Head, router } from '@inertiajs/react';
import { FolderOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { formatNumber } from '@/lib/format';
import { EmptyBox, LmsCard, PageIntro, Pill, btnAccentCls, btnGhostCls, inkCls, inputCls, mutedCls, Pager, type Paged } from '@/pages/Admin/Academy/_shared';
import { useTranslation } from '@/lib/i18n';

type CategoryRow = { id: number; name: string; slug: string; description: string | null; is_active: boolean; courses: number; students: number };

export default function Index({ categories }: { categories?: Paged<CategoryRow> }) {
    const { t: tp } = useTranslation();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [notice, setNotice] = useState('');

    const resetForm = () => {
        setName('');
        setDescription('');
        setEditingId(null);
    };

    const startEdit = (c: CategoryRow) => {
        setName(c.name);
        setDescription(c.description ?? '');
        setEditingId(c.id);
        setNotice('');
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        const data = { name: name.trim(), description: description.trim() || null };
        const done = () => {
            resetForm();
            setNotice(editingId ? tp('page.category_updated_notice') : tp('page.category_added_notice'));
        };
        if (editingId) {
            router.put(`/admin/academy/categories/${editingId}`, data, { preserveScroll: true, onSuccess: done });
        } else {
            router.post('/admin/academy/categories', data, { preserveScroll: true, onSuccess: done });
        }
    };

    const remove = (id: number) => {
        if (confirm(tp('page.delete_category_confirm'))) {
            router.delete(`/admin/academy/categories/${id}`, { preserveScroll: true, onSuccess: () => setNotice(tp('page.category_deleted_notice')) });
        }
    };

    return (
        <LmsShell title={tp('page.manage_categories_label')} nav="admin">
            <Head title={tp('page.manage_categories_label')} />
            <PageIntro eyebrow="ADMIN" title={tp('page.manage_categories_label')} description={tp('page.admin_categories_intro')} />

            {notice && (
                <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                    {notice}
                </div>
            )}

            <LmsCard className="mt-6 p-5">
                <h2 className={`flex items-center gap-2 text-[1.05rem] font-extrabold ${inkCls}`}>
                    <Plus className="size-5" /> {editingId ? tp('page.edit_category') : tp('page.add_new_category')}
                </h2>
                <form onSubmit={submit} className="mt-4 flex flex-wrap gap-3">
                    <input
                        aria-label={tp('page.category_name_english')}
                        className={`${inputCls} min-w-[220px] flex-1 sm:max-w-sm`}
                        placeholder={tp('page.category_name_english')}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                    <input
                        aria-label={tp('page.description_optional')}
                        className={`${inputCls} min-w-[220px] flex-1 sm:max-w-sm`}
                        placeholder={tp('page.description_optional')}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                    <button type="submit" className={btnAccentCls}>
                        {editingId ? tp('page.save_action') : tp('page.add')}
                    </button>
                    {editingId && (
                        <button type="button" className={btnGhostCls} onClick={resetForm}>
                            {tp('common.cancel')}
                        </button>
                    )}
                </form>
                <p className={`mt-3 text-[.8rem] ${mutedCls}`}>{tp('page.category_delete_rule')}</p>
            </LmsCard>

            {(categories?.data.length ?? 0) === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.no_categories_yet')} description={tp('page.add_category_hint')} />
                </div>
            ) : (
                <div className="mt-6 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                    {(categories?.data ?? []).map((c) => (
                        <LmsCard key={c.id} className="flex items-center gap-3.5 p-5">
                            <span className="grid size-11 flex-none place-items-center rounded-xl bg-teal-600/10 text-teal-700 dark:text-teal-300">
                                <FolderOpen className="size-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className={`truncate text-[.95rem] font-extrabold ${inkCls}`}>{c.name}</p>
                                    {c.is_active ? <Pill tone="teal">Active</Pill> : <Pill tone="slate">{tp('page.closed')}</Pill>}
                                </div>
                                <p className={`mt-0.5 text-[.8rem] ${mutedCls}`}>
                                    {tp('page.courses_students_count', { courses: c.courses, students: formatNumber(c.students) })}
                                </p>
                                {c.description && <p className={`mt-1 truncate text-[.8rem] ${mutedCls}`}>{c.description}</p>}
                                <div className="mt-2 flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        className={btnGhostCls}
                                        onClick={() =>
                                            router.post(
                                                `/admin/academy/categories/${c.id}/toggle`,
                                                {},
                                                {
                                                    preserveScroll: true,
                                                    onSuccess: () =>
                                                        setNotice(c.is_active ? tp('page.category_disabled_notice') : tp('page.category_enabled_notice')),
                                                },
                                            )
                                        }
                                    >
                                        {c.is_active ? tp('page.disable_action') : tp('page.open')}
                                    </button>
                                    <button type="button" className={btnGhostCls} onClick={() => startEdit(c)}>
                                        <Pencil className="size-4" /> {tp('page.edit')}
                                    </button>
                                    {c.courses === 0 && (
                                        <button type="button" className={btnGhostCls} onClick={() => remove(c.id)}>
                                            <Trash2 className="size-4" /> {tp('page.delete')}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </LmsCard>
                    ))}
                </div>
            )}
            {categories && <Pager page={categories} />}
        </LmsShell>
    );
}

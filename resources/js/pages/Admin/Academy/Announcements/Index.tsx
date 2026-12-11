import { useState, type FormEvent } from 'react';
import { Head, router } from '@inertiajs/react';
import { Megaphone, Pencil, Pin, Plus, Trash2 } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
    EmptyBox,
    LmsCard,
    PageIntro,
    Pill,
    btnAccentCls,
    btnGhostCls,
    inkCls,
    inputCls,
    labelCls,
    mutedCls,
    Pager,
    type Paged,
} from '@/pages/Admin/Academy/_shared';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type AnnouncementRow = {
    id: number;
    title: string;
    content: string;
    course_id: number;
    course_title?: string | null;
    type: string;
    type_label?: string;
    audience: string;
    audience_label?: string;
    pinned: boolean;
    date: string;
    draft?: boolean;
};
type CourseOption = { id: number; title: string };

const TYPE_OPTIONS: { value: string; labelKey?: TranslationKey; label?: string }[] = [
    { value: 'general', labelKey: 'page.general' },
    { value: 'course', labelKey: 'page.course' },
    { value: 'live', label: 'Live Class' },
    { value: 'promo', labelKey: 'page.promotion' },
    { value: 'system', labelKey: 'page.system_label' },
];

const AUDIENCE_OPTIONS: { value: string; labelKey?: TranslationKey; label?: string }[] = [
    { value: 'all', labelKey: 'page.all_students' },
    { value: 'students', labelKey: 'page.students_label' },
    { value: 'instructors', labelKey: 'page.instructors_not_seen_by_students' },
];

export default function Index({ announcements, courses = [] }: { announcements?: Paged<AnnouncementRow>; courses?: CourseOption[] }) {
    const { t: tp } = useTranslation();
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [courseId, setCourseId] = useState<number | ''>('');
    const [type, setType] = useState('general');
    const [audience, setAudience] = useState('all');
    const [pinned, setPinned] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [notice, setNotice] = useState('');

    const resetForm = () => {
        setTitle('');
        setContent('');
        setCourseId('');
        setType('general');
        setAudience('all');
        setPinned(false);
        setEditingId(null);
    };

    const startEdit = (a: AnnouncementRow) => {
        setTitle(a.title);
        setContent(a.content);
        setCourseId(a.course_id);
        setType(a.type);
        setAudience(a.audience);
        setPinned(a.pinned);
        setEditingId(a.id);
        setNotice('');
    };

    const submit = (e: FormEvent | React.MouseEvent, draft: boolean) => {
        e.preventDefault();
        if (!title.trim() || !courseId) return;
        const fields = { title: title.trim(), content: content.trim(), course_id: courseId, type, audience, is_pinned: pinned };
        const data = editingId ? fields : { ...fields, publish: !draft };
        const done = () => {
            resetForm();
            setNotice(editingId ? tp('page.announcement_updated_notice') : draft ? tp('page.saved_as_draft_notice') : tp('page.announcement_published_notice'));
        };
        if (editingId) {
            router.put(`/admin/academy/announcements/${editingId}`, data, { preserveScroll: true, onSuccess: done });
        } else {
            router.post('/admin/academy/announcements', data, { preserveScroll: true, onSuccess: done });
        }
    };

    const remove = (id: number) => {
        if (confirm(tp('page.delete_announcement_confirm'))) {
            router.delete(`/admin/academy/announcements/${id}`, { preserveScroll: true, onSuccess: () => setNotice(tp('page.announcement_deleted_notice')) });
        }
    };

    return (
        <LmsShell title={tp('page.manage_announcements_heading')} nav="admin">
            <Head title={tp('page.manage_announcements_heading')} />
            <PageIntro eyebrow="ADMIN" title={tp('page.manage_announcements_heading')} description={tp('page.admin_announcements_intro')} />

            {notice && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200"
                >
                    {notice}
                </div>
            )}

            <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
                <div className="space-y-3.5">
                    {(announcements?.data.length ?? 0) === 0 ? (
                        <EmptyBox title={tp('page.no_announcements_left')} description={tp('page.write_new_announcement_hint')} />
                    ) : (
                        (announcements?.data ?? []).map((a) => (
                            <LmsCard key={a.id} className="p-5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Megaphone className="size-4 text-teal-700 dark:text-teal-300" />
                                    <p className={`text-[.95rem] font-extrabold leading-snug ${inkCls}`}>{a.title}</p>
                                    <Pill tone="blue">{a.type_label ?? a.type}</Pill>
                                    {a.pinned && (
                                        <Pill tone="amber">
                                            <Pin className="mr-1 size-3" /> Pin
                                        </Pill>
                                    )}
                                    {a.draft && <Pill tone="slate">{tp('page.draft_badge')}</Pill>}
                                </div>
                                <p className={`mt-1 text-[.8rem] ${mutedCls}`}>
                                    {a.course_title ?? a.audience_label ?? a.audience} · {a.audience_label ?? a.audience} · {a.date}
                                </p>
                                <p className={`mt-2 text-[.88rem] leading-relaxed ${mutedCls}`}>{a.content}</p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {a.draft ? (
                                        <button
                                            type="button"
                                            className={btnGhostCls}
                                            onClick={() =>
                                                router.post(
                                                    `/admin/academy/announcements/${a.id}/publish`,
                                                    {},
                                                    { preserveScroll: true, onSuccess: () => setNotice(tp('page.announcement_published_notice')) },
                                                )
                                            }
                                        >
                                            {tp('page.publish')}
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            className={btnGhostCls}
                                            onClick={() =>
                                                router.post(
                                                    `/admin/academy/announcements/${a.id}/unpublish`,
                                                    {},
                                                    { preserveScroll: true, onSuccess: () => setNotice(tp('page.announcement_unpublished_notice')) },
                                                )
                                            }
                                        >
                                            {tp('page.unpublish')}
                                        </button>
                                    )}
                                    <button type="button" className={btnGhostCls} onClick={() => startEdit(a)}>
                                        <Pencil className="size-4" /> {tp('page.edit')}
                                    </button>
                                    <button type="button" className={btnGhostCls} onClick={() => remove(a.id)}>
                                        <Trash2 className="size-4" /> {tp('page.delete')}
                                    </button>
                                </div>
                            </LmsCard>
                        ))
                    )}
                </div>

                <LmsCard className="h-fit p-5">
                    <h2 className={`flex items-center gap-2 text-lg font-extrabold ${inkCls}`}>
                        <Plus className="size-5" /> {editingId ? tp('page.edit_announcement') : tp('page.write_new_announcement')}
                    </h2>
                    <form className="mt-4 space-y-3" onSubmit={(e) => submit(e, false)}>
                        <Input label={tp('page.title')} value={title} onChange={(e) => setTitle(e.target.value)} required />
                        <div>
                            <label htmlFor="admin-academy-announcements-1" className={labelCls}>
                                {tp('page.subject')}
                            </label>
                            <Textarea id="admin-academy-announcements-1" rows={4} value={content} onChange={(e) => setContent(e.target.value)} />
                        </div>
                        <div>
                            <label htmlFor="admin-academy-announcements-2" className={labelCls}>
                                {tp('page.course_for_announcement')}
                            </label>
                            <select
                                id="admin-academy-announcements-2"
                                className={inputCls}
                                value={courseId}
                                onChange={(e) => setCourseId(e.target.value ? Number(e.target.value) : '')}
                                required
                            >
                                <option value="">{tp('page.choose_course')}</option>
                                {courses.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label htmlFor="admin-academy-announcements-3" className={labelCls}>
                                    {tp('page.category')}
                                </label>
                                <select id="admin-academy-announcements-3" className={inputCls} value={type} onChange={(e) => setType(e.target.value)}>
                                    {TYPE_OPTIONS.map((o) => (
                                        <option key={o.value} value={o.value}>
                                            {o.labelKey ? tp(o.labelKey) : o.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="admin-academy-announcements-4" className={labelCls}>
                                    {tp('page.audience')}
                                </label>
                                <select id="admin-academy-announcements-4" className={inputCls} value={audience} onChange={(e) => setAudience(e.target.value)}>
                                    {AUDIENCE_OPTIONS.map((o) => (
                                        <option key={o.value} value={o.value}>
                                            {o.labelKey ? tp(o.labelKey) : o.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                            <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} className="size-5 accent-teal-700" />
                            {tp('page.pin_to_top')}
                        </label>
                        <button type="submit" className={`${btnAccentCls} w-full`}>
                            {editingId ? tp('page.save_action') : tp('page.publish')}
                        </button>
                        {!editingId && (
                            <button type="button" className={`${btnGhostCls} w-full`} onClick={(e) => submit(e, true)}>
                                {tp('page.save_as_draft')}
                            </button>
                        )}
                        {editingId && (
                            <button type="button" className={`${btnGhostCls} w-full`} onClick={resetForm}>
                                {tp('page.cancel_edit')}
                            </button>
                        )}
                    </form>
                </LmsCard>
            </div>
            {announcements && <Pager page={announcements} />}
        </LmsShell>
    );
}

import { useId, useState, type FormEvent } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ChevronLeft, ChevronDown, Eye, Plus, Trash2 } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Chip, LmsCard, PageIntro, Pill, btnAccentCls, btnDangerCls, btnGhostCls, inkCls, inputCls, labelCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/lib/i18n';

type Category = { id: number; name: string };
type Lesson = { id: number; title: string; content?: string | null; duration: number; position: number; type: string; is_free: boolean };
type Module = { id: number; title: string; description?: string | null; position: number; lessons: Lesson[] };
type Course = {
    id: number;
    category_id: number;
    title: string;
    slug: string;
    short_description?: string | null;
    description?: string | null;
    price: string | number;
    sale_price?: string | number | null;
    pricing_type: string;
    status: string;
    level: string;
    language: string;
    duration: number;
    modules: Module[];
};

function LessonRow({ courseId, moduleId, lesson }: { courseId: number; moduleId: number; lesson: Lesson }) {
    const { t: tp } = useTranslation();
    const uid = useId();
    const [editing, setEditing] = useState(false);
    const form = useForm({
        title: lesson.title,
        content: lesson.content ?? '',
        duration: lesson.duration,
        position: lesson.position,
        type: lesson.type,
        is_free: lesson.is_free,
    });
    const save = (e: FormEvent) => {
        e.preventDefault();
        form.put(`/instructor/courses/${courseId}/modules/${moduleId}/lessons/${lesson.id}`, { preserveScroll: true, onSuccess: () => setEditing(false) });
    };
    const del = () => {
        if (confirm(tp('page.delete_lesson_confirm')))
            router.delete(`/instructor/courses/${courseId}/modules/${moduleId}/lessons/${lesson.id}`, { preserveScroll: true });
    };
    if (!editing) {
        return (
            <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-[#1e2c52] dark:bg-[#070d1f]">
                <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-semibold ${inkCls}`}>{lesson.title}</span>
                    <Pill tone="slate">{lesson.type}</Pill>
                    {lesson.is_free && <Pill tone="teal">{tp('page.free_preview')}</Pill>}
                    <span className={mutedCls}>{tp('page.instructor_minutes_count', { count: lesson.duration })}</span>
                </div>
                <div className="flex gap-2">
                    <button
                        type="button"
                        className="font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        onClick={() => setEditing(true)}
                    >
                        {tp('page.edit')}
                    </button>
                    <button
                        type="button"
                        className="font-semibold text-rose-600 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        onClick={del}
                    >
                        {tp('page.delete')}
                    </button>
                </div>
            </li>
        );
    }
    return (
        <li className="rounded-xl border border-teal-200 bg-teal-50/40 p-3 dark:border-teal-900 dark:bg-teal-950/20">
            <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
                <Input label={tp('page.instructor_lesson_title_label')} value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} />
                <div>
                    <label htmlFor={`${uid}-field-1`} className={labelCls}>
                        {tp('page.category')}
                    </label>
                    <select id={`${uid}-field-1`} className={inputCls} value={form.data.type} onChange={(e) => form.setData('type', e.target.value)}>
                        <option value="video">Video</option>
                        <option value="text">Text</option>
                        <option value="quiz">Quiz</option>
                        <option value="assignment">Assignment</option>
                    </select>
                </div>
                <Input
                    label={tp('page.duration_minutes')}
                    type="number"
                    min={0}
                    value={form.data.duration}
                    onChange={(e) => form.setData('duration', Number(e.target.value))}
                />
                <Input
                    label={tp('page.instructor_position_label')}
                    type="number"
                    min={1}
                    value={form.data.position}
                    onChange={(e) => form.setData('position', Number(e.target.value))}
                />
                <div className="sm:col-span-2">
                    <label htmlFor={`${uid}-field-2`} className={labelCls}>
                        {tp('page.instructor_content_video_url')}
                    </label>
                    <Textarea id={`${uid}-field-2`} rows={2} value={form.data.content} onChange={(e) => form.setData('content', e.target.value)} />
                </div>
                <label className={cn('flex items-center gap-2 text-sm font-medium', mutedCls)}>
                    <input type="checkbox" checked={form.data.is_free} onChange={(e) => form.setData('is_free', e.target.checked)} />{' '}
                    {tp('page.instructor_free_preview_label')}
                </label>
                <div className="flex gap-2 sm:col-span-2">
                    <button type="submit" className={btnAccentCls} disabled={form.processing}>
                        {tp('common.save')}
                    </button>
                    <button type="button" className={btnGhostCls} onClick={() => setEditing(false)}>
                        {tp('page.instructor_cancel_action')}
                    </button>
                </div>
            </form>
        </li>
    );
}

function ModuleBlock({ courseId, module }: { courseId: number; module: Module }) {
    const { t: tp } = useTranslation();
    const uid = useId();
    const [open, setOpen] = useState(true);
    const modForm = useForm({ title: module.title, description: module.description ?? '', position: module.position });
    const lessonForm = useForm({ title: '', content: '', duration: 0, position: (module.lessons.length || 0) + 1, type: 'video', is_free: false });
    const saveModule = (e: FormEvent) => {
        e.preventDefault();
        modForm.put(`/instructor/courses/${courseId}/modules/${module.id}`, { preserveScroll: true });
    };
    const addLesson = (e: FormEvent) => {
        e.preventDefault();
        lessonForm.post(`/instructor/courses/${courseId}/modules/${module.id}/lessons`, {
            preserveScroll: true,
            onSuccess: () => lessonForm.reset('title', 'content'),
        });
    };
    const delModule = () => {
        if (confirm(tp('page.delete_module_confirm'))) router.delete(`/instructor/courses/${courseId}/modules/${module.id}`, { preserveScroll: true });
    };
    return (
        <LmsCard className="p-5">
            <div className="flex items-center justify-between gap-3">
                <button
                    aria-expanded={open}
                    type="button"
                    onClick={() => setOpen(!open)}
                    className="flex items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                >
                    <ChevronDown className={cn('size-4 transition', mutedCls, !open && '-rotate-90')} />
                    <span>
                        <span className={`block text-sm font-semibold ${mutedCls}`}>{tp('page.instructor_module_number', { position: module.position })}</span>
                        <span className={`text-lg font-extrabold ${inkCls}`}>{module.title}</span>
                    </span>
                </button>
                <button type="button" className={btnDangerCls} onClick={delModule}>
                    <Trash2 className="size-4" /> {tp('page.delete')}
                </button>
            </div>
            {open && (
                <div className="mt-4 space-y-5">
                    <form onSubmit={saveModule} className="grid gap-3 sm:grid-cols-2">
                        <Input
                            label={tp('page.instructor_module_title_label')}
                            value={modForm.data.title}
                            onChange={(e) => modForm.setData('title', e.target.value)}
                            error={modForm.errors.title}
                        />
                        <Input
                            label={tp('page.instructor_position_label')}
                            type="number"
                            min={1}
                            value={modForm.data.position}
                            onChange={(e) => modForm.setData('position', Number(e.target.value))}
                        />
                        <div className="sm:col-span-2">
                            <label htmlFor={`${uid}-field-3`} className={labelCls}>
                                {tp('page.description')}
                            </label>
                            <Textarea
                                id={`${uid}-field-3`}
                                rows={2}
                                value={modForm.data.description}
                                onChange={(e) => modForm.setData('description', e.target.value)}
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <button type="submit" className={btnAccentCls} disabled={modForm.processing}>
                                {tp('page.instructor_save_module')}
                            </button>
                        </div>
                    </form>

                    <div className="border-t border-slate-100 pt-4 dark:border-[#18264a]">
                        <p className={`text-sm font-bold ${inkCls}`}>{tp('page.instructor_lessons_count_label', { count: module.lessons.length })}</p>
                        {module.lessons.length === 0 ? (
                            <p className={`mt-2 text-sm ${mutedCls}`}>{tp('page.no_lessons_yet')}</p>
                        ) : (
                            <ul className="mt-2 space-y-2">
                                {module.lessons.map((l) => (
                                    <LessonRow key={l.id} courseId={courseId} moduleId={module.id} lesson={l} />
                                ))}
                            </ul>
                        )}
                        <form onSubmit={addLesson} className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2 dark:bg-[#12234a]">
                            <p className={`text-sm font-bold sm:col-span-2 ${inkCls}`}>{tp('page.instructor_add_new_lesson')}</p>
                            <Input
                                label={tp('page.title')}
                                value={lessonForm.data.title}
                                onChange={(e) => lessonForm.setData('title', e.target.value)}
                                error={lessonForm.errors.title}
                                required
                            />
                            <div>
                                <label htmlFor={`${uid}-field-4`} className={labelCls}>
                                    {tp('page.category')}
                                </label>
                                <select
                                    id={`${uid}-field-4`}
                                    className={inputCls}
                                    value={lessonForm.data.type}
                                    onChange={(e) => lessonForm.setData('type', e.target.value)}
                                >
                                    <option value="video">Video</option>
                                    <option value="text">Text</option>
                                    <option value="quiz">Quiz</option>
                                    <option value="assignment">Assignment</option>
                                </select>
                            </div>
                            <Input
                                label={tp('page.duration_minutes')}
                                type="number"
                                min={0}
                                value={lessonForm.data.duration}
                                onChange={(e) => lessonForm.setData('duration', Number(e.target.value))}
                            />
                            <Input
                                label={tp('page.instructor_position_label')}
                                type="number"
                                min={1}
                                value={lessonForm.data.position}
                                onChange={(e) => lessonForm.setData('position', Number(e.target.value))}
                            />
                            <div className="sm:col-span-2">
                                <label htmlFor={`${uid}-field-5`} className={labelCls}>
                                    {tp('page.instructor_content_video_url')}
                                </label>
                                <Textarea
                                    id={`${uid}-field-5`}
                                    rows={2}
                                    value={lessonForm.data.content}
                                    onChange={(e) => lessonForm.setData('content', e.target.value)}
                                />
                            </div>
                            <label className={cn('flex items-center gap-2 text-sm font-medium', mutedCls)}>
                                <input type="checkbox" checked={lessonForm.data.is_free} onChange={(e) => lessonForm.setData('is_free', e.target.checked)} />{' '}
                                {tp('page.instructor_free_preview_label')}
                            </label>
                            <div className="sm:col-span-2">
                                <button type="submit" className={btnAccentCls} disabled={lessonForm.processing}>
                                    {tp('page.add_lesson')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </LmsCard>
    );
}

export default function Edit({ course, categories = [] }: { course: Course; categories: Category[] }) {
    const { t: tp } = useTranslation();
    const [tab, setTab] = useState<'details' | 'curriculum'>('details');
    const { data, setData, put, processing, errors } = useForm({
        category_id: course.category_id,
        title: course.title,
        slug: course.slug,
        short_description: course.short_description ?? '',
        description: course.description ?? '',
        price: Number(course.price ?? 0),
        sale_price: course.sale_price ?? '',
        pricing_type: course.pricing_type,
        status: course.status,
        level: course.level,
        language: course.language ?? 'en',
        duration: course.duration ?? 0,
    });
    const moduleForm = useForm({ title: '', description: '', position: (course.modules?.length || 0) + 1 });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        put(`/instructor/courses/${course.id}`);
    };
    const addModule = (e: FormEvent) => {
        e.preventDefault();
        moduleForm.post(`/instructor/courses/${course.id}/modules`, { preserveScroll: true, onSuccess: () => moduleForm.reset('title', 'description') });
    };

    return (
        <LmsShell title={tp('page.instructor_edit_course_title')} nav="instructor">
            <Head title={tp('page.instructor_edit_named', { title: course.title })} />
            <PageIntro
                eyebrow="INSTRUCTOR"
                title={tp('page.instructor_edit_course_title')}
                description={course.title}
                actions={
                    <>
                        {course.status === 'published' ? (
                            <Pill tone="teal">PUBLISHED</Pill>
                        ) : course.status === 'archived' ? (
                            <Pill tone="slate">ARCHIVED</Pill>
                        ) : (
                            <Pill tone="amber">DRAFT</Pill>
                        )}
                        <Link href={`/courses/${course.slug}`} className={btnGhostCls}>
                            <Eye className="size-4" /> {tp('page.view')}
                        </Link>
                        <Link href="/instructor/courses" className={btnGhostCls}>
                            <ChevronLeft className="size-4" /> {tp('page.courses')}
                        </Link>
                    </>
                }
            />

            <div className="mt-6 flex flex-wrap gap-2">
                <Chip active={tab === 'details'} onClick={() => setTab('details')}>
                    {tp('page.basic_info')}
                </Chip>
                <Chip active={tab === 'curriculum'} onClick={() => setTab('curriculum')}>
                    {tp('page.instructor_curriculum_modules_count', { count: (course.modules ?? []).length })}
                </Chip>
            </div>

            {tab === 'details' && (
                <LmsCard className="mt-6 p-5 sm:p-6">
                    <form onSubmit={submit} className="grid gap-5">
                        <Input
                            label={tp('page.instructor_course_title_label')}
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            error={errors.title}
                            required
                        />
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Input label="Slug" value={data.slug} onChange={(e) => setData('slug', e.target.value)} error={errors.slug} />
                            <div>
                                <label htmlFor="instructor-courses-edit-6" className={labelCls}>
                                    Category
                                </label>
                                <select
                                    id="instructor-courses-edit-6"
                                    className={inputCls}
                                    value={data.category_id}
                                    onChange={(e) => setData('category_id', Number(e.target.value))}
                                >
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <Input
                            label={tp('page.instructor_short_description')}
                            value={data.short_description}
                            onChange={(e) => setData('short_description', e.target.value)}
                            error={errors.short_description}
                        />
                        <div>
                            <label htmlFor="instructor-courses-edit-7" className={labelCls}>
                                {tp('page.instructor_detailed_description')}
                            </label>
                            <Textarea
                                id="instructor-courses-edit-7"
                                rows={5}
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                            />
                        </div>
                        <div className="grid gap-5 sm:grid-cols-3">
                            <div>
                                <label htmlFor="instructor-courses-edit-8" className={labelCls}>
                                    {tp('page.instructor_pricing_type')}
                                </label>
                                <select
                                    id="instructor-courses-edit-8"
                                    className={inputCls}
                                    value={data.pricing_type}
                                    onChange={(e) => setData('pricing_type', e.target.value)}
                                >
                                    <option value="free">{tp('page.instructor_free_option')}</option>
                                    <option value="paid">{tp('page.instructor_paid_option')}</option>
                                    <option value="package">Package</option>
                                </select>
                            </div>
                            <Input
                                label={tp('page.price_kyat')}
                                type="number"
                                min={0}
                                value={data.price}
                                onChange={(e) => setData('price', Number(e.target.value))}
                                error={errors.price}
                            />
                            <div>
                                <label htmlFor="instructor-courses-edit-9" className={labelCls}>
                                    {tp('page.status')}
                                </label>
                                <select
                                    id="instructor-courses-edit-9"
                                    className={inputCls}
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value)}
                                >
                                    <option value="draft">Draft</option>
                                    <option value="published">Published</option>
                                    <option value="archived">Archived</option>
                                </select>
                            </div>
                        </div>
                        <div className="grid gap-5 sm:grid-cols-3">
                            <div>
                                <label htmlFor="instructor-courses-edit-10" className={labelCls}>
                                    {tp('page.level')}
                                </label>
                                <select
                                    id="instructor-courses-edit-10"
                                    className={inputCls}
                                    value={data.level}
                                    onChange={(e) => setData('level', e.target.value)}
                                >
                                    <option value="beginner">Beginner</option>
                                    <option value="intermediate">Intermediate</option>
                                    <option value="advanced">Advanced</option>
                                </select>
                            </div>
                            <Input label={tp('page.instructor_language_label')} value={data.language} onChange={(e) => setData('language', e.target.value)} />
                            <Input
                                label={tp('page.instructor_duration_hours_label')}
                                type="number"
                                min={0}
                                value={data.duration}
                                onChange={(e) => setData('duration', Number(e.target.value))}
                            />
                        </div>
                        <div>
                            <button type="submit" className={btnAccentCls} disabled={processing}>
                                {tp('page.instructor_save_changes_label')}
                            </button>
                        </div>
                    </form>
                </LmsCard>
            )}

            {tab === 'curriculum' && (
                <section className="mt-6">
                    <h2 className={`text-xl font-extrabold ${inkCls}`}>{tp('page.instructor_curriculum_label')}</h2>
                    <p className={`mt-1 text-sm ${mutedCls}`}>{tp('page.instructor_curriculum_intro')}</p>
                    <div className="mt-5 space-y-4">
                        {(course.modules ?? []).map((m) => (
                            <ModuleBlock key={m.id} courseId={course.id} module={m} />
                        ))}
                    </div>
                    <LmsCard className="mt-4 p-5">
                        <p className={`text-sm font-bold ${inkCls}`}>{tp('page.add_new_module')}</p>
                        <form onSubmit={addModule} className="mt-3 grid gap-3 sm:grid-cols-2">
                            <Input
                                label={tp('page.title')}
                                value={moduleForm.data.title}
                                onChange={(e) => moduleForm.setData('title', e.target.value)}
                                error={moduleForm.errors.title}
                                required
                            />
                            <Input
                                label={tp('page.instructor_position_label')}
                                type="number"
                                min={1}
                                value={moduleForm.data.position}
                                onChange={(e) => moduleForm.setData('position', Number(e.target.value))}
                            />
                            <div className="sm:col-span-2">
                                <label htmlFor="instructor-courses-edit-11" className={labelCls}>
                                    {tp('page.description')}
                                </label>
                                <Textarea
                                    id="instructor-courses-edit-11"
                                    rows={2}
                                    value={moduleForm.data.description}
                                    onChange={(e) => moduleForm.setData('description', e.target.value)}
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <button type="submit" className={btnAccentCls} disabled={moduleForm.processing}>
                                    <Plus className="size-4" /> {tp('page.instructor_add_module')}
                                </button>
                            </div>
                        </form>
                    </LmsCard>
                </section>
            )}
        </LmsShell>
    );
}

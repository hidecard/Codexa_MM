import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { formatKyat, formatNumber } from '@/lib/format';
import { Chip, EmptyBox, LmsCard, PageIntro, Pill, btnAccentCls, btnGhostCls, inkCls, inputCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { useTranslation } from '@/lib/i18n';

type Course = {
    id: number;
    title: string;
    slug: string;
    status: 'draft' | 'published' | 'archived';
    pricing_type: 'free' | 'paid' | 'package';
    level: string;
    price?: number | string | null;
    modules_count: number;
    enrollments_count?: number;
    updated_at?: string;
    category?: { id: number; name: string } | null;
};

function statusPill(status: Course['status']) {
    if (status === 'published') return <Pill tone="teal">PUBLISHED</Pill>;
    if (status === 'archived') return <Pill tone="slate">ARCHIVED</Pill>;
    return <Pill tone="amber">DRAFT</Pill>;
}

export default function Index({ courses = [] }: { courses: Course[] }) {
    const { t: tp } = useTranslation();
    const [query, setQuery] = useState('');
    const [tab, setTab] = useState<'all' | 'published' | 'draft' | 'archived'>('all');

    const destroy = (id: number) => {
        if (confirm(tp('page.instructor_delete_course_confirm'))) router.delete(`/instructor/courses/${id}`);
    };

    const filtered = courses.filter((c) => {
        if (tab !== 'all' && c.status !== tab) return false;
        if (query && !c.title.toLowerCase().includes(query.toLowerCase())) return false;
        return true;
    });

    return (
        <LmsShell title={tp('page.instructor_courses_title')} nav="instructor">
            <Head title={tp('page.instructor_courses_title')} />
            <PageIntro
                title={tp('page.instructor_courses_title')}
                description={tp('page.instructor_courses_intro')}
                actions={
                    <Link href="/instructor/courses/create" className={btnAccentCls}>
                        <Plus className="size-4" /> {tp('page.create_new_course')}
                    </Link>
                }
            />

            <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                    <Search className={`pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 ${mutedCls}`} />
                    <input
                        aria-label={tp('page.search_course_short')}
                        type="search"
                        className={`${inputCls} pl-9`}
                        placeholder={tp('page.search_course_placeholder')}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    <Chip active={tab === 'all'} onClick={() => setTab('all')}>
                        {tp('page.all')}
                    </Chip>
                    <Chip active={tab === 'published'} onClick={() => setTab('published')}>
                        Published
                    </Chip>
                    <Chip active={tab === 'draft'} onClick={() => setTab('draft')}>
                        Draft
                    </Chip>
                    <Chip active={tab === 'archived'} onClick={() => setTab('archived')}>
                        Archived
                    </Chip>
                </div>
                <p className={`ml-auto text-sm font-semibold ${mutedCls}`}>
                    {tp('page.instructor_courses_count_label', { count: formatNumber(filtered.length) })}
                </p>
            </div>

            {filtered.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.no_courses_short')} description={tp('page.instructor_no_courses_hint')} />
                </div>
            ) : (
                <div className="mt-6 space-y-3.5">
                    {filtered.map((course) => {
                        const price = Number(course.price ?? 0);
                        const students = course.enrollments_count ?? 0;
                        const revenue = price * students;
                        return (
                            <LmsCard key={course.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                                <div className="grid size-[92px] flex-none place-items-center rounded-xl bg-gradient-to-br from-teal-500 to-blue-600 font-mono text-xl font-bold text-white">
                                    {course.title.slice(0, 2).toUpperCase()}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className={`text-[.95rem] font-extrabold leading-snug ${inkCls}`}>{course.title}</p>
                                        {statusPill(course.status)}
                                    </div>
                                    <p className={`mt-1 text-[.8rem] ${mutedCls}`}>
                                        {course.category?.name ?? 'Uncategorized'} · {course.level}{' '}
                                        {tp('page.instructor_modules_students_meta', { modules: course.modules_count, students: formatNumber(students) })}
                                    </p>
                                    <p className={`mt-1 text-[.84rem] font-bold ${inkCls}`}>
                                        {course.pricing_type === 'free'
                                            ? tp('page.instructor_free_course')
                                            : tp('page.instructor_price_value', { price: formatKyat(price) })}
                                        {revenue > 0 && (
                                            <>
                                                {' '}
                                                {tp('page.instructor_revenue_share_meta', {
                                                    revenue: formatKyat(revenue),
                                                    share: formatKyat(Math.round(revenue * 0.5)),
                                                })}
                                            </>
                                        )}
                                    </p>
                                </div>
                                <div className="flex flex-none flex-wrap gap-2">
                                    <Link href={`/courses/${course.slug}`} className={btnGhostCls}>
                                        <Eye className="size-4" /> {tp('page.view')}
                                    </Link>
                                    <Link href={`/instructor/courses/${course.id}/edit`} className={btnGhostCls}>
                                        <Pencil className="size-4" /> {tp('page.instructor_edit_curriculum')}
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => destroy(course.id)}
                                        className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/50 dark:bg-[#0d1730] dark:hover:bg-rose-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        <Trash2 className="size-4" /> {tp('page.delete')}
                                    </button>
                                </div>
                            </LmsCard>
                        );
                    })}
                </div>
            )}
        </LmsShell>
    );
}

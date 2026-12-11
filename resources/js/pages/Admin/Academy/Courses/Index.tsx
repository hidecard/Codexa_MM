import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { Eye, Pencil, Plus, Search } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { formatKyat, formatNumber } from '@/lib/format';
import {
    Chip,
    EmptyBox,
    LmsCard,
    PageIntro,
    Pill,
    btnAccentCls,
    btnGhostCls,
    inkCls,
    inputCls,
    mutedCls,
    Pager,
    applyFilters,
    useDebouncedSearch,
    type Paged,
} from '@/pages/Admin/Academy/_shared';
import { SAMPLE_COURSES } from '@/pages/Admin/Academy/_sample';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type AdminCourse = {
    id: number;
    title: string;
    slug: string;
    status: 'draft' | 'published' | 'archived' | 'review';
    pricing_type: string;
    price: number;
    level: string;
    category?: string | null;
    instructor?: string | null;
    modules_count?: number;
    lessons_count?: number;
    enrollments_count?: number;
    rating?: number;
};

function statusPill(status: string, tp: (key: TranslationKey) => string) {
    if (status === 'published') return <Pill tone="teal">PUBLISHED</Pill>;
    if (status === 'review') return <Pill tone="violet">{tp('page.review_needed')}</Pill>;
    if (status === 'archived') return <Pill tone="slate">ARCHIVED</Pill>;
    return <Pill tone="amber">DRAFT</Pill>;
}

export default function Index({ courses, filters }: { courses?: Paged<AdminCourse>; filters?: { tab?: string; q?: string } }) {
    const { t: tp } = useTranslation();
    // SAMPLE DATA fallback (prototype): used until Admin/Academy/CourseController is wired.
    const list: AdminCourse[] =
        courses?.data ??
        SAMPLE_COURSES.map((c) => ({
            id: c.id,
            title: c.title,
            slug: c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            status: c.status,
            pricing_type: 'paid',
            price: c.price,
            level: c.level,
            category: c.cat,
            instructor: c.instructor,
            modules_count: Math.max(1, Math.round(c.lessons / 10)),
            lessons_count: c.lessons,
            enrollments_count: c.students,
            rating: c.rating,
        }));
    const [query, setQuery] = useState(filters?.q ?? '');
    const tab = (filters?.tab ?? 'all') as 'all' | 'published' | 'draft' | 'review';
    const setTab = (t: typeof tab) => applyFilters('/admin/academy/courses', { tab: t, q: query });
    useDebouncedSearch(query, filters?.q ?? '', (q) => applyFilters('/admin/academy/courses', { tab, q }));
    const [showForm, setShowForm] = useState(false);
    const [notice, setNotice] = useState('');

    const filtered = list; // tab + search filter server-side

    return (
        <LmsShell title={tp('page.manage_courses_heading')} nav="admin">
            <Head title={tp('page.manage_courses_heading')} />
            <PageIntro
                eyebrow="ADMIN"
                title={tp('page.manage_courses_heading')}
                description={tp('page.admin_courses_intro')}
                actions={
                    <button aria-expanded={showForm} type="button" className={btnAccentCls} onClick={() => setShowForm(!showForm)}>
                        <Plus className="size-4" /> {tp('page.add_new_course')}
                    </button>
                }
            />

            {notice && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200"
                >
                    {notice}
                </div>
            )}

            {showForm && (
                <LmsCard className="mt-6 p-5">
                    <h2 className={`text-[1.05rem] font-extrabold ${inkCls}`}>{tp('page.add_new_course')}</h2>
                    <p className={`mt-1 text-sm ${mutedCls}`}>{tp('page.add_course_hint')}</p>
                    <div className="mt-4 grid gap-3 sm:grid-cols-4">
                        <input aria-label={tp('page.teacher')} className={inputCls} placeholder={tp('page.course_name')} />
                        <select aria-label={tp('page.teacher')} className={inputCls}>
                            <option>Thura Aung</option>
                            <option>May Thazin</option>
                            <option>Kaung Htet Oo</option>
                            <option>Aung Khant</option>
                            <option>Su Myat Noe</option>
                            <option>Nilar Win</option>
                        </select>
                        <select aria-label={tp('page.category')} className={inputCls}>
                            <option>Web Development</option>
                            <option>Programming</option>
                            <option>Backend</option>
                            <option>Mobile</option>
                            <option>Design</option>
                            <option>Tools</option>
                        </select>
                        <input aria-label={tp('page.price_kyat')} className={inputCls} type="number" placeholder={tp('page.price_kyat')} />
                    </div>
                    <button type="button" className={`${btnAccentCls} mt-4`} onClick={() => setNotice(tp('page.add_course_no_endpoint_notice'))}>
                        {tp('page.add_as_draft')}
                    </button>
                </LmsCard>
            )}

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
                    <Chip active={tab === 'review'} onClick={() => setTab('review')}>
                        {tp('page.review_needed_chip')}
                    </Chip>
                </div>
                <p className={`ml-auto text-sm font-semibold ${mutedCls}`}>{tp('page.courses_count_label', { count: formatNumber(filtered.length) })}</p>
            </div>

            {filtered.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.no_matching_course')} description={tp('page.filter_hint')} />
                </div>
            ) : (
                <div className="mt-6 space-y-3.5">
                    {filtered.map((c) => (
                        <LmsCard key={c.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                            <div className="grid size-[92px] flex-none place-items-center rounded-xl bg-gradient-to-br from-teal-500 to-blue-600 font-mono text-xl font-bold text-white">
                                {c.title.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className={`text-[.95rem] font-extrabold leading-snug ${inkCls}`}>{c.title}</p>
                                    {statusPill(c.status, tp)}
                                </div>
                                <p className={`mt-1 text-[.8rem] ${mutedCls}`}>
                                    {c.category ?? ''} · {c.level} · {c.instructor ?? ''} ·{' '}
                                    {tp('page.lessons_students_count', { lessons: c.lessons_count ?? 0, students: formatNumber(c.enrollments_count ?? 0) })}
                                    {c.rating ? ` · Rating ${c.rating}` : ''}
                                </p>
                                <p className={`mt-1 text-[.84rem] font-bold ${inkCls}`}>
                                    {c.pricing_type === 'free' ? tp('common.free') : formatKyat(c.price)} ·{' '}
                                    {tp('page.revenue_label', { value: formatKyat(c.price * (c.enrollments_count ?? 0)) })}
                                </p>
                            </div>
                            <div className="flex flex-none flex-wrap gap-2">
                                <Link href={`/courses/${c.slug}`} className={btnGhostCls}>
                                    <Eye className="size-4" /> {tp('page.view')}
                                </Link>
                                <Link href="/admin/academy/curriculum" className={btnGhostCls}>
                                    <Pencil className="size-4" /> {tp('page.curriculum_label')}
                                </Link>
                            </div>
                        </LmsCard>
                    ))}
                </div>
            )}
            {courses && <Pager page={courses} />}
        </LmsShell>
    );
}

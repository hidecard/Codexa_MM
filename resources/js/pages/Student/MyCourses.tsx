import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { ProgressBar } from '@/components/lms/progress-bar';
import { EmptyState } from '@/components/ui/empty-state';
import { BookOpen, CheckCircle2, PlayCircle, Search } from 'lucide-react';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type Enrollment = {
    id: number;
    status: string;
    enrolled_at?: string | null;
    progress?: number;
    completed_lessons?: number;
    total_lessons?: number;
    course: { id: number; title: string; slug: string; category?: string | null; instructor?: string | null; thumbnail?: string | null };
};

type Filter = 'all' | 'active' | 'completed' | 'pending';

const FILTERS: { key: Filter; labelKey: TranslationKey }[] = [
    { key: 'all', labelKey: 'page.all' },
    { key: 'active', labelKey: 'page.learning_filter' },
    { key: 'completed', labelKey: 'page.completed_filter' },
    { key: 'pending', labelKey: 'page.waiting' },
];

export default function MyCourses({ enrollments = [] }: { enrollments?: Enrollment[] }) {
    const { t: tp } = useTranslation();
    const [filter, setFilter] = useState<Filter>('all');
    const [query, setQuery] = useState('');

    const filtered = enrollments.filter((e) => {
        if (filter === 'active' && e.status !== 'active') return false;
        if (filter === 'completed' && e.status !== 'completed') return false;
        if (filter === 'pending' && e.status !== 'pending') return false;
        if (query && !e.course.title.toLowerCase().includes(query.toLowerCase())) return false;
        return true;
    });

    return (
        <LmsShell title={tp('page.courses')} nav="student">
            <Head title="My Courses" />
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">{tp('page.my_courses_title')}</h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tp('page.enrolled_courses_count', { count: enrollments.length })}</p>
                </div>
                <Link
                    href="/courses"
                    className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-600 dark:bg-teal-600 dark:hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                >
                    {tp('page.find_more_courses')}
                </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="flex flex-wrap gap-2">
                    {FILTERS.map((f) => (
                        <button
                            aria-pressed={filter === f.key}
                            key={f.key}
                            onClick={() => setFilter(f.key)}
                            className={`rounded-full px-4 py-2 text-sm font-bold ${filter === f.key ? 'bg-teal-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-teal-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500`}
                        >
                            {tp(f.labelKey)}
                        </button>
                    ))}
                </div>
                <div className="relative ml-auto w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
                    <input
                        aria-label={tp('page.search_course_label')}
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={tp('page.search_course_ellipsis')}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                </div>
            </div>

            {filtered.length === 0 ? (
                <EmptyState
                    className="mt-8"
                    icon={<BookOpen className="size-10" />}
                    title={enrollments.length === 0 ? tp('page.no_courses_short') : tp('page.search_not_found')}
                    description={enrollments.length === 0 ? tp('page.enroll_to_start_hint') : tp('page.try_different_keyword')}
                    action={
                        <Link
                            href="/courses"
                            className="inline-flex rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            {tp('page.search_courses')}
                        </Link>
                    }
                />
            ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((e) => {
                        const progress = e.progress ?? (e.status === 'completed' ? 100 : 0);
                        return (
                            <article
                                key={e.id}
                                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        {e.course.category && (
                                            <p className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-300">{e.course.category}</p>
                                        )}
                                        <h2 className="mt-1 text-lg font-extrabold leading-snug text-slate-900 dark:text-white">{e.course.title}</h2>
                                        {e.course.instructor && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{e.course.instructor}</p>}
                                    </div>
                                    <span
                                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold capitalize ${e.status === 'completed' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' : e.status === 'active' ? 'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'}`}
                                    >
                                        {e.status}
                                    </span>
                                </div>
                                <div className="mt-4">
                                    <ProgressBar value={progress} tone="teal" />
                                </div>
                                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                    {e.completed_lessons !== undefined && e.total_lessons !== undefined
                                        ? tp('page.lessons_progress', { completed: e.completed_lessons, total: e.total_lessons, progress })
                                        : tp('page.percent_complete', { progress })}
                                    {e.enrolled_at ? tp('page.enrolled_on_suffix', { date: e.enrolled_at }) : ''}
                                </p>
                                <div className="mt-5 flex flex-wrap gap-2">
                                    {e.status === 'active' || e.status === 'completed' ? (
                                        <Link
                                            href={`/student/courses/${e.course.id}/learn`}
                                            className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm font-bold text-white hover:bg-teal-600 dark:bg-teal-600 dark:hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                        >
                                            <PlayCircle className="size-4" />{' '}
                                            {e.status === 'completed' ? tp('page.review_again_label') : tp('page.continue_learning_label')}
                                        </Link>
                                    ) : (
                                        <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-500 dark:bg-slate-800">
                                            {tp('page.waiting_payment_confirmation')}
                                        </span>
                                    )}
                                    <Link
                                        href={`/courses/${e.course.slug}`}
                                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        {tp('page.details')}
                                    </Link>
                                    {e.status === 'completed' && (
                                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                                            <CheckCircle2 className="size-4" /> {tp('page.finished')}
                                        </span>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </LmsShell>
    );
}

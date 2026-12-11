import { Head, Link } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Bell } from 'lucide-react';
import { Pager, applyFilters, type Paged } from '@/components/shared/pager';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type Announcement = {
    id: number;
    title: string;
    content: string;
    published_at: string;
    category: string;
    audience: string;
    pinned: boolean;
    course?: { id: number; title: string; slug: string } | null;
};

type Filter = 'all' | 'pinned' | 'general' | 'schedule' | 'assignment' | 'exam';

const FILTERS: { key: Filter; labelKey?: TranslationKey; label?: string }[] = [
    { key: 'all', labelKey: 'page.all' },
    { key: 'pinned', labelKey: 'page.pinned_label' },
    { key: 'general', labelKey: 'page.policy_label' },
    { key: 'schedule', labelKey: 'page.timetable_label' },
    { key: 'assignment', label: 'Assignment' },
    { key: 'exam', labelKey: 'page.exam_label' },
];

const typeLabel = (t: string, tp: (key: TranslationKey) => string) => {
    switch (t) {
        case 'general':
            return tp('page.policy_label');
        case 'schedule':
            return tp('page.timetable_label');
        case 'assignment':
            return 'Assignment';
        case 'exam':
            return tp('page.exam_label');
        default:
            return t;
    }
};

export default function Index({ announcements, filters }: { announcements?: Paged<Announcement>; filters?: { filter?: string } }) {
    const { t: tp } = useTranslation();
    const filter = (filters?.filter ?? 'all') as Filter;
    const setFilter = (f: Filter) => applyFilters('/student/announcements', { filter: f });
    const filtered = announcements?.data ?? []; // filter applies server-side

    return (
        <LmsShell title="Announcements" nav="student">
            <Head title="Announcements" />
            <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Announcements</h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tp('page.course_announcements')}</p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
                {FILTERS.map((f) => (
                    <button
                        aria-pressed={filter === f.key}
                        key={f.key}
                        onClick={() => setFilter(f.key)}
                        className={`rounded-full px-4 py-2 text-sm font-bold ${filter === f.key ? 'bg-teal-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-teal-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500`}
                    >
                        {f.labelKey ? tp(f.labelKey) : f.label}
                    </button>
                ))}
            </div>

            {filtered.length === 0 ? (
                <EmptyState
                    className="mt-8"
                    icon={<Bell className="size-10" />}
                    title={(announcements?.total ?? 0) === 0 ? tp('page.no_announcements_yet') : tp('page.no_announcements_in_category')}
                    description={tp('page.announcements_empty_hint')}
                />
            ) : (
                <ul className="mt-6 divide-y divide-slate-200 dark:divide-slate-800">
                    {filtered.map((a) => (
                        <li key={a.id} className="py-4">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="flex items-start gap-3">
                                    {a.pinned && <Bell className="size-5 shrink-0 mt-0.5 text-amber-500" />}
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{a.title}</h2>
                                            {a.pinned && <Badge variant="outline">{tp('page.pinned_label')}</Badge>}
                                            <Badge variant="secondary">{typeLabel(a.category, tp)}</Badge>
                                        </div>
                                        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                                            {a.course?.title && (
                                                <Link
                                                    href={`/courses/${a.course.slug}`}
                                                    className="font-semibold text-teal-600 dark:text-teal-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                                >
                                                    {a.course.title}
                                                </Link>
                                            )}{' '}
                                            · {new Date(a.published_at).toLocaleDateString('my-MM', { year: 'numeric', month: 'long', day: 'numeric' })}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <p className="mt-3 whitespace-pre-wrap text-slate-700 dark:text-slate-200">{a.content}</p>
                        </li>
                    ))}
                </ul>
            )}
            {announcements && <Pager page={announcements} />}
        </LmsShell>
    );
}

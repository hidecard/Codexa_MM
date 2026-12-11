import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { Code2, Download, FileText, FolderDown, Presentation, Search, Zap } from 'lucide-react';
import { Pager, applyFilters, useDebouncedSearch, type Paged } from '@/components/shared/pager';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type Resource = {
    id: number;
    type: 'slides' | 'code' | 'cheat' | 'worksheet';
    label: string;
    title: string;
    course: string;
    courseId: number;
    size: string;
    meta: string;
};
type Props = { resources: Paged<Resource>; filters?: { tab?: string; q?: string } };

const TYPE_STYLE: Record<Resource['type'], { icon: typeof FileText; bg: string; text: string }> = {
    slides: { icon: Presentation, bg: 'bg-indigo-50 dark:bg-indigo-900/30', text: 'text-indigo-600 dark:text-indigo-300' },
    code: { icon: Code2, bg: 'bg-teal-50 dark:bg-teal-900/30', text: 'text-teal-600 dark:text-teal-300' },
    cheat: { icon: Zap, bg: 'bg-amber-50 dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-300' },
    worksheet: { icon: FileText, bg: 'bg-pink-50 dark:bg-pink-900/30', text: 'text-pink-600 dark:text-pink-300' },
};

const TABS: { key: 'all' | Resource['type']; labelKey?: TranslationKey; label?: string }[] = [
    { key: 'all', labelKey: 'page.all' },
    { key: 'slides', label: 'Slides' },
    { key: 'code', label: 'Starter Code' },
    { key: 'cheat', label: 'Cheat Sheet' },
    { key: 'worksheet', label: 'Worksheet' },
];

export default function Index({ resources, filters }: Props) {
    const { t: tp } = useTranslation();
    const list = resources.data;
    const tab = (filters?.tab ?? 'all') as 'all' | Resource['type'];
    const setTab = (t: typeof tab) => applyFilters('/student/resources', { tab: t, q: query });
    const [query, setQuery] = useState(filters?.q ?? '');
    useDebouncedSearch(query, filters?.q ?? '', (q) => applyFilters('/student/resources', { tab, q }));

    const filtered = list; // tab + search filter server-side

    return (
        <LmsShell title={tp('page.resources_title')} nav="student">
            <Head title="Resources" />
            <div>
                <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                    <FolderDown className="size-7 text-teal-600 dark:text-teal-300" /> {tp('page.resources_title')}
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tp('page.resources_count_intro', { count: list.length })}</p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="flex flex-wrap gap-2">
                    {TABS.map((t) => (
                        <button
                            aria-pressed={tab === t.key}
                            key={t.key}
                            onClick={() => setTab(t.key)}
                            className={`rounded-full px-4 py-2 text-sm font-bold ${tab === t.key ? 'bg-teal-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-teal-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500`}
                        >
                            {t.labelKey ? tp(t.labelKey) : t.label}
                        </button>
                    ))}
                </div>
                <div className="relative ml-auto w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
                    <input
                        aria-label={tp('page.search_resources_label')}
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={tp('page.search_resources_placeholder')}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((r) => {
                    const st = TYPE_STYLE[r.type];
                    const Icon = st.icon;
                    return (
                        <article key={r.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-start justify-between gap-3">
                                <span className={`grid size-12 place-items-center rounded-2xl ${st.bg} ${st.text}`}>
                                    <Icon className="size-5" />
                                </span>
                                <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${st.bg} ${st.text}`}>{r.label}</span>
                            </div>
                            <h2 className="mt-3.5 font-extrabold leading-snug text-slate-900 dark:text-white">{r.title}</h2>
                            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{r.course}</p>
                            <p className="mt-2.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                {r.meta} · {r.size}
                            </p>
                            <div className="mt-auto flex gap-2.5 pt-4">
                                <a
                                    href={`/student/resources/${r.id}/download`}
                                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                >
                                    <Download className="size-4" /> {tp('page.download_label')}
                                </a>
                                <Link
                                    href={`/student/courses/${r.courseId}/learn`}
                                    className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                >
                                    {tp('page.course')}
                                </Link>
                            </div>
                        </article>
                    );
                })}
            </div>
            {filtered.length === 0 && (
                <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                    {tp('page.no_resources_found')}
                </p>
            )}
            <Pager page={resources} />
        </LmsShell>
    );
}

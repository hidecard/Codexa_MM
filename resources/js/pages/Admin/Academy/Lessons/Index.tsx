import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { FileText, Play, Search } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { formatNumber } from '@/lib/format';
import {
    Chip,
    EmptyBox,
    LmsCard,
    PageIntro,
    Pill,
    inkCls,
    inputCls,
    mutedCls,
    Pager,
    applyFilters,
    useDebouncedSearch,
    type Paged,
} from '@/pages/Admin/Academy/_shared';
import { useTranslation } from '@/lib/i18n';

type LessonRow = { id: number; title: string; course: string; module: string; type: string; duration: number; is_free: boolean };

function typeIcon(type: string) {
    if (type === 'video') return <Play className="size-5" />;
    return <FileText className="size-5" />;
}

export default function Index({
    lessons,
    filters,
    totalMinutes = 0,
}: {
    lessons?: Paged<LessonRow>;
    filters?: { type?: string; q?: string };
    totalMinutes?: number;
}) {
    const { t: tp } = useTranslation();
    const list = lessons?.data ?? [];
    const [query, setQuery] = useState(filters?.q ?? '');
    const type = (filters?.type ?? 'all') as 'all' | 'video' | 'text' | 'quiz' | 'assignment';
    const setType = (t: typeof type) => applyFilters('/admin/academy/lessons', { type: t, q: query });
    useDebouncedSearch(query, filters?.q ?? '', (q) => applyFilters('/admin/academy/lessons', { type, q }));

    const filtered = list; // type + search filter server-side

    return (
        <LmsShell title={tp('page.manage_lessons_label')} nav="admin">
            <Head title={tp('page.manage_lessons_label')} />
            <PageIntro
                eyebrow="ADMIN"
                title={tp('page.manage_lessons_label')}
                description={tp('page.admin_lessons_intro', { count: formatNumber(totalMinutes) })}
            />

            <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                    <Search className={`pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 ${mutedCls}`} />
                    <input
                        aria-label={tp('page.search_lessons')}
                        type="search"
                        className={`${inputCls} pl-9`}
                        placeholder={tp('page.search_lessons_placeholder')}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    <Chip active={type === 'all'} onClick={() => setType('all')}>
                        {tp('page.all')}
                    </Chip>
                    <Chip active={type === 'video'} onClick={() => setType('video')}>
                        Video
                    </Chip>
                    <Chip active={type === 'text'} onClick={() => setType('text')}>
                        Text
                    </Chip>
                    <Chip active={type === 'quiz'} onClick={() => setType('quiz')}>
                        Quiz
                    </Chip>
                    <Chip active={type === 'assignment'} onClick={() => setType('assignment')}>
                        Assignment
                    </Chip>
                </div>
                <p className={`ml-auto text-sm font-semibold ${mutedCls}`}>
                    {tp('page.lessons_total_count', { count: formatNumber(lessons?.total ?? filtered.length) })}
                </p>
            </div>

            {filtered.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.no_matching_lesson')} description={tp('page.filter_hint')} />
                </div>
            ) : (
                <div className="mt-6 space-y-3.5">
                    {filtered.map((l) => (
                        <LmsCard key={l.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                            <span className="grid size-11 flex-none place-items-center rounded-xl bg-teal-600/10 text-teal-700 dark:text-teal-300">
                                {typeIcon(l.type)}
                            </span>
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className={`text-[.95rem] font-extrabold ${inkCls}`}>{l.title}</p>
                                    <Pill tone="slate">{l.type}</Pill>
                                    {l.is_free && <Pill tone="teal">{tp('page.free_preview')}</Pill>}
                                </div>
                                <p className={`mt-0.5 text-[.8rem] ${mutedCls}`}>
                                    {l.course} · {l.module} · {tp('page.minutes_suffix', { count: l.duration })}
                                </p>
                            </div>
                        </LmsCard>
                    ))}
                </div>
            )}
            {lessons && <Pager page={lessons} />}
        </LmsShell>
    );
}

import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { BookOpen, Search } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { formatNumber } from '@/lib/format';
import {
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

type ModuleRow = { id: number; title: string; course: string; position: number; lessons_count: number; description: string | null };

export default function Index({
    modules,
    courses = [],
    filters,
}: {
    modules?: Paged<ModuleRow>;
    courses?: { id: number; title: string }[];
    filters?: { course_id?: number | null; q?: string };
}) {
    const { t: tp } = useTranslation();
    const list = modules?.data ?? [];
    const [query, setQuery] = useState(filters?.q ?? '');
    const course = filters?.course_id ? String(filters.course_id) : 'all';
    const setCourse = (v: string) => applyFilters('/admin/academy/modules', { course_id: v === 'all' ? undefined : v, q: query });
    useDebouncedSearch(query, filters?.q ?? '', (q) => applyFilters('/admin/academy/modules', { course_id: course === 'all' ? undefined : course, q }));

    const filtered = list; // course + search filter server-side

    return (
        <LmsShell title={tp('page.manage_modules_label')} nav="admin">
            <Head title={tp('page.manage_modules_label')} />
            <PageIntro eyebrow="ADMIN" title={tp('page.manage_modules_label')} description={tp('page.admin_modules_intro')} />

            <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                    <Search className={`pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 ${mutedCls}`} />
                    <input
                        aria-label={tp('page.filter_by_course')}
                        className={`${inputCls} pl-9`}
                        placeholder={tp('page.search_modules_placeholder')}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
                <select aria-label={tp('page.filter_by_course')} className={`${inputCls} w-64`} value={course} onChange={(e) => setCourse(e.target.value)}>
                    <option value="all">{tp('page.all_courses')}</option>
                    {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.title}
                        </option>
                    ))}
                </select>
                <p className={`ml-auto text-sm font-semibold ${mutedCls}`}>
                    {tp('page.modules_total_count', { count: formatNumber(modules?.total ?? filtered.length) })}
                </p>
            </div>

            {filtered.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.no_matching_module')} description={tp('page.filter_hint')} />
                </div>
            ) : (
                <div className="mt-6 space-y-3.5">
                    {filtered.map((m) => (
                        <LmsCard key={m.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                            <span className="grid size-11 flex-none place-items-center rounded-xl bg-teal-600/10 text-teal-700 dark:text-teal-300">
                                <BookOpen className="size-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className={`text-[.95rem] font-extrabold ${inkCls}`}>{m.title}</p>
                                    <Pill tone="slate">{tp('page.module_position', { position: m.position })}</Pill>
                                </div>
                                <p className={`mt-0.5 text-[.8rem] ${mutedCls}`}>
                                    {m.course} · {tp('page.module_lessons_count', { count: m.lessons_count })}
                                </p>
                                {m.description && <p className={`mt-1 text-[.84rem] leading-relaxed ${mutedCls}`}>{m.description}</p>}
                            </div>
                        </LmsCard>
                    ))}
                </div>
            )}
            {modules && <Pager page={modules} />}
        </LmsShell>
    );
}

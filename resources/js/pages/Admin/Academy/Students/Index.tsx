import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Award, Download, Search, Users } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { ProgressBar } from '@/components/lms/progress-bar';
import { formatNumber } from '@/lib/format';
import {
    Avatar,
    Chip,
    EmptyBox,
    LmsCard,
    PageIntro,
    Pager,
    Pill,
    btnGhostCls,
    inkCls,
    inputCls,
    mutedCls,
    type Paged,
    applyFilters,
    useDebouncedSearch,
} from '@/pages/Admin/Academy/_shared';
import { SAMPLE_STUDENTS } from '@/pages/Admin/Academy/_sample';
import { useTranslation } from '@/lib/i18n';

type AdminStudent = {
    id: number;
    name: string;
    init: string;
    col: string;
    email?: string;
    city: string;
    courses: number;
    xp: number;
    prog: number;
    plan: 'pro' | 'free';
    active: string;
    status: 'active' | 'inactive';
};

const COLS = ['#ec4899', '#0ea892', '#6366f1', '#f59e0b', '#38bdf8', '#22c55e', '#8b5cf6', '#f43f5e', '#eab308', '#14b8a6'];

export default function Index({
    students,
    total,
    filters,
    proCount = 0,
}: {
    students?: Paged<AdminStudent>;
    total?: number;
    filters?: { tab?: string; q?: string };
    proCount?: number;
}) {
    const { t: tp } = useTranslation();
    // SAMPLE DATA fallback (prototype): used until Admin/Academy/StudentController is wired.
    const list: AdminStudent[] = students?.data ?? SAMPLE_STUDENTS.map((s, i) => ({ id: i + 1, ...s }));
    const [query, setQuery] = useState(filters?.q ?? '');
    const tab = (filters?.tab ?? 'all') as 'all' | 'pro' | 'free' | 'inactive';
    const setTab = (t: typeof tab) => applyFilters('/admin/academy/students', { tab: t, q: query });
    useDebouncedSearch(query, filters?.q ?? '', (q) => applyFilters('/admin/academy/students', { tab, q }));

    const filtered = list; // tab + search filter server-side

    return (
        <LmsShell title={tp('page.manage_students_heading')} nav="admin">
            <Head title={tp('page.manage_students_heading')} />
            <PageIntro
                eyebrow="ADMIN"
                title={tp('page.manage_students_heading')}
                description={tp('page.admin_students_intro', { count: formatNumber(total ?? 4280) })}
                actions={
                    <button type="button" className={btnGhostCls}>
                        <Download className="size-4" /> {tp('page.download_student_list')}
                    </button>
                }
            />

            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
                <StatCard
                    label={tp('page.total_students')}
                    value={formatNumber(total ?? 4280)}
                    sub={tp('page.new_this_month_count', { count: 386 })}
                    icon={Users}
                    tone="blue"
                />
                <StatCard
                    label={tp('page.pro_plan_users')}
                    value={formatNumber(1140)}
                    sub={tp('page.percent_of_total', { percent: 27 })}
                    icon={Award}
                    tone="purple"
                />
                <StatCard label={tp('page.active_today')} value="312" sub={tp('page.visited_last_24h')} icon={Users} tone="teal" />
                <StatCard
                    label={tp('page.certificates_issued')}
                    value={formatNumber(1862)}
                    sub={tp('page.new_certificates_this_month', { count: 96 })}
                    icon={Award}
                    tone="amber"
                />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                    <Search className={`pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 ${mutedCls}`} />
                    <input
                        aria-label={tp('page.search_students')}
                        type="search"
                        className={`${inputCls} pl-9`}
                        placeholder={tp('page.search_students_placeholder')}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    <Chip active={tab === 'all'} onClick={() => setTab('all')}>
                        {tp('page.all')}
                    </Chip>
                    <Chip active={tab === 'pro'} onClick={() => setTab('pro')}>
                        Pro Plan
                    </Chip>
                    <Chip active={tab === 'free'} onClick={() => setTab('free')}>
                        Free
                    </Chip>
                    <Chip active={tab === 'inactive'} onClick={() => setTab('inactive')}>
                        {tp('page.inactive_status')}
                    </Chip>
                </div>
                <p className={`ml-auto text-sm font-semibold ${mutedCls}`}>
                    {tp('page.showing_students_pro', { total: total ?? filtered.length, pro: proCount })}
                </p>
            </div>

            {filtered.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.no_matching_student')} description={tp('page.search_different_name_hint')} />
                </div>
            ) : (
                <div className="mt-6 space-y-3.5">
                    {filtered.map((s) => (
                        <LmsCard key={s.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                            <Avatar init={s.init} color={s.col || COLS[s.id % COLS.length]} size="lg" />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className={`text-[.95rem] font-extrabold ${inkCls}`}>{s.name}</p>
                                    {s.plan === 'pro' ? <Pill tone="violet">PRO</Pill> : <Pill tone="slate">FREE</Pill>}
                                    {s.status === 'inactive' && <Pill tone="amber">{tp('page.inactive_status')}</Pill>}
                                </div>
                                <p className={`mt-0.5 text-[.8rem] ${mutedCls}`}>
                                    {s.city} · {tp('page.student_meta', { courses: s.courses, xp: formatNumber(s.xp), active: s.active })}
                                    {s.email ? ` · ${s.email}` : ''}
                                </p>
                                <div className="mt-2 flex items-center gap-3">
                                    <div className="max-w-xs flex-1">
                                        <ProgressBar value={s.prog} />
                                    </div>
                                    <span className={`text-[.8rem] font-extrabold ${inkCls}`}>{s.prog}%</span>
                                </div>
                            </div>
                        </LmsCard>
                    ))}
                </div>
            )}
            {students && <Pager page={students} />}
        </LmsShell>
    );
}

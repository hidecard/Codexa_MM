import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Search, UserCheck } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { formatDate, formatKyat, formatNumber } from '@/lib/format';
import {
    Avatar,
    Chip,
    EmptyBox,
    LmsCard,
    PageIntro,
    Pager,
    Pill,
    inkCls,
    inputCls,
    mutedCls,
    type Paged,
    applyFilters,
    useDebouncedSearch,
} from '@/pages/Admin/Academy/_shared';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

// SAMPLE DATA fallback (prototype style): used until Admin/Academy/EnrollmentController is wired.
const SAMPLE_ENROLLMENTS = [
    {
        id: 1,
        student: 'May Thandar',
        init: 'MT',
        col: '#ec4899',
        course: 'React.js Complete Course',
        status: 'active',
        price: 95000,
        enrolled_at: '2026-11-20',
        completed_at: null,
    },
    {
        id: 2,
        student: 'Kaung Htet',
        init: 'KH',
        col: '#0ea892',
        course: 'HTML & CSS Foundations',
        status: 'active',
        price: 45000,
        enrolled_at: '2026-11-18',
        completed_at: null,
    },
    {
        id: 3,
        student: 'Thiri Nanda',
        init: 'TN',
        col: '#6366f1',
        course: 'Python for Beginners',
        status: 'completed',
        price: 50000,
        enrolled_at: '2026-10-05',
        completed_at: '2026-11-15',
    },
    {
        id: 4,
        student: 'Zaw Lin Htet',
        init: 'ZL',
        col: '#f59e0b',
        course: 'JavaScript Deep Dive',
        status: 'active',
        price: 75000,
        enrolled_at: '2026-11-12',
        completed_at: null,
    },
    {
        id: 5,
        student: 'Su Myat Noe',
        init: 'SM',
        col: '#22c55e',
        course: 'UI/UX Design with Figma',
        status: 'completed',
        price: 40000,
        enrolled_at: '2026-09-20',
        completed_at: '2026-11-10',
    },
    {
        id: 6,
        student: 'Aung Khant Min',
        init: 'AK',
        col: '#38bdf8',
        course: 'PHP & Laravel Framework',
        status: 'active',
        price: 85000,
        enrolled_at: '2026-11-21',
        completed_at: null,
    },
    {
        id: 7,
        student: 'Ei Mon Kyaw',
        init: 'EM',
        col: '#f43f5e',
        course: 'Flutter Mobile Development',
        status: 'cancelled',
        price: 90000,
        enrolled_at: '2026-10-28',
        completed_at: null,
    },
    {
        id: 8,
        student: 'Phyo Min Khant',
        init: 'PM',
        col: '#eab308',
        course: 'Git, GitHub & Team Workflow',
        status: 'active',
        price: 25000,
        enrolled_at: '2026-11-19',
        completed_at: null,
    },
];

type EnrollmentRow = (typeof SAMPLE_ENROLLMENTS)[number];

function statusPill(status: string, tp: (key: TranslationKey) => string) {
    if (status === 'completed') return <Pill tone="teal">{tp('page.completed')}</Pill>;
    if (status === 'cancelled') return <Pill tone="rose">{tp('page.cancelled_status')}</Pill>;
    return <Pill tone="blue">{tp('page.enrolled_status')}</Pill>;
}

export default function Index({ enrollments, filters }: { enrollments?: Paged<EnrollmentRow>; filters?: { tab?: string; q?: string } }) {
    const { t: tp } = useTranslation();
    const list = enrollments?.data ?? SAMPLE_ENROLLMENTS;
    const [query, setQuery] = useState(filters?.q ?? '');
    const tab = (filters?.tab ?? 'all') as 'all' | 'active' | 'completed' | 'cancelled';
    const setTab = (t: typeof tab) => applyFilters('/admin/academy/enrollments', { tab: t, q: query });
    useDebouncedSearch(query, filters?.q ?? '', (q) => applyFilters('/admin/academy/enrollments', { tab, q }));

    const filtered = list; // tab + search filter server-side

    return (
        <LmsShell title={tp('page.enrollments_heading')} nav="admin">
            <Head title={tp('page.enrollments_heading')} />
            <PageIntro eyebrow="ADMIN" title={tp('page.enrollments_heading')} description={tp('page.admin_enrollments_intro')} />

            <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                    <Search className={`pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 ${mutedCls}`} />
                    <input
                        aria-label={tp('page.search_student_course')}
                        type="search"
                        className={`${inputCls} pl-9`}
                        placeholder={tp('page.search_student_course_placeholder')}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    <Chip active={tab === 'all'} onClick={() => setTab('all')}>
                        {tp('page.all')}
                    </Chip>
                    <Chip active={tab === 'active'} onClick={() => setTab('active')}>
                        {tp('page.enrolled_status')}
                    </Chip>
                    <Chip active={tab === 'completed'} onClick={() => setTab('completed')}>
                        {tp('page.completed')}
                    </Chip>
                    <Chip active={tab === 'cancelled'} onClick={() => setTab('cancelled')}>
                        {tp('page.cancelled_status')}
                    </Chip>
                </div>
                <p className={`ml-auto text-sm font-semibold ${mutedCls}`}>{tp('page.enrollments_count', { count: formatNumber(filtered.length) })}</p>
            </div>

            {filtered.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.no_matching_enrollment')} description={tp('page.filter_hint')} />
                </div>
            ) : (
                <div className="mt-6 space-y-3.5">
                    {filtered.map((e) => (
                        <LmsCard key={e.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                            <Avatar init={e.init} color={e.col} size="lg" />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className={`text-[.95rem] font-extrabold ${inkCls}`}>{e.student}</p>
                                    {statusPill(e.status, tp)}
                                </div>
                                <p className={`mt-0.5 text-[.8rem] ${mutedCls}`}>
                                    {e.course} · {tp('page.enrolled_date', { date: formatDate(e.enrolled_at) })}
                                    {e.completed_at ? ` · ${tp('page.completed_date', { date: formatDate(e.completed_at) })}` : ''}
                                </p>
                            </div>
                            <span className={`flex items-center gap-1.5 text-[.9rem] font-extrabold ${inkCls}`}>
                                <UserCheck className="size-4 text-teal-700 dark:text-teal-300" /> {formatKyat(e.price)}
                            </span>
                        </LmsCard>
                    ))}
                </div>
            )}
            {enrollments && <Pager page={enrollments} />}
        </LmsShell>
    );
}

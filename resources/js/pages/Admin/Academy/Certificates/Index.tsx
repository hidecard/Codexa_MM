import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Award, Download, Search } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { formatDate, formatNumber } from '@/lib/format';
import {
    Avatar,
    Chip,
    EmptyBox,
    LmsCard,
    PageIntro,
    Pill,
    btnGhostCls,
    inkCls,
    inputCls,
    mutedCls,
    Pager,
    applyFilters,
    useDebouncedSearch,
    type Paged,
} from '@/pages/Admin/Academy/_shared';
import { useTranslation } from '@/lib/i18n';

// SAMPLE DATA fallback (prototype style): used until Admin/Academy/CertificateController is wired.
const SAMPLE_CERTS = [
    {
        id: 1,
        number: 'CMM-2026-0182',
        student: 'Su Su Win',
        init: 'SW',
        col: '#22c55e',
        course: 'HTML & CSS Foundations',
        issued_at: '2026-11-19',
        verified: true,
    },
    {
        id: 2,
        number: 'CMM-2026-0179',
        student: 'Thiri Nanda',
        init: 'TN',
        col: '#6366f1',
        course: 'Python for Beginners',
        issued_at: '2026-11-15',
        verified: true,
    },
    {
        id: 3,
        number: 'CMM-2026-0174',
        student: 'Su Myat Noe',
        init: 'SM',
        col: '#22c55e',
        course: 'UI/UX Design with Figma',
        issued_at: '2026-11-10',
        verified: true,
    },
    {
        id: 4,
        number: 'CMM-2026-0168',
        student: 'Kaung Htet',
        init: 'KH',
        col: '#0ea892',
        course: 'Git, GitHub & Team Workflow',
        issued_at: '2026-11-08',
        verified: true,
    },
    {
        id: 5,
        number: 'CMM-2026-0155',
        student: 'May Thandar',
        init: 'MT',
        col: '#ec4899',
        course: 'React.js Complete Course',
        issued_at: '2026-11-02',
        verified: false,
    },
];

type CertRow = (typeof SAMPLE_CERTS)[number];

export default function Index({ certificates, filters }: { certificates?: Paged<CertRow>; filters?: { tab?: string; q?: string } }) {
    const { t: tp } = useTranslation();
    const list = certificates?.data ?? SAMPLE_CERTS;
    const [query, setQuery] = useState(filters?.q ?? '');
    const tab = (filters?.tab ?? 'all') as 'all' | 'verified' | 'unverified';
    const setTab = (t: typeof tab) => applyFilters('/admin/academy/certificates', { tab: t, q: query });
    useDebouncedSearch(query, filters?.q ?? '', (q) => applyFilters('/admin/academy/certificates', { tab, q }));

    const filtered = list; // tab + search filter server-side

    return (
        <LmsShell title={tp('page.manage_certificates_heading')} nav="admin">
            <Head title={tp('page.manage_certificates_heading')} />
            <PageIntro eyebrow="ADMIN" title={tp('page.manage_certificates_heading')} description={tp('page.admin_certificates_intro')} />

            <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                    <Search className={`pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 ${mutedCls}`} />
                    <input
                        aria-label={tp('page.search_student_course_number')}
                        type="search"
                        className={`${inputCls} pl-9`}
                        placeholder={tp('page.search_student_course_number_placeholder')}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    <Chip active={tab === 'all'} onClick={() => setTab('all')}>
                        {tp('page.all')}
                    </Chip>
                    <Chip active={tab === 'verified'} onClick={() => setTab('verified')}>
                        {tp('page.approved')}
                    </Chip>
                    <Chip active={tab === 'unverified'} onClick={() => setTab('unverified')}>
                        {tp('page.not_verified_yet')}
                    </Chip>
                </div>
                <p className={`ml-auto text-sm font-semibold ${mutedCls}`}>
                    {tp('page.certificates_count', { count: formatNumber(certificates?.total ?? filtered.length) })}
                </p>
            </div>

            {filtered.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.no_matching_certificate')} description={tp('page.filter_hint')} />
                </div>
            ) : (
                <div className="mt-6 space-y-3.5">
                    {filtered.map((c) => (
                        <LmsCard key={c.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                            <Avatar init={c.init} color={c.col} size="lg" />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className={`text-[.95rem] font-extrabold ${inkCls}`}>{c.student}</p>
                                    {c.verified ? <Pill tone="teal">{tp('page.approved')}</Pill> : <Pill tone="amber">{tp('page.not_verified_yet')}</Pill>}
                                </div>
                                <p className={`mt-0.5 text-[.8rem] ${mutedCls}`}>
                                    {c.course} · {c.number} · {tp('page.issued_date', { date: formatDate(c.issued_at) })}
                                </p>
                            </div>
                            <div className="flex flex-none flex-wrap gap-2">
                                <a href={`/verify/${c.number}`} className={btnGhostCls}>
                                    <Award className="size-4" /> {tp('page.approve')}
                                </a>
                                <button type="button" className={btnGhostCls}>
                                    <Download className="size-4" /> {tp('page.download')}
                                </button>
                            </div>
                        </LmsCard>
                    ))}
                </div>
            )}
            {certificates && <Pager page={certificates} />}
        </LmsShell>
    );
}

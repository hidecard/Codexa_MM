import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Check, Download, Star, UserX, Users, Wallet, X } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { SectionCard } from '@/components/lms/section-card';
import { formatKyat, formatNumber } from '@/lib/format';
import { Avatar, LmsCard, PageIntro, Pill, btnGhostCls, inkCls, mutedCls, Pager, type Paged } from '@/pages/Admin/Academy/_shared';
import type { SampleInstructor } from '@/pages/Admin/Academy/_sample';
import { useTranslation } from '@/lib/i18n';

type InstructorRow = SampleInstructor & { id: number; status: string };
type InstructorApp = {
    id: number;
    name: string;
    init: string;
    col: string;
    email: string;
    field: string;
    exp: string;
    note: string;
    portfolio_links: string[];
    status: string;
    admin_note: string | null;
    when: string;
};

export default function Index({
    instructors,
    applications,
    stats,
}: {
    instructors?: Paged<InstructorRow>;
    applications?: Paged<InstructorApp>;
    stats?: { total: number; suspended: number; pendingApps: number; avgRating: number; monthShare: number };
}) {
    const { t: tp } = useTranslation();
    const [notice, setNotice] = useState('');
    const [appNotes, setAppNotes] = useState<Record<number, string>>({});

    const avgRating = stats?.avgRating ?? 0;
    const monthShare = stats?.monthShare ?? 0;
    const suspendedCount = stats?.suspended ?? 0;
    const pendingAppsCount = stats?.pendingApps ?? 0;
    const applicationRows = applications?.data ?? [];
    const instructorRows = instructors?.data ?? [];

    const setStatus = (id: number, action: 'activate' | 'suspend', done: string) => {
        router.post(`/admin/academy/instructors/${id}/${action}`, {}, { preserveScroll: true, onSuccess: () => setNotice(done) });
    };

    const reviewApp = (id: number, action: 'approve' | 'reject', done: string) => {
        router.post(
            `/admin/academy/instructor-applications/${id}/${action}`,
            { admin_note: (appNotes[id] ?? '').trim() || null },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setAppNotes({ ...appNotes, [id]: '' });
                    setNotice(done);
                },
            },
        );
    };

    return (
        <LmsShell title={tp('page.manage_instructors_heading')} nav="admin">
            <Head title={tp('page.manage_instructors_heading')} />
            <PageIntro
                eyebrow="ADMIN"
                title={tp('page.manage_instructors_heading')}
                description={tp('page.admin_instructors_intro')}
                actions={
                    <button type="button" className={btnGhostCls}>
                        <Download className="size-4" /> {tp('page.download_instructor_report')}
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

            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
                <StatCard
                    label={tp('page.total_instructors')}
                    value={tp('page.people_count_label', { count: stats?.total ?? instructors?.total ?? 0 })}
                    sub={suspendedCount ? tp('page.suspended_count_label', { count: suspendedCount }) : tp('page.all_active')}
                    icon={Users}
                    tone="blue"
                />
                <StatCard
                    label={tp('page.pending_applications')}
                    value={tp('page.items_count_label', { count: pendingAppsCount })}
                    sub={tp('page.needs_review_approval')}
                    icon={Users}
                    tone="amber"
                />
                <StatCard label={tp('page.average_rating')} value={`${avgRating.toFixed(1)} / 5`} icon={Star} tone="teal" />
                <StatCard
                    label={tp('page.instructor_share_this_month')}
                    value={formatKyat(monthShare)}
                    sub={tp('page.revenue_share_50')}
                    icon={Wallet}
                    tone="purple"
                />
            </div>

            <SectionCard title={tp('page.new_instructor_applications', { count: pendingAppsCount })}>
                {applicationRows.length === 0 ? (
                    <p className={`text-sm ${mutedCls}`}>{tp('page.no_applications_yet')}</p>
                ) : (
                    <div className="space-y-3.5">
                        {applicationRows.map((a) => (
                            <LmsCard key={a.id} className={`p-5 ${a.status !== 'pending' ? 'opacity-70' : ''}`}>
                                <div className="flex flex-wrap items-start gap-3.5">
                                    <Avatar init={a.init} color={a.col} />
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className={`text-[.95rem] font-extrabold ${inkCls}`}>{a.name}</p>
                                            {a.status === 'pending' && <Pill tone="amber">{tp('page.pending')}</Pill>}
                                            {a.status === 'approved' && <Pill tone="teal">{tp('page.approved')}</Pill>}
                                            {a.status === 'rejected' && <Pill tone="rose">{tp('page.rejected')}</Pill>}
                                        </div>
                                        <p className={`mt-0.5 text-[.8rem] font-semibold ${mutedCls}`}>
                                            {a.email} · {a.field} · {a.exp} · {a.when}
                                        </p>
                                        {a.note && <p className={`mt-1.5 text-[.88rem] leading-relaxed ${mutedCls}`}>{a.note}</p>}
                                        {a.portfolio_links.length > 0 && (
                                            <p className={`mt-1.5 text-[.8rem] ${mutedCls}`}>
                                                Portfolio —{' '}
                                                {a.portfolio_links.map((link, i) => (
                                                    <span key={link}>
                                                        {i > 0 && ' · '}
                                                        <a
                                                            href={link}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="font-bold text-teal-700 underline dark:text-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                                        >
                                                            {link} <span className="sr-only"> {tp('common.opens_in_new_tab')}</span>
                                                        </a>
                                                    </span>
                                                ))}
                                            </p>
                                        )}
                                        {a.admin_note && (
                                            <p className="mt-1.5 text-[.8rem] font-bold text-teal-700 dark:text-teal-300">
                                                {tp('page.admin_note_label', { note: a.admin_note })}
                                            </p>
                                        )}
                                        {a.status === 'pending' && (
                                            <div className="mt-3 flex flex-wrap gap-2">
                                                <input
                                                    aria-label={tp('page.admin_note_optional')}
                                                    className="h-10 min-w-[200px] flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-[#1e2c52] dark:bg-[#070d1f] dark:text-[#e9eefb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                                    placeholder={tp('page.admin_note_optional_placeholder')}
                                                    value={appNotes[a.id] ?? ''}
                                                    onChange={(e) => setAppNotes({ ...appNotes, [a.id]: e.target.value })}
                                                />
                                                <button
                                                    type="button"
                                                    className={btnGhostCls}
                                                    onClick={() => reviewApp(a.id, 'approve', tp('page.approved_as_instructor_notice', { name: a.name }))}
                                                >
                                                    <Check className="size-4" /> {tp('page.approve')}
                                                </button>
                                                <button
                                                    type="button"
                                                    className={btnGhostCls}
                                                    onClick={() => reviewApp(a.id, 'reject', tp('page.application_rejected_notice', { name: a.name }))}
                                                >
                                                    <X className="size-4" /> {tp('page.reject_action')}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </LmsCard>
                        ))}
                    </div>
                )}
            </SectionCard>

            <SectionCard title={tp('page.current_instructors')}>
                <div className="space-y-3.5">
                    {instructorRows.map((ins) => (
                        <LmsCard key={ins.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                            <Avatar init={ins.init} color={ins.col} size="lg" />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className={`text-[.95rem] font-extrabold ${inkCls}`}>{ins.name}</p>
                                    {ins.payout === 'paid' ? (
                                        <Pill tone="teal">{tp('page.payout_paid')}</Pill>
                                    ) : (
                                        <Pill tone="amber">{tp('page.payout_pending')}</Pill>
                                    )}
                                    {ins.status === 'suspended' ? <Pill tone="rose">{tp('page.suspended_status')}</Pill> : <Pill tone="teal">Active</Pill>}
                                </div>
                                <p className={`mt-0.5 text-[.8rem] ${mutedCls}`}>
                                    {ins.field} ·{' '}
                                    {tp('page.instructor_meta', { courses: ins.courses, students: formatNumber(ins.students), rating: ins.rating })}
                                </p>
                                <p className={`mt-1 text-[.84rem] font-bold ${inkCls}`}>
                                    {tp('page.share_this_month_label')} <span className="text-teal-700 dark:text-teal-300">{formatKyat(ins.share)}</span>
                                </p>
                            </div>
                            <div className="flex flex-none flex-wrap gap-2">
                                {ins.status === 'suspended' ? (
                                    <button
                                        type="button"
                                        className={btnGhostCls}
                                        onClick={() => setStatus(ins.id, 'activate', tp('page.reactivated_notice', { name: ins.name }))}
                                    >
                                        {tp('page.reopen_action')}
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        className={btnGhostCls}
                                        onClick={() => setStatus(ins.id, 'suspend', tp('page.suspended_notice', { name: ins.name }))}
                                    >
                                        <UserX className="size-4" /> {tp('page.suspend_action')}
                                    </button>
                                )}
                            </div>
                        </LmsCard>
                    ))}
                </div>
            </SectionCard>
            {applications && <Pager page={applications} label="Applications" />}
            {instructors && <Pager page={instructors} label="Instructors" />}
        </LmsShell>
    );
}

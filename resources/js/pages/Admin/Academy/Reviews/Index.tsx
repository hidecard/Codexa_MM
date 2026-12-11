import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Check, Eye, EyeOff, Flag, Send, Star, Trash2 } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { formatNumber } from '@/lib/format';
import {
    Avatar,
    Chip,
    EmptyBox,
    LmsCard,
    PageIntro,
    Pill,
    Stars,
    btnGhostCls,
    inkCls,
    mutedCls,
    Pager,
    applyFilters,
    type Paged,
} from '@/pages/Admin/Academy/_shared';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type ReviewRow = {
    id: number;
    name: string;
    init: string;
    col: string;
    course: string;
    stars: number;
    text: string;
    date: string;
    status: 'pending' | 'approved' | 'hidden' | 'reported';
    reply: string | null;
};

type ReportRow = {
    id: number;
    review_id: number;
    reporter: string;
    reason: string;
    date: string;
    review: { author: string; course: string; stars: number; text: string } | null;
};

function statusPill(status: string, tp: (key: TranslationKey) => string) {
    if (status === 'pending') return <Pill tone="amber">{tp('page.check')}</Pill>;
    if (status === 'hidden') return <Pill tone="slate">{tp('page.hidden')}</Pill>;
    if (status === 'reported') return <Pill tone="rose">{tp('page.reported_status')}</Pill>;
    return <Pill tone="teal">{tp('page.approved')}</Pill>;
}

export default function Index({
    reviews,
    reports,
    stats = { average: 0, total: 0 },
    filters,
}: {
    reviews?: Paged<ReviewRow>;
    reports?: Paged<ReportRow>;
    stats?: { average: number; total: number; pending?: number; approved?: number; hidden?: number; reports?: number };
    filters?: { tab?: string };
}) {
    const { t: tp } = useTranslation();
    const tab = (filters?.tab ?? 'all') as 'all' | 'pending' | 'reported' | 'approved';
    const setTab = (t: typeof tab) => applyFilters('/admin/academy/reviews', { tab: t });
    const [reply, setReply] = useState<Record<number, string>>({});
    const [notice, setNotice] = useState('');

    const pendingCount = stats?.pending ?? 0;
    const list = reviews?.data ?? []; // tab filters server-side
    const reportRows = reports?.data ?? [];

    const act = (id: number, action: 'approve' | 'hide' | 'unhide', done: string) => {
        router.post(`/admin/academy/reviews/${id}/${action}`, {}, { preserveScroll: true, onSuccess: () => setNotice(done) });
    };
    const remove = (id: number) => {
        if (confirm(tp('page.delete_review_confirm'))) {
            router.delete(`/admin/academy/reviews/${id}`, { preserveScroll: true, onSuccess: () => setNotice(tp('page.review_deleted_notice')) });
        }
    };
    const sendReply = (id: number) => {
        if (!(reply[id] ?? '').trim()) return;
        router.post(
            `/admin/academy/reviews/${id}/reply`,
            { reply: reply[id].trim() },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setReply({ ...reply, [id]: '' });
                    setNotice(tp('page.reply_saved_notice'));
                },
            },
        );
    };
    const resolveReport = (id: number) => {
        router.post(
            `/admin/academy/review-reports/${id}/resolve`,
            {},
            { preserveScroll: true, onSuccess: () => setNotice(tp('page.report_resolved_review_hidden_notice')) },
        );
    };
    const dismissReport = (id: number) => {
        router.post(`/admin/academy/review-reports/${id}/dismiss`, {}, { preserveScroll: true, onSuccess: () => setNotice(tp('page.report_rejected_notice')) });
    };

    return (
        <LmsShell title={tp('page.manage_reviews_heading')} nav="admin">
            <Head title={tp('page.manage_reviews_heading')} />
            <PageIntro eyebrow="ADMIN" title={tp('page.manage_reviews_heading')} description={tp('page.admin_reviews_intro')} />

            {notice && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200"
                >
                    {notice}
                </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
                <StatCard label={tp('page.average_rating')} value={`${stats.average.toFixed(1)} / 5`} icon={Star} tone="amber" />
                <StatCard label={tp('page.total_reviews')} value={formatNumber(stats.total)} icon={Star} tone="blue" />
                <StatCard label={tp('page.awaiting_review')} value={String(pendingCount)} icon={Flag} tone="rose" />
                <StatCard label={tp('page.hidden_count_label')} value={String(stats?.hidden ?? 0)} icon={EyeOff} tone="purple" />
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
                <Chip active={tab === 'all'} onClick={() => setTab('all')}>
                    {tp('page.all')}
                </Chip>
                <Chip active={tab === 'pending'} onClick={() => setTab('pending')}>
                    {tp('page.check')}
                </Chip>
                <Chip active={tab === 'reported'} onClick={() => setTab('reported')}>
                    {tp('page.reported_tab_count', { count: stats?.reports ?? reportRows.length })}
                </Chip>
                <Chip active={tab === 'approved'} onClick={() => setTab('approved')}>
                    {tp('page.approved')}
                </Chip>
            </div>

            <p className={`mt-4 text-sm font-semibold ${mutedCls}`}>
                {tp('page.reviews_summary_counts', { pending: pendingCount, approved: stats?.approved ?? 0, reports: stats?.reports ?? reportRows.length })}
            </p>

            {tab === 'reported' ? (
                reportRows.length === 0 ? (
                    <div className="mt-6">
                        <EmptyBox title={tp('page.no_reported_reviews')} description={tp('page.reports_appear_here')} />
                    </div>
                ) : (
                    <div className="mt-4 space-y-3.5">
                        {reportRows.map((rep) => (
                            <LmsCard key={rep.id} className="p-5">
                                <div className="flex flex-wrap items-start gap-3.5">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className={`text-[.93rem] font-extrabold ${inkCls}`}>{rep.review?.author ?? '—'}</p>
                                            {rep.review && <Stars value={rep.review.stars} />}
                                            <Pill tone="rose">{tp('page.reported_status')}</Pill>
                                        </div>
                                        <p className={`mt-0.5 text-[.78rem] ${mutedCls}`}>
                                            {rep.review?.course ?? '—'} · {rep.date} · {tp('page.reported_by_label', { name: rep.reporter })}
                                        </p>
                                        {rep.review?.text && <p className={`mt-1.5 text-[.88rem] leading-relaxed ${mutedCls}`}>{rep.review.text}</p>}
                                        <p role="alert" className="mt-1.5 text-[.8rem] font-bold text-rose-600">
                                            {tp('page.report_reason_label', { reason: rep.reason })}
                                        </p>
                                    </div>
                                    <div className="flex flex-none flex-wrap gap-2">
                                        <button type="button" className={btnGhostCls} onClick={() => resolveReport(rep.id)}>
                                            <EyeOff className="size-4" /> {tp('page.resolve_hide_review')}
                                        </button>
                                        <button type="button" className={btnGhostCls} onClick={() => dismissReport(rep.id)}>
                                            <Check className="size-4" /> {tp('page.reject_action')}
                                        </button>
                                    </div>
                                </div>
                            </LmsCard>
                        ))}
                    </div>
                )
            ) : list.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.no_reviews_in_filter')} description={tp('page.try_different_filter')} />
                </div>
            ) : (
                <div className="mt-4 space-y-3.5">
                    {list.map((r) => (
                        <LmsCard key={r.id} className={`p-5 ${r.status === 'hidden' ? 'opacity-60' : ''}`}>
                            <div className="flex flex-wrap items-start gap-3.5">
                                <Avatar init={r.init} color={r.col} />
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className={`text-[.93rem] font-extrabold ${inkCls}`}>{r.name}</p>
                                        <Stars value={r.stars} />
                                        {statusPill(r.status, tp)}
                                    </div>
                                    <p className={`mt-0.5 text-[.78rem] ${mutedCls}`}>
                                        {r.course} · {r.date}
                                    </p>
                                    <p className={`mt-1.5 text-[.88rem] leading-relaxed ${mutedCls}`}>{r.text}</p>
                                    {r.reply && (
                                        <p className="mt-1.5 text-[.8rem] font-bold text-teal-700 dark:text-teal-300">
                                            {tp('page.admin_reply_label', { reply: r.reply })}
                                        </p>
                                    )}
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <input
                                            aria-label={tp('page.reply')}
                                            className="h-10 min-w-[200px] flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-[#1e2c52] dark:bg-[#070d1f] dark:text-[#e9eefb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                            placeholder={tp('page.reply_placeholder')}
                                            value={reply[r.id] ?? ''}
                                            onChange={(e) => setReply({ ...reply, [r.id]: e.target.value })}
                                        />
                                        <button type="button" className={btnGhostCls} onClick={() => sendReply(r.id)}>
                                            <Send className="size-4" /> {r.reply ? tp('page.edit_reply') : tp('page.reply')}
                                        </button>
                                    </div>
                                </div>
                                <div className="flex flex-none flex-wrap gap-2">
                                    {r.status !== 'approved' && (
                                        <button type="button" className={btnGhostCls} onClick={() => act(r.id, 'approve', tp('page.review_approved_notice'))}>
                                            <Check className="size-4" /> {tp('page.approve')}
                                        </button>
                                    )}
                                    {r.status !== 'hidden' ? (
                                        <button type="button" className={btnGhostCls} onClick={() => act(r.id, 'hide', tp('page.review_hidden_notice'))}>
                                            <EyeOff className="size-4" /> {tp('page.hide_action')}
                                        </button>
                                    ) : (
                                        <button type="button" className={btnGhostCls} onClick={() => act(r.id, 'unhide', tp('page.review_shown_notice'))}>
                                            <Eye className="size-4" /> {tp('page.show_again_action')}
                                        </button>
                                    )}
                                    <button type="button" className={btnGhostCls} onClick={() => remove(r.id)}>
                                        <Trash2 className="size-4" /> {tp('page.delete')}
                                    </button>
                                </div>
                            </div>
                        </LmsCard>
                    ))}
                </div>
            )}
            {tab === 'reported' ? reports && <Pager page={reports} label="Reports" /> : reviews && <Pager page={reviews} label="Reviews" />}
        </LmsShell>
    );
}

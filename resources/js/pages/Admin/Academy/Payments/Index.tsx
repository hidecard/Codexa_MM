import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Check, Download, RotateCcw, Wallet, X } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { SectionCard } from '@/components/lms/section-card';
import { formatKyat } from '@/lib/format';
import { Chip, EmptyBox, LmsCard, PageIntro, Pager, Pill, btnGhostCls, inkCls, mutedCls, type Paged, applyFilters } from '@/pages/Admin/Academy/_shared';
import { type SampleTxn } from '@/pages/Admin/Academy/_sample';
import { useTranslation } from '@/lib/i18n';

type PaymentRow = Omit<SampleTxn, 'status'> & { pid: number; status: 'success' | 'pending' | 'refunded' | 'rejected' };
type PaymentStats = { todayRevenue: number; todayCount: number; weekRevenue: number; monthRevenue: number; monthCount: number; pendingCount: number };
type PayMixRow = { name: string; pct: number; amount: string; col: string };

export default function Index({
    payments,
    stats,
    payMix,
    filters,
}: {
    payments: Paged<PaymentRow>;
    stats: PaymentStats;
    payMix: PayMixRow[];
    filters?: { tab?: string };
}) {
    const { t: tp } = useTranslation();
    const tab = (filters?.tab ?? 'all') as 'all' | 'success' | 'pending' | 'refunded';
    const setTab = (t: typeof tab) => applyFilters('/admin/academy/payments', { tab: t });
    const [notice, setNotice] = useState('');

    const list = payments.data; // tab filters server-side

    const approve = (t: PaymentRow) => {
        router.post(
            `/admin/academy/payments/${t.pid}/approve`,
            {},
            { preserveScroll: true, onSuccess: () => setNotice(tp('page.named_approved_notice', { id: t.id })) },
        );
    };
    const reject = (t: PaymentRow) => {
        router.post(
            `/admin/academy/payments/${t.pid}/reject`,
            {},
            { preserveScroll: true, onSuccess: () => setNotice(tp('page.named_rejected_notice', { id: t.id })) },
        );
    };
    const refund = (t: PaymentRow) => {
        router.post(
            `/admin/academy/payments/${t.pid}/refund`,
            {},
            { preserveScroll: true, onSuccess: () => setNotice(tp('page.named_marked_refunded_notice', { id: t.id })) },
        );
    };

    return (
        <LmsShell title={tp('page.payments')} nav="admin">
            <Head title={tp('page.payments')} />
            <PageIntro
                eyebrow="ADMIN"
                title={tp('page.payments')}
                description={tp('page.admin_payments_intro')}
                actions={
                    <button type="button" className={btnGhostCls}>
                        <Download className="size-4" /> {tp('page.download_monthly_report')}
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
                    label={tp('page.revenue_today')}
                    value={formatKyat(stats.todayRevenue)}
                    sub={tp('page.payments_succeeded_count', { count: stats.todayCount })}
                    icon={Wallet}
                    tone="teal"
                />
                <StatCard
                    label={tp('page.revenue_this_week')}
                    value={formatKyat(stats.weekRevenue)}
                    sub={tp('page.successful_payments_this_week')}
                    icon={Wallet}
                    tone="blue"
                />
                <StatCard
                    label={tp('page.revenue_this_month_label')}
                    value={formatKyat(stats.monthRevenue)}
                    sub={tp('page.payments_total_count', { count: stats.monthCount })}
                    icon={Wallet}
                    tone="purple"
                />
                <StatCard
                    label={tp('page.awaiting_approval')}
                    value={tp('page.items_count_label', { count: stats.pendingCount })}
                    sub={tp('page.bank_transfers_need_review')}
                    icon={Wallet}
                    tone="amber"
                />
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
                <Chip active={tab === 'all'} onClick={() => setTab('all')}>
                    {tp('page.all')}
                </Chip>
                <Chip active={tab === 'success'} onClick={() => setTab('success')}>
                    {tp('page.succeeded_status')}
                </Chip>
                <Chip active={tab === 'pending'} onClick={() => setTab('pending')}>
                    {tp('page.pending')}
                </Chip>
                <Chip active={tab === 'refunded'} onClick={() => setTab('refunded')}>
                    {tp('page.refund_status')}
                </Chip>
            </div>

            {list.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.no_payments_in_filter')} description={tp('page.try_different_filter')} />
                </div>
            ) : (
                <div className="mt-4 space-y-3.5">
                    {list.map((t) => (
                        <LmsCard key={t.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className={`text-[.95rem] font-extrabold ${inkCls}`}>{t.n}</p>
                                    {t.status === 'success' ? (
                                        <Pill tone="teal">{tp('page.paid')}</Pill>
                                    ) : t.status === 'pending' ? (
                                        <Pill tone="amber">{tp('page.pending')}</Pill>
                                    ) : t.status === 'refunded' ? (
                                        <Pill tone="rose">{tp('page.refunded')}</Pill>
                                    ) : (
                                        <Pill tone="rose">{tp('page.rejected')}</Pill>
                                    )}
                                </div>
                                <p className={`mt-1 text-[.8rem] ${mutedCls}`}>
                                    {t.id} · {t.item} · {t.method} · {t.date}
                                </p>
                            </div>
                            <span className={`text-[.95rem] font-extrabold ${inkCls}`}>{formatKyat(t.amount)}</span>
                            <div className="flex flex-none flex-wrap gap-2">
                                {t.status === 'pending' && (
                                    <>
                                        <button type="button" className={btnGhostCls} onClick={() => approve(t)}>
                                            <Check className="size-4" /> {tp('page.approve')}
                                        </button>
                                        <button type="button" className={btnGhostCls} onClick={() => reject(t)}>
                                            <X className="size-4" /> {tp('page.reject_action')}
                                        </button>
                                    </>
                                )}
                                {t.status === 'success' && (
                                    <button type="button" className={btnGhostCls} onClick={() => refund(t)}>
                                        <RotateCcw className="size-4" /> Refund
                                    </button>
                                )}
                            </div>
                        </LmsCard>
                    ))}
                </div>
            )}

            <Pager page={payments} />

            <SectionCard title={tp('page.summary_by_method_month')}>
                {payMix.length === 0 ? (
                    <p className={`text-sm ${mutedCls}`}>{tp('page.no_approved_payments_this_month')}</p>
                ) : (
                    <div className="space-y-3">
                        {payMix.map((m) => (
                            <div key={m.name}>
                                <div className="flex justify-between text-[.82rem] font-bold">
                                    <span className={inkCls}>{m.name}</span>
                                    <span className={mutedCls}>
                                        {m.pct}% · {m.amount}
                                    </span>
                                </div>
                                <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-[#12234a]">
                                    <div className="h-full rounded-full" style={{ width: `${m.pct}%`, background: m.col }} />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </SectionCard>
        </LmsShell>
    );
}

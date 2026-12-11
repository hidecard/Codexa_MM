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
        router.post(`/admin/academy/payments/${t.pid}/approve`, {}, { preserveScroll: true, onSuccess: () => setNotice(`${t.id} ကို အတည်ပြုပြီးပါပြီ`) });
    };
    const reject = (t: PaymentRow) => {
        router.post(`/admin/academy/payments/${t.pid}/reject`, {}, { preserveScroll: true, onSuccess: () => setNotice(`${t.id} ကို ပယ်ချပြီးပါပြီ`) });
    };
    const refund = (t: PaymentRow) => {
        router.post(`/admin/academy/payments/${t.pid}/refund`, {}, { preserveScroll: true, onSuccess: () => setNotice(`${t.id} ကို ငွေပြန်အမ်းအဖြစ် မှတ်သားပြီးပါပြီ`) });
    };

    return (
        <LmsShell title={tp('page.payments')} nav="admin">
            <Head title={tp('page.payments')} />
            <PageIntro
                eyebrow="ADMIN"
                title={tp('page.payments')}
                description="သင်တန်းကြေးနဲ့ Pro Plan ပေးချေမှုအားလုံးကို စစ်ဆေး အတည်ပြုရန်"
                actions={
                    <button type="button" className={btnGhostCls}>
                        <Download className="size-4" /> လစဉ် အစီရင်ခံစာ ဒေါင်းလုဒ်ရန်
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
                <StatCard label="ယနေ့ ဝင်ငွေ" value={formatKyat(stats.todayRevenue)} sub={`ပေးချေမှု ${stats.todayCount} ခု အောင်မြင်`} icon={Wallet} tone="teal" />
                <StatCard label="ဒီအပတ် ဝင်ငွေ" value={formatKyat(stats.weekRevenue)} sub="ဒီအပတ် အောင်မြင်သော ပေးချေမှုများ" icon={Wallet} tone="blue" />
                <StatCard label="ဒီလ ဝင်ငွေ" value={formatKyat(stats.monthRevenue)} sub={`ပေးချေမှု စုစုပေါင်း ${stats.monthCount} ခု`} icon={Wallet} tone="purple" />
                <StatCard label="အတည်ပြုရန် ကျန်ရှိ" value={`${stats.pendingCount} ခု`} sub="Bank transfer များ — စစ်ဆေးရန် လိုအပ်" icon={Wallet} tone="amber" />
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
                <Chip active={tab === 'all'} onClick={() => setTab('all')}>
                    {tp('page.all')}
                </Chip>
                <Chip active={tab === 'success'} onClick={() => setTab('success')}>
                    အောင်မြင်
                </Chip>
                <Chip active={tab === 'pending'} onClick={() => setTab('pending')}>
                    {tp('page.pending')}
                </Chip>
                <Chip active={tab === 'refunded'} onClick={() => setTab('refunded')}>
                    ငွေပြန်အမ်း
                </Chip>
            </div>

            {list.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title="ဒီ filter မှာ ပေးချေမှု မရှိပါ" description={tp('page.try_different_filter')} />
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
                                            <X className="size-4" /> ပယ်ချရန်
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

            <SectionCard title="နည်းလမ်းအလိုက် အနှစ်ချုပ် · ဒီလ">
                {payMix.length === 0 ? (
                    <p className={`text-sm ${mutedCls}`}>ဒီလ အတည်ပြုပြီး ပေးချေမှု မရှိသေးပါ</p>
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

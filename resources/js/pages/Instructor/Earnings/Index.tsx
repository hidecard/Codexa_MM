import { type FormEvent } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { BookOpen, Download, Users, Wallet } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { SectionCard } from '@/components/lms/section-card';
import { ProgressBar } from '@/components/lms/progress-bar';
import { formatDate, formatKyat, formatNumber } from '@/lib/format';
import { PageIntro, Pill, btnAccentCls, btnGhostCls, inkCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { Pager, type Paged } from '@/components/shared/pager';
import { useTranslation } from '@/lib/i18n';

type PendingPayout = { id: number; amount: number; method: string; period?: string | null; created_at?: string | null };
type CourseEarning = { id: number; title: string; price: number; students: number; revenue: number; share: number };
type MonthHistory = { label: string; sales: number; total: number; share: number; status: string };
type PayoutRow = { id: string; amount: number; method: string; date: string | null; status: string };
type Props = {
    availableBalance?: number;
    pendingPayout?: PendingPayout | null;
    stats: { totalRevenue: number; totalShare: number; thisMonthShare: number; totalStudents: number; coursesCount: number };
    courseEarnings: CourseEarning[];
    monthlyHistory: MonthHistory[];
    payouts: Paged<PayoutRow>;
    flash?: { success?: string | null };
};

const PAYOUT_METHODS = [
    { key: 'kbzpay', label: 'KBZPay' },
    { key: 'wavepay', label: 'WavePay' },
    { key: 'cbpay', label: 'CB Pay' },
    { key: 'bank', label: 'Bank Transfer' },
] as const;

export default function Index({ availableBalance = 0, pendingPayout = null, stats, courseEarnings, monthlyHistory, payouts: payoutsPage }: Props) {
    const { t: tp } = useTranslation();
    const payouts = payoutsPage?.data ?? [];
    const { flash } = usePage<Props>().props;
    const maxRev = Math.max(...courseEarnings.map((c) => c.revenue), 1);
    const months = [...monthlyHistory].reverse();

    const { data, setData, post, processing, errors } = useForm({ amount: availableBalance, method: 'kbzpay' as (typeof PAYOUT_METHODS)[number]['key'] });

    const requestPayout = (e: FormEvent) => {
        e.preventDefault();
        if (data.amount <= 0 || pendingPayout) return;
        post('/instructor/payouts');
    };

    return (
        <LmsShell title={tp('page.instructor_earnings_title')} nav="instructor">
            <Head title={tp('page.instructor_earnings_title')} />
            <PageIntro
                title={tp('page.instructor_earnings_title')}
                description={tp('page.instructor_earnings_intro')}
                actions={
                    <button type="button" className={btnGhostCls}>
                        <Download className="size-4" /> {tp('page.instructor_download_earnings_report')}
                    </button>
                }
            />

            {flash?.success && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200"
                >
                    {flash.success}
                </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
                <StatCard label={tp('page.instructor_total_course_revenue')} value={formatKyat(stats.totalRevenue)} icon={BookOpen} tone="blue" />
                <StatCard label={tp('page.instructor_total_share')} value={formatKyat(stats.totalShare)} sub="50%" icon={Wallet} tone="teal" />
                <StatCard label={tp('page.share_this_month_label')} value={formatKyat(stats.thisMonthShare)} icon={Wallet} tone="amber" />
                <StatCard
                    label={tp('page.instructor_total_students_courses', { count: stats.coursesCount })}
                    value={tp('page.instructor_people_count', { count: formatNumber(stats.totalStudents) })}
                    icon={Users}
                    tone="purple"
                />
            </div>

            <div className="mt-6 grid items-start gap-5 xl:grid-cols-3">
                <div className="min-w-0 space-y-6 xl:col-span-2">
                    <SectionCard title={tp('page.instructor_earnings_by_course')}>
                        {courseEarnings.length === 0 ? (
                            <p className={`text-sm ${mutedCls}`}>{tp('page.no_courses_yet')}</p>
                        ) : (
                            <div className="space-y-5">
                                {courseEarnings.map((c) => (
                                    <div key={c.id}>
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <Link
                                                href={`/instructor/earnings/${c.id}`}
                                                className={`text-[.9rem] font-bold hover:underline ${inkCls} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500`}
                                            >
                                                {c.title}
                                            </Link>
                                            <span className={`text-[.8rem] font-bold ${mutedCls}`}>
                                                {tp('page.instructor_revenue_share_line', { revenue: formatKyat(c.revenue), share: formatKyat(c.share) })}
                                            </span>
                                        </div>
                                        <div className="mt-2">
                                            <ProgressBar value={Math.round((c.revenue / maxRev) * 100)} />
                                        </div>
                                        <p className={`mt-1.5 text-[.76rem] ${mutedCls}`}>
                                            {tp('page.instructor_students_price_line', { students: formatNumber(c.students), price: formatKyat(c.price) })}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </SectionCard>

                    <SectionCard title={tp('page.instructor_monthly_history')}>
                        <div>
                            {months.map((m) => (
                                <div
                                    key={m.label}
                                    className="flex flex-wrap items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-[#18264a]"
                                >
                                    <div className="min-w-0 flex-1 basis-[130px]">
                                        <p className={`text-[.88rem] font-bold ${inkCls}`}>{m.label}</p>
                                        <p className={`mt-0.5 text-[.76rem] ${mutedCls}`}>
                                            {tp('page.instructor_sales_total_line', { sales: m.sales, total: formatKyat(m.total) })}
                                        </p>
                                    </div>
                                    <span className={`text-[.9rem] font-extrabold ${inkCls}`}>{formatKyat(m.share)}</span>
                                    {m.status === 'paid' ? <Pill tone="teal">{tp('page.paid_status')}</Pill> : <Pill tone="amber">{tp('page.pending')}</Pill>}
                                </div>
                            ))}
                        </div>
                    </SectionCard>

                    <SectionCard title={tp('page.instructor_payout_history')}>
                        {payouts.length === 0 ? (
                            <p className={`text-sm ${mutedCls}`}>{tp('page.instructor_no_payout_history')}</p>
                        ) : (
                            <div>
                                {payouts.map((p) => (
                                    <div
                                        key={p.id}
                                        className="flex flex-wrap items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-[#18264a]"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className={`text-[.88rem] font-bold ${inkCls}`}>
                                                {p.id} · {p.method}
                                            </p>
                                            <p className={`mt-0.5 text-[.76rem] ${mutedCls}`}>{formatDate(p.date)}</p>
                                        </div>
                                        <span className={`text-[.9rem] font-extrabold ${inkCls}`}>{formatKyat(p.amount)}</span>
                                        {p.status === 'paid' ? (
                                            <Pill tone="teal">{tp('page.paid_status')}</Pill>
                                        ) : p.status === 'rejected' ? (
                                            <Pill tone="rose">{tp('page.rejected')}</Pill>
                                        ) : (
                                            <Pill tone="amber">{tp('page.pending')}</Pill>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                        <Pager page={payoutsPage} label="Payouts" />
                    </SectionCard>
                </div>

                <div className="min-w-0 space-y-6">
                    <SectionCard title={tp('page.instructor_request_payout_title')}>
                        <p className={`mt-3 text-[1.3rem] font-extrabold leading-none ${inkCls}`}>{formatKyat(availableBalance)}</p>
                        <p className={`mt-1.5 text-[.8rem] font-semibold ${mutedCls}`}>{tp('page.instructor_available_share_hint')}</p>
                        {pendingPayout ? (
                            <div className="mt-4 rounded-xl bg-slate-50 p-3.5 dark:bg-[#12234a]">
                                <p className={`text-[.86rem] font-bold ${inkCls}`}>
                                    {tp('page.instructor_payout_requested', { amount: formatKyat(pendingPayout.amount) })}
                                </p>
                                <p className={`mt-1 text-[.8rem] leading-relaxed ${mutedCls}`}>
                                    {tp('page.instructor_payout_requested_hint', { date: formatDate(pendingPayout.created_at) })}
                                </p>
                            </div>
                        ) : (
                            <form onSubmit={requestPayout} className="mt-4 space-y-3">
                                <div>
                                    <label htmlFor="instructor-earnings-1" className={`mb-1.5 block text-[.8rem] font-bold ${inkCls}`}>
                                        {tp('page.instructor_payout_amount_kyat')}
                                    </label>
                                    <input
                                        id="instructor-earnings-1"
                                        type="number"
                                        min={1}
                                        max={availableBalance}
                                        value={data.amount}
                                        onChange={(e) => setData('amount', Number(e.target.value))}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-[#1e2c52] dark:bg-[#070d1f] dark:text-[#e9eefb]"
                                    />
                                    {errors.amount && (
                                        <p role="alert" className="mt-1 text-xs text-rose-600">
                                            {errors.amount}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="instructor-earnings-2" className={`mb-1.5 block text-[.8rem] font-bold ${inkCls}`}>
                                        {tp('page.instructor_payout_method')}
                                    </label>
                                    <select
                                        id="instructor-earnings-2"
                                        value={data.method}
                                        onChange={(e) => setData('method', e.target.value as (typeof PAYOUT_METHODS)[number]['key'])}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-[#1e2c52] dark:bg-[#070d1f] dark:text-[#e9eefb]"
                                    >
                                        {PAYOUT_METHODS.map((m) => (
                                            <option key={m.key} value={m.key}>
                                                {m.label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.method && (
                                        <p role="alert" className="mt-1 text-xs text-rose-600">
                                            {errors.method}
                                        </p>
                                    )}
                                </div>
                                <button type="submit" className={`${btnAccentCls} w-full py-3 text-[.95rem]`} disabled={processing || availableBalance <= 0}>
                                    {tp('page.instructor_request_payout')}
                                </button>
                                {availableBalance <= 0 && <p className={`text-[.78rem] ${mutedCls}`}>{tp('page.instructor_no_available_share')}</p>}
                            </form>
                        )}
                        <div className="mt-5 border-t border-slate-100 pt-4 dark:border-[#18264a]">
                            <p className={`text-[.82rem] font-bold ${inkCls}`}>{tp('page.instructor_payout_method')}</p>
                            <p className={`mt-1 text-[.78rem] ${mutedCls}`}>{tp('page.instructor_payout_method_hint')}</p>
                        </div>
                    </SectionCard>
                </div>
            </div>
        </LmsShell>
    );
}

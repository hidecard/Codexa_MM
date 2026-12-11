import { useState, type FormEvent } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Check, Download, Pause, Plus, Wallet, X } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { formatKyat } from '@/lib/format';
import {
    Chip,
    EmptyBox,
    LmsCard,
    PageIntro,
    Pill,
    btnAccentCls,
    btnGhostCls,
    inkCls,
    inputCls,
    labelCls,
    mutedCls,
    Pager,
    applyFilters,
    type Paged,
} from '@/pages/Admin/Academy/_shared';
import { type SamplePayout } from '@/pages/Admin/Academy/_sample';
import { useTranslation } from '@/lib/i18n';

type PayoutRow = Omit<SamplePayout, 'status'> & { pid: number; status: 'pending' | 'paid' | 'hold' | 'rejected' };
type InstructorOption = { id: number; name: string };

export default function Index({
    payouts,
    instructors,
    filters,
    stats,
}: {
    payouts: Paged<PayoutRow>;
    instructors: InstructorOption[];
    filters?: { tab?: string };
    stats?: { pending: number; pendingTotal: number; paidTotal: number; total: number };
}) {
    const { t: tp } = useTranslation();
    const tab = (filters?.tab ?? 'all') as 'all' | 'pending' | 'paid' | 'hold';
    const setTab = (t: typeof tab) => applyFilters('/admin/academy/payouts', { tab: t });
    const [notice, setNotice] = useState('');
    const form = useForm({ instructor_id: '', amount: '', method: 'KBZPay', period: '', notes: '' });

    const pendingCount = stats?.pending ?? 0;
    const pendingTotal = stats?.pendingTotal ?? 0;
    const paidTotal = stats?.paidTotal ?? 0;
    const list = payouts.data; // tab filters server-side

    const approve = (p: PayoutRow) => {
        router.post(
            `/admin/academy/payouts/${p.pid}/approve`,
            {},
            { preserveScroll: true, onSuccess: () => setNotice(tp('page.named_marked_paid_notice', { id: p.id })) },
        );
    };
    const hold = (p: PayoutRow) => {
        router.post(
            `/admin/academy/payouts/${p.pid}/hold`,
            {},
            { preserveScroll: true, onSuccess: () => setNotice(tp('page.named_suspended_notice', { id: p.id })) },
        );
    };
    const reject = (p: PayoutRow) => {
        router.post(
            `/admin/academy/payouts/${p.pid}/reject`,
            {},
            { preserveScroll: true, onSuccess: () => setNotice(tp('page.named_rejected_notice', { id: p.id })) },
        );
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((data) => ({
            instructor_id: Number(data.instructor_id),
            amount: Number(data.amount),
            method: data.method,
            period: data.period === '' ? null : data.period,
            notes: data.notes === '' ? null : data.notes,
        }));
        form.post('/admin/academy/payouts', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setNotice(tp('page.payout_record_created_notice'));
            },
        });
    };

    return (
        <LmsShell title={tp('page.manage_payouts_label')} nav="admin">
            <Head title={tp('page.manage_payouts_label')} />
            <PageIntro
                eyebrow="ADMIN"
                title={tp('page.manage_payouts_label')}
                description={tp('page.admin_payouts_intro')}
                actions={
                    <button type="button" className={btnGhostCls}>
                        <Download className="size-4" /> {tp('page.download_payout_report')}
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

            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-3">
                <StatCard
                    label={tp('page.pending_payouts')}
                    value={tp('page.items_count_label', { count: pendingCount })}
                    sub={formatKyat(pendingTotal)}
                    icon={Wallet}
                    tone="amber"
                />
                <StatCard label={tp('page.paid_payouts_total')} value={formatKyat(paidTotal)} icon={Wallet} tone="teal" />
                <StatCard
                    label={tp('page.total_payout_records')}
                    value={tp('page.items_count_label', { count: stats?.total ?? payouts.total })}
                    icon={Wallet}
                    tone="blue"
                />
            </div>

            <LmsCard className="mt-6 p-5 sm:p-6">
                <h2 className={`flex items-center gap-2 text-[1.05rem] font-extrabold ${inkCls}`}>
                    <Plus className="size-5" /> {tp('page.create_new_payout')}
                </h2>
                <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-4">
                    <div>
                        <label htmlFor="admin-academy-payouts-1" className={labelCls}>
                            {tp('page.instructor')}
                        </label>
                        <select
                            id="admin-academy-payouts-1"
                            className={inputCls}
                            value={form.data.instructor_id}
                            onChange={(e) => form.setData('instructor_id', e.target.value)}
                            required
                        >
                            <option value="">{tp('page.select_instructor')}</option>
                            {instructors.map((i) => (
                                <option key={i.id} value={i.id}>
                                    {i.name}
                                </option>
                            ))}
                        </select>
                        {form.errors.instructor_id && (
                            <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                                {form.errors.instructor_id}
                            </p>
                        )}
                    </div>
                    <div>
                        <label htmlFor="admin-academy-payouts-2" className={labelCls}>
                            {tp('page.amount_kyat')}
                        </label>
                        <input
                            id="admin-academy-payouts-2"
                            className={inputCls}
                            type="number"
                            min={1}
                            value={form.data.amount}
                            onChange={(e) => form.setData('amount', e.target.value)}
                            placeholder="100000"
                            required
                        />
                        {form.errors.amount && (
                            <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                                {form.errors.amount}
                            </p>
                        )}
                    </div>
                    <div>
                        <label htmlFor="admin-academy-payouts-3" className={labelCls}>
                            {tp('page.payment_method_label')}
                        </label>
                        <select
                            id="admin-academy-payouts-3"
                            className={inputCls}
                            value={form.data.method}
                            onChange={(e) => form.setData('method', e.target.value)}
                        >
                            <option>KBZPay</option>
                            <option>WavePay</option>
                            <option>CB Pay</option>
                            <option>Bank Transfer</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="admin-academy-payouts-4" className={labelCls}>
                            {tp('page.period_example')}
                        </label>
                        <input
                            id="admin-academy-payouts-4"
                            className={inputCls}
                            value={form.data.period}
                            onChange={(e) => form.setData('period', e.target.value)}
                            placeholder="2026-11"
                        />
                    </div>
                    <div className="sm:col-span-4">
                        <button type="submit" className={btnAccentCls} disabled={form.processing}>
                            {tp('page.create_payout')}
                        </button>
                    </div>
                </form>
            </LmsCard>

            <div className="mt-6 flex flex-wrap gap-2">
                <Chip active={tab === 'all'} onClick={() => setTab('all')}>
                    {tp('page.all')}
                </Chip>
                <Chip active={tab === 'pending'} onClick={() => setTab('pending')}>
                    {tp('page.pending')}
                </Chip>
                <Chip active={tab === 'paid'} onClick={() => setTab('paid')}>
                    {tp('page.paid_status')}
                </Chip>
                <Chip active={tab === 'hold'} onClick={() => setTab('hold')}>
                    {tp('page.suspended_status')}
                </Chip>
            </div>

            {list.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.no_payout_records_yet')} description={tp('page.payout_requests_appear_here')} />
                </div>
            ) : (
                <div className="mt-4 space-y-3.5">
                    {list.map((p) => (
                        <LmsCard key={p.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className={`text-[.95rem] font-extrabold ${inkCls}`}>{p.name}</p>
                                    {p.status === 'paid' ? (
                                        <Pill tone="teal">{tp('page.paid_status')}</Pill>
                                    ) : p.status === 'hold' ? (
                                        <Pill tone="rose">{tp('page.suspended_status')}</Pill>
                                    ) : p.status === 'rejected' ? (
                                        <Pill tone="rose">{tp('page.rejected')}</Pill>
                                    ) : (
                                        <Pill tone="amber">{tp('page.pending')}</Pill>
                                    )}
                                </div>
                                <p className={`mt-1 text-[.8rem] ${mutedCls}`}>
                                    {p.id} · {p.method} · {p.date}
                                </p>
                            </div>
                            <span className={`text-[.95rem] font-extrabold ${inkCls}`}>{formatKyat(p.amount)}</span>
                            <div className="flex flex-none flex-wrap gap-2">
                                {p.status !== 'paid' && p.status !== 'rejected' && (
                                    <button type="button" className={btnGhostCls} onClick={() => approve(p)}>
                                        <Check className="size-4" /> {tp('page.mark_as_paid')}
                                    </button>
                                )}
                                {p.status === 'pending' && (
                                    <>
                                        <button type="button" className={btnGhostCls} onClick={() => hold(p)}>
                                            <Pause className="size-4" /> {tp('page.hold_action')}
                                        </button>
                                        <button type="button" className={btnGhostCls} onClick={() => reject(p)}>
                                            <X className="size-4" /> {tp('page.reject_action')}
                                        </button>
                                    </>
                                )}
                            </div>
                        </LmsCard>
                    ))}
                </div>
            )}
            <Pager page={payouts} />
        </LmsShell>
    );
}

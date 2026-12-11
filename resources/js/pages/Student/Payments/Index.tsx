import { Head, Link } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { EmptyState } from '@/components/ui/empty-state';
import { formatKyat } from '@/lib/format';
import { Pager, type Paged } from '@/components/shared/pager';
import { Download, Receipt } from 'lucide-react';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type Payment = {
    id: number | string;
    order_id?: string | null;
    title?: string | null;
    course_slug?: string | null;
    amount: number;
    method?: string | null;
    status?: string | null;
    paid_at?: string | null;
    date?: string | null;
};

type Props = { payments: Paged<Payment>; summary?: { total: number; paidCount: number; paidTotal: number } };

function statusBadge(status: string | null | undefined, tp: (key: TranslationKey) => string) {
    if (status === 'approved' || status === 'paid' || status === 'completed' || status === 'success') {
        return (
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                {tp('page.paid')}
            </span>
        );
    }
    if (status === 'pending') {
        return (
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                {tp('page.waiting')}
            </span>
        );
    }
    if (status === 'refunded') {
        return (
            <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">
                {tp('page.refunded')}
            </span>
        );
    }
    if (status === 'rejected') {
        return (
            <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">
                {tp('page.rejected')}
            </span>
        );
    }
    return (
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{status ?? '—'}</span>
    );
}

const isPaid = (status?: string | null) => status === 'approved' || status === 'paid' || status === 'completed' || status === 'success';

export default function Index({ payments, summary }: Props) {
    const { t: tp } = useTranslation();
    const list = payments?.data ?? [];
    // Whole-history aggregates come from the server; the list is one page.
    const total = summary?.paidTotal ?? list.filter((p) => isPaid(p.status)).reduce((s, p) => s + Number(p.amount), 0);

    return (
        <LmsShell title={tp('page.payment_history')} nav="student">
            <Head title="Payments" />
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">{tp('page.payment_history')}</h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tp('page.payments_intro')}</p>
                </div>
                <Link
                    href="/student/orders"
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                >
                    {tp('portal.order_history')}
                </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-3">
                <StatCard label={tp('page.total_purchases_label')} value={summary?.total ?? payments?.total ?? list.length} tone="teal" />
                <StatCard label={tp('page.total_spent_label')} value={formatKyat(total)} tone="blue" />
                <StatCard label={tp('page.paid')} value={summary?.paidCount ?? list.filter((p) => isPaid(p.status)).length} tone="green" />
            </div>

            {list.length === 0 ? (
                <EmptyState
                    className="mt-8"
                    icon={<Receipt className="size-10" />}
                    title={tp('page.no_payment_history_yet')}
                    description={tp('page.purchase_history_empty_hint')}
                    action={
                        <Link
                            href="/courses"
                            className="inline-flex rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            {tp('page.view_courses')}
                        </Link>
                    }
                />
            ) : (
                <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                    <div className="hidden grid-cols-[1fr_140px_120px_130px_120px] gap-4 border-b border-slate-200 px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-500 md:grid dark:border-slate-800 dark:text-slate-400">
                        <span>{tp('page.course')}</span>
                        <span>{tp('page.method_column')}</span>
                        <span>{tp('page.date_column')}</span>
                        <span>{tp('page.amount_column')}</span>
                        <span className="text-right">{tp('page.status_receipt_column')}</span>
                    </div>
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                        {list.map((p) => (
                            <li key={p.id} className="grid gap-2 px-5 py-4 md:grid-cols-[1fr_140px_120px_130px_120px] md:items-center md:gap-4">
                                <div className="min-w-0">
                                    <p className="font-bold text-slate-900 dark:text-white">{p.title ?? tp('page.course')}</p>
                                    {p.order_id && <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">{p.order_id}</p>}
                                </div>
                                <span className="text-sm text-slate-600 dark:text-slate-300">{p.method ?? '—'}</span>
                                <span className="text-sm text-slate-600 dark:text-slate-300">{p.date ?? p.paid_at ?? '—'}</span>
                                <span className="font-extrabold text-slate-900 dark:text-white">{formatKyat(Number(p.amount))}</span>
                                <span className="flex items-center gap-2 md:justify-end">
                                    {statusBadge(p.status, tp)}
                                    <button
                                        aria-label={tp('page.download_receipt_label')}
                                        onClick={() => window.print()}
                                        title={tp('page.download_receipt_label')}
                                        className="grid size-8 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        <Download className="size-4" />
                                    </button>
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            <Pager page={payments} label="Payments" />
        </LmsShell>
    );
}

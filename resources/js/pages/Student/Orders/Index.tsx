import { Head, Link } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate, formatKyat } from '@/lib/format';
import { Download, Package } from 'lucide-react';
import { Pager, type Paged } from '@/components/shared/pager';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type Order = {
    id: string;
    orderId: number;
    courseId?: number | null;
    title: string;
    items?: string[];
    amount: number;
    method: string;
    date?: string | null;
    status: 'pending' | 'paid' | 'cancelled' | string;
};
type Props = { orders?: Paged<Order>; stats?: { total: number; paidTotal: number; pending: number } };

function statusBadge(status: string, tp: (key: TranslationKey) => string) {
    if (status === 'paid')
        return (
            <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">
                {tp('page.paid')}
            </span>
        );
    if (status === 'cancelled')
        return (
            <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">
                {tp('page.cancelled_label')}
            </span>
        );
    return (
        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
            {tp('page.waiting_confirmation')}
        </span>
    );
}

export default function Index({ orders, stats }: Props) {
    const { t: tp } = useTranslation();
    const rows = orders?.data ?? [];
    const total = stats?.paidTotal ?? 0;

    return (
        <LmsShell title={tp('portal.order_history')} nav="student">
            <Head title="Orders" />
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">{tp('portal.order_history')}</h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tp('page.orders_intro')}</p>
                </div>
                <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                >
                    <Download className="size-4" /> {tp('page.download_all_history')}
                </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-3">
                <StatCard label={tp('page.total_purchases_label')} value={stats?.total ?? rows.length} tone="teal" />
                <StatCard label={tp('page.total_spent_label')} value={formatKyat(total)} tone="blue" />
                <StatCard label={tp('page.waiting_confirmation')} value={stats?.pending ?? 0} tone="amber" />
            </div>

            {rows.length === 0 ? (
                <EmptyState
                    className="mt-8"
                    icon={<Package className="size-10" />}
                    title={tp('page.no_purchase_history_yet')}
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
                <div className="mt-6 flex flex-col gap-4">
                    {rows.map((o) => (
                        <article
                            key={o.orderId}
                            className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                        >
                            <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-slate-950 font-mono text-lg font-bold text-white dark:bg-slate-800">
                                {o.title
                                    .split(' ')
                                    .map((w) => w[0])
                                    .slice(0, 2)
                                    .join('')}
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="font-extrabold leading-snug text-slate-900 dark:text-white">{o.title}</h2>
                                    {statusBadge(o.status, tp)}
                                </div>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    {o.id} · {formatDate(o.date)} · {o.method}
                                </p>
                                {o.items && o.items.length > 1 && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{o.items.join(' · ')}</p>}
                            </div>
                            <span className="shrink-0 font-extrabold text-slate-900 dark:text-white">{formatKyat(o.amount)}</span>
                            <div className="flex shrink-0 gap-2">
                                {o.courseId && o.status === 'paid' && (
                                    <Link
                                        href={`/student/courses/${o.courseId}/learn`}
                                        className="rounded-lg bg-slate-950 px-3 py-2 text-xs font-bold text-white hover:bg-teal-600 dark:bg-teal-600 dark:hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        {tp('page.open_course')}
                                    </Link>
                                )}
                                {o.status === 'paid' && (
                                    <Link
                                        href="/student/refunds"
                                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        {tp('page.request_refund_label')}
                                    </Link>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}
            {orders && <Pager page={orders} />}
        </LmsShell>
    );
}

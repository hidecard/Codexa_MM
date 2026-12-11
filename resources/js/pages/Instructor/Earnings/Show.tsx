import { Head, Link } from '@inertiajs/react';
import { ChevronLeft, Download } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { SectionCard } from '@/components/lms/section-card';
import { BookOpen, Star, Users, Wallet } from 'lucide-react';
import { formatDate, formatKyat, formatNumber } from '@/lib/format';
import { BarChart, PageIntro, Pill, btnGhostCls, inkCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { useTranslation } from '@/lib/i18n';

type EarningCourse = {
    id: number;
    title: string;
    price: number;
    students: number;
    rating: number;
    revenue: number;
};

type CourseEarning = { id: number; title: string; price: number; students: number; revenue: number; share: number };
type PayoutRow = { id: string; amount: number; method: string; date: string | null; status: string };

type Props = {
    course: EarningCourse;
    monthlyShare: { label: string; value: number }[];
    courseEarnings: CourseEarning[];
    payouts: PayoutRow[];
};

export default function Show({ course, monthlyShare, courseEarnings, payouts }: Props) {
    const { t: tp } = useTranslation();
    const c = course;
    const revenue = c.revenue;
    const share = Math.round(revenue * 0.5);
    const shareMax = Math.max(1, ...monthlyShare.map((m) => m.value));

    return (
        <LmsShell title={tp('page.instructor_earnings_detail_title')} nav="instructor">
            <Head title={tp('page.instructor_earnings_detail_named', { title: c.title })} />
            <PageIntro
                eyebrow="INSTRUCTOR"
                title={tp('page.instructor_earnings_detail_title')}
                description={tp('page.instructor_earnings_detail_intro')}
                actions={
                    <>
                        <Link href="/instructor/earnings" className={btnGhostCls}>
                            <ChevronLeft className="size-4" /> {tp('page.instructor_earnings_summary_link')}
                        </Link>
                        <button type="button" className={btnGhostCls}>
                            <Download className="size-4" /> {tp('page.instructor_download_detail_csv')}
                        </button>
                    </>
                }
            />

            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
                <StatCard label={tp('page.course')} value={c.title} icon={BookOpen} tone="purple" />
                <StatCard
                    label={tp('page.total_students')}
                    value={tp('page.instructor_people_count', { count: formatNumber(c.students) })}
                    icon={Users}
                    tone="blue"
                />
                <StatCard label={tp('page.instructor_total_revenue_label')} value={formatKyat(revenue)} icon={Wallet} tone="teal" />
                <StatCard label={tp('page.instructor_your_share_50')} value={formatKyat(share)} sub={`Rating ${c.rating}`} icon={Star} tone="amber" />
            </div>

            <div className="mt-6 grid items-start gap-5 xl:grid-cols-2">
                <SectionCard title={tp('page.instructor_course_breakdown')}>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <caption className="sr-only">{tp('page.instructor_course_breakdown')}</caption>
                            <thead>
                                <tr className={`border-b border-slate-200 text-left dark:border-[#1e2c52] ${mutedCls}`}>
                                    <th scope="col" className="py-2 pr-3 font-semibold">
                                        {tp('page.course')}
                                    </th>
                                    <th scope="col" className="py-2 pr-3 font-semibold">
                                        {tp('page.instructor_price_label')}
                                    </th>
                                    <th scope="col" className="py-2 pr-3 font-semibold">
                                        {tp('page.student')}
                                    </th>
                                    <th scope="col" className="py-2 pr-3 font-semibold">
                                        {tp('page.instructor_revenue_label')}
                                    </th>
                                    <th scope="col" className="py-2 font-semibold">
                                        {tp('page.instructor_share_50_label')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-[#18264a]">
                                {courseEarnings.map((x) => (
                                    <tr key={x.id} className={x.id === c.id ? 'bg-teal-50/50 dark:bg-teal-950/20' : ''}>
                                        <td className={`py-2.5 pr-3 font-bold ${inkCls}`}>{x.title}</td>
                                        <td className={`py-2.5 pr-3 ${mutedCls}`}>{formatKyat(x.price)}</td>
                                        <td className={`py-2.5 pr-3 ${mutedCls}`}>{formatNumber(x.students)}</td>
                                        <td className={`py-2.5 pr-3 font-bold ${inkCls}`}>{formatKyat(x.revenue)}</td>
                                        <td className="py-2.5 font-bold text-teal-700 dark:text-teal-300">{formatKyat(x.share)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </SectionCard>

                <SectionCard title={tp('page.instructor_monthly_share_trend')}>
                    <BarChart data={monthlyShare} max={Math.ceil(shareMax)} />
                </SectionCard>
            </div>

            <SectionCard title={tp('page.instructor_payout_history_detail')}>
                {payouts.length === 0 ? (
                    <p className={`text-sm ${mutedCls}`}>{tp('page.instructor_no_payout_history')}</p>
                ) : (
                    <div>
                        {payouts.map((p) => (
                            <div key={p.id} className="flex flex-wrap items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-[#18264a]">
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
            </SectionCard>
        </LmsShell>
    );
}

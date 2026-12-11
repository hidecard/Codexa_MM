import { Head } from '@inertiajs/react';
import { BookOpen, Download, TrendingUp, Users } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { SectionCard } from '@/components/lms/section-card';
import { formatKyat, formatNumber } from '@/lib/format';
import { BarChart, PageIntro, btnGhostCls, inkCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { useTranslation } from '@/lib/i18n';

type TopCourse = { id: number; title: string; instructor: string; students: number; rating: number; price: number; revenue: number };
type Share = { name: string; pct: number; amount: number; col: string };

type Props = {
    stats: {
        totalRevenue: number;
        revenueChange: number | null;
        totalEnrollments: number;
        enrollChange: number | null;
        activeStudents: number;
        totalStudents: number;
        avgCompletion: number;
    };
    monthlyRevenue: { label: string; value: number }[];
    monthlyEnrollments: { label: string; value: number }[];
    categoryShare: Share[];
    paymentMix: Share[];
    topCourses: TopCourse[];
    funnel: { label: string; value: number }[];
};

export default function Index({ stats, monthlyRevenue, monthlyEnrollments, categoryShare, paymentMix, topCourses, funnel }: Props) {
    const { t: tp } = useTranslation();
    const maxFunnel = Math.max(1, ...funnel.map((f) => f.value));
    const revenueMax = Math.max(1, ...monthlyRevenue.map((m) => m.value));
    const enrollMax = Math.max(1, ...monthlyEnrollments.map((m) => m.value));
    const changeLabel = (v: number | null) =>
        v === null ? tp('page.no_previous_period_data') : tp('page.compared_to_previous_period', { arrow: v >= 0 ? '▲' : '▼', percent: Math.abs(v) });
    const completionRate = funnel.length > 0 && funnel[0].value > 0 ? ((funnel[funnel.length - 2]?.value ?? 0) / funnel[0].value) * 100 : 0;

    return (
        <LmsShell title="Reports & Analytics" nav="admin">
            <Head title="Reports & Analytics" />
            <PageIntro
                eyebrow="ADMIN"
                title="Reports & Analytics"
                description={tp('page.admin_reports_intro')}
                actions={
                    <button type="button" className={btnGhostCls}>
                        <Download className="size-4" /> {tp('page.download_csv')}
                    </button>
                }
            />

            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
                <StatCard
                    label={tp('page.total_revenue_6_months')}
                    value={formatKyat(stats.totalRevenue)}
                    sub={changeLabel(stats.revenueChange)}
                    icon={TrendingUp}
                    tone="teal"
                />
                <StatCard
                    label={tp('page.new_enrollments_6_months')}
                    value={formatNumber(stats.totalEnrollments)}
                    sub={changeLabel(stats.enrollChange)}
                    icon={Users}
                    tone="blue"
                />
                <StatCard
                    label={tp('page.active_students_label')}
                    value={`${formatNumber(stats.activeStudents)} / ${formatNumber(stats.totalStudents)}`}
                    sub={stats.totalStudents > 0 ? `${Math.round((stats.activeStudents / stats.totalStudents) * 100)}% active` : tp('page.no_students_yet')}
                    icon={Users}
                    tone="purple"
                />
                <StatCard
                    label={tp('page.average_completion_rate')}
                    value={`${stats.avgCompletion}%`}
                    sub={tp('page.based_on_lesson_completion')}
                    icon={BookOpen}
                    tone="amber"
                />
            </div>

            <div className="mt-6 grid items-start gap-5 xl:grid-cols-2">
                <SectionCard title={tp('page.monthly_revenue_lakh_kyat')}>
                    <BarChart data={monthlyRevenue} max={Math.ceil(revenueMax)} />
                </SectionCard>
                <SectionCard title={tp('page.enrollment_trend_monthly')}>
                    <BarChart data={monthlyEnrollments} max={Math.ceil(enrollMax)} unit={tp('page.people_unit')} />
                </SectionCard>
            </div>

            <div className="mt-6 grid items-start gap-5 xl:grid-cols-2">
                <SectionCard title={tp('page.revenue_share_by_category')}>
                    {categoryShare.length === 0 ? (
                        <p className={`text-sm ${mutedCls}`}>{tp('page.no_approved_revenue')}</p>
                    ) : (
                        <div className="space-y-3">
                            {categoryShare.map((c) => (
                                <div key={c.name}>
                                    <div className="flex justify-between text-[.82rem] font-bold">
                                        <span className={inkCls}>{c.name}</span>
                                        <span className={mutedCls}>
                                            {c.pct}% · {formatKyat(c.amount)}
                                        </span>
                                    </div>
                                    <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-[#12234a]">
                                        <div className="h-full rounded-full" style={{ width: `${c.pct}%`, background: c.col }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </SectionCard>
                <SectionCard title={tp('page.revenue_by_payment_method_label')}>
                    {paymentMix.length === 0 ? (
                        <p className={`text-sm ${mutedCls}`}>{tp('page.no_approved_revenue')}</p>
                    ) : (
                        <div className="space-y-3">
                            {paymentMix.map((m) => (
                                <div key={m.name}>
                                    <div className="flex justify-between text-[.82rem] font-bold">
                                        <span className={inkCls}>{m.name}</span>
                                        <span className={mutedCls}>
                                            {m.pct}% · {formatKyat(m.amount)}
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
            </div>

            <div className="mt-6 grid items-start gap-5 xl:grid-cols-2">
                <SectionCard title={tp('page.top_courses_label')}>
                    {topCourses.length === 0 ? (
                        <p className={`text-sm ${mutedCls}`}>{tp('page.no_courses_yet')}</p>
                    ) : (
                        <div>
                            {topCourses.map((c, i) => (
                                <div
                                    key={c.id}
                                    className="flex flex-wrap items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-[#18264a]"
                                >
                                    <span className={`w-6 flex-none text-center text-sm font-extrabold ${mutedCls}`}>{i + 1}</span>
                                    <div className="min-w-0 flex-1">
                                        <p className={`truncate text-[.9rem] font-bold ${inkCls}`}>{c.title}</p>
                                        <p className={`mt-0.5 text-[.76rem] ${mutedCls}`}>
                                            {tp('page.students_rating_label', { students: formatNumber(c.students), rating: c.rating })}
                                        </p>
                                    </div>
                                    <span className={`text-[.9rem] font-extrabold ${inkCls}`}>{formatKyat(c.revenue)}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </SectionCard>
                <SectionCard title={tp('page.learner_journey_funnel')}>
                    <div className="space-y-3">
                        {funnel.map((f) => (
                            <div key={f.label}>
                                <div className="flex justify-between text-[.82rem] font-bold">
                                    <span className={inkCls}>{f.label}</span>
                                    <span className={mutedCls}>{formatNumber(f.value)}</span>
                                </div>
                                <div aria-hidden="true" className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-[#12234a]">
                                    <div
                                        className="h-full rounded-full bg-teal-600 dark:bg-teal-400"
                                        style={{ width: `${Math.round((f.value / maxFunnel) * 100)}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                    <p className={`mt-4 text-[.8rem] ${mutedCls}`}>{tp('page.course_completion_rate_label', { percent: completionRate.toFixed(1) })}</p>
                </SectionCard>
            </div>
        </LmsShell>
    );
}

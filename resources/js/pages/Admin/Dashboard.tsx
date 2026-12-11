import { Head, Link } from '@inertiajs/react';
import { BookOpen, Download, Plus, Star, TrendingUp, Users, Video } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { SectionCard } from '@/components/lms/section-card';
import { formatKyat, formatNumber } from '@/lib/format';
import { BarChart, LmsCard, PageIntro, Pill, btnAccentCls, btnGhostCls, inkCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type TopCourse = { id: number; title: string; instructor: string; students: number; rating: number; price: number; revenue: number };
type RecentPayment = { id: string; n: string; item: string; method: string; amount: number; date: string; status: string };
type PayMix = { name: string; pct: number; amount: number; col: string };
type Task = { title: string; desc: string; count: number; href: string };
type LiveToday = { title: string; instructor: string; time: string; when: string; joined: number; liveNow: boolean } | null;

type Props = {
    stats: {
        monthRevenue: number;
        monthRevenueChange: number | null;
        totalStudents: number;
        newStudentsWeek: number;
        totalCourses: number;
        publishedCourses: number;
        draftCourses: number;
        reviewCourses: number;
        avgCompletion: number;
        activeToday: number;
    };
    monthlyRevenue: { label: string; value: number }[];
    monthlyRevenueTotal: number;
    topCourses: TopCourse[];
    recentPayments: RecentPayment[];
    paymentMix: PayMix[];
    tasks: Task[];
    liveToday: LiveToday;
};

const QUICK_LINKS: { label?: string; labelKey?: TranslationKey; href: string }[] = [
    { labelKey: 'page.manage_courses_label', href: '/admin/academy/courses' },
    { labelKey: 'page.manage_students_label', href: '/admin/academy/students' },
    { labelKey: 'page.payments', href: '/admin/academy/payments' },
    { labelKey: 'page.manage_instructors_label', href: '/admin/academy/instructors' },
    { labelKey: 'page.manage_live_label', href: '/admin/academy/live-classes' },
    { labelKey: 'page.manage_reviews_label', href: '/admin/academy/reviews' },
    { labelKey: 'page.manage_coupons_label', href: '/admin/academy/coupons' },
    { label: 'Reports & Analytics', href: '/admin/reports' },
    { labelKey: 'page.manage_announcements_label', href: '/admin/academy/announcements' },
    { label: 'Support Tickets', href: '/admin/academy/tickets' },
    { label: 'Quiz & Assignment', href: '/admin/academy/quizzes' },
    { labelKey: 'page.build_curriculum_label', href: '/admin/academy/curriculum' },
    { labelKey: 'page.manage_refunds_label', href: '/admin/academy/refunds' },
    { label: 'Staff & Roles', href: '/admin/academy/staff' },
    { label: 'Platform Settings', href: '/admin/settings' },
    { label: 'Certificate Template', href: '/admin/academy/cert-templates' },
];

const MYANMAR_MONTHS = ['ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်', 'ဇူလိုင်', 'ဩဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ'];

export default function Dashboard({ stats, monthlyRevenue, monthlyRevenueTotal, topCourses, recentPayments, paymentMix, tasks, liveToday }: Props) {
    const { t: tp } = useTranslation();
    const now = new Date();
    const monthLabel = `${MYANMAR_MONTHS[now.getMonth()]} ${now.getFullYear()}`;
    const chartMax = Math.max(1, ...monthlyRevenue.map((m) => m.value));
    const revenueChange =
        stats.monthRevenueChange === null
            ? tp('page.no_previous_month_data')
            : `${stats.monthRevenueChange >= 0 ? '▲' : '▼'} ${Math.abs(stats.monthRevenueChange)}%`;

    return (
        <LmsShell title="Admin Dashboard" nav="admin">
            <Head title="Admin Dashboard" />
            <PageIntro
                eyebrow="ADMIN"
                title="Admin Dashboard"
                description={tp('page.admin_dashboard_description', { month: monthLabel })}
                actions={
                    <>
                        <button type="button" className={btnGhostCls}>
                            <Download className="size-4" /> {tp('page.download_report')}
                        </button>
                        <Link href="/admin/academy/courses" className={btnAccentCls}>
                            <Plus className="size-4" /> {tp('page.add_new_course')}
                        </Link>
                    </>
                }
            />

            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
                <StatCard label={tp('page.revenue_this_month')} value={formatKyat(stats.monthRevenue)} sub={revenueChange} icon={TrendingUp} tone="teal" />
                <StatCard
                    label={tp('page.total_students_new_this_week')}
                    value={tp('page.people_count', { count: formatNumber(stats.totalStudents) })}
                    sub={`▲ ${tp('page.people_count', { count: stats.newStudentsWeek })}`}
                    icon={Users}
                    tone="blue"
                />
                <StatCard
                    label={tp('page.total_courses_published_draft', { published: stats.publishedCourses, draft: stats.draftCourses })}
                    value={tp('page.items_count', { count: stats.totalCourses })}
                    sub={`${stats.reviewCourses} review`}
                    icon={BookOpen}
                    tone="purple"
                />
                <StatCard
                    label={tp('page.average_completion_active_today', { count: stats.activeToday })}
                    value={`${stats.avgCompletion}%`}
                    sub={tp('page.based_on_lesson_completion')}
                    icon={Star}
                    tone="amber"
                />
            </div>

            <div className="mt-6 grid items-start gap-5 xl:grid-cols-3">
                <div className="min-w-0 space-y-6 xl:col-span-2">
                    <SectionCard title={tp('page.monthly_revenue_lakh')}>
                        <p className={`text-[.83rem] ${mutedCls}`}>{tp('page.last_six_months_total', { value: formatKyat(monthlyRevenueTotal) })}</p>
                        <BarChart data={monthlyRevenue} max={Math.ceil(chartMax)} />
                    </SectionCard>

                    <SectionCard
                        title={tp('page.top_revenue_courses')}
                        action={
                            <Link href="/admin/academy/courses" className={btnGhostCls}>
                                {tp('page.manage_all_courses')}
                            </Link>
                        }
                    >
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
                                                {c.instructor} · {tp('page.course_students_rating', { students: formatNumber(c.students), rating: c.rating })}
                                            </p>
                                        </div>
                                        <span className={`text-[.9rem] font-extrabold ${inkCls}`}>{formatKyat(c.revenue)}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </SectionCard>

                    <SectionCard
                        title={tp('page.recent_enrollments')}
                        action={
                            <Link href="/admin/academy/payments" className={btnGhostCls}>
                                {tp('page.view_all_payments')}
                            </Link>
                        }
                    >
                        {recentPayments.length === 0 ? (
                            <p className={`text-sm ${mutedCls}`}>{tp('page.no_payments_yet')}</p>
                        ) : (
                            <div>
                                {recentPayments.map((t) => (
                                    <div
                                        key={t.id}
                                        className="flex flex-wrap items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-[#18264a]"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className={`text-[.9rem] font-bold ${inkCls}`}>{t.n}</p>
                                            <p className={`mt-0.5 text-[.76rem] ${mutedCls}`}>
                                                {t.item} · {t.method} · {t.date}
                                            </p>
                                        </div>
                                        <span className={`text-[.9rem] font-extrabold ${inkCls}`}>{formatKyat(t.amount)}</span>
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
                                ))}
                            </div>
                        )}
                    </SectionCard>
                </div>

                <div className="min-w-0 space-y-6">
                    <SectionCard title={tp('page.pending_tasks')}>
                        <div className="space-y-2">
                            {tasks.map((t) => (
                                <Link
                                    key={t.title}
                                    href={t.href}
                                    className="flex items-center gap-3 rounded-xl bg-slate-50 p-3.5 transition hover:bg-slate-100 dark:bg-[#12234a] dark:hover:bg-[#18264a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                >
                                    <span className="grid size-8 flex-none place-items-center rounded-full bg-amber-500/15 text-sm font-extrabold text-amber-700 dark:text-amber-300">
                                        {t.count}
                                    </span>
                                    <span className="min-w-0">
                                        <span className={`block text-[.86rem] font-bold ${inkCls}`}>{t.title}</span>
                                        <span className={`block text-[.76rem] ${mutedCls}`}>{t.desc}</span>
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </SectionCard>

                    <SectionCard title={tp('page.revenue_by_payment_method')}>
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

                    <LmsCard className="p-5">
                        <div className="flex items-center gap-2">
                            <Video className="size-4 text-rose-600" />
                            <h2 className={`text-[1.05rem] font-extrabold ${inkCls}`}>{tp('page.today_live_class')}</h2>
                        </div>
                        {liveToday ? (
                            <>
                                <p className={`mt-2 text-[.9rem] font-bold ${inkCls}`}>{liveToday.title}</p>
                                <p className={`mt-1 text-[.8rem] ${mutedCls}`}>
                                    {tp('page.instructor_when_time', { instructor: liveToday.instructor, when: liveToday.when, time: liveToday.time })}
                                    {liveToday.liveNow ? ' · LIVE NOW' : ''}
                                </p>
                            </>
                        ) : (
                            <p className={`mt-2 text-[.86rem] ${mutedCls}`}>{tp('page.no_live_class_today')}</p>
                        )}
                        <Link href="/admin/academy/live-classes" className={`${btnGhostCls} mt-4 w-full`}>
                            {tp('page.view_session')}
                        </Link>
                    </LmsCard>
                </div>
            </div>

            <LmsCard className="mt-6 p-5 sm:p-6">
                <h2 className={`text-[1.05rem] font-extrabold ${inkCls}`}>{tp('page.admin_quick_links')}</h2>
                <div className="mt-4 flex flex-wrap gap-2.5">
                    {QUICK_LINKS.map((l) => (
                        <Link key={l.href} href={l.href} className={btnGhostCls}>
                            {l.labelKey ? tp(l.labelKey) : l.label}
                        </Link>
                    ))}
                </div>
            </LmsCard>
        </LmsShell>
    );
}

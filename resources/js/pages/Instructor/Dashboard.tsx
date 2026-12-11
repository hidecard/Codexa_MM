import { Head, Link, usePage } from '@inertiajs/react';
import { BookOpen, MessageCircleQuestion, Star, Users, Video, Wallet } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { SectionCard } from '@/components/lms/section-card';
import { formatDate, formatKyat, formatNumber } from '@/lib/format';
import { Avatar, BarChart, LmsCard, PageIntro, Pill, Stars, btnAccentCls, btnGhostCls, inkCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { useTranslation } from '@/lib/i18n';

type Stats = {
    courses: number;
    publishedCourses: number;
    draftCourses: number;
    students: number;
    newStudents: number;
    shareTotal: number;
    avgRating: number;
    reviewsTotal: number;
};

type Review = { id: number; name: string; init: string; col: string; stars: number; date: string | null; course: string; text: string };
type Question = { id: number; q: string; student: string; lesson: string; time: string | null };
type LiveItem = { title: string; when: string; time: string; joined: number; liveNow: boolean };

type Props = {
    stats: Stats;
    monthlyShare: { label: string; value: number }[];
    recentReviews: Review[];
    unansweredQuestions: Question[];
    unansweredCount: number;
    upcomingLive: LiveItem[];
};

export default function Dashboard({ stats, monthlyShare, recentReviews, unansweredQuestions, unansweredCount, upcomingLive }: Props) {
    const { t: tp } = useTranslation();
    const { auth } = usePage<{ auth: { user: { name: string } | null } }>().props;
    const name = auth?.user?.name ?? '';
    const shareMax = Math.max(1, ...monthlyShare.map((m) => m.value));

    return (
        <LmsShell title="Instructor Dashboard" nav="instructor">
            <Head title="Instructor Dashboard" />
            <PageIntro
                eyebrow="INSTRUCTOR"
                title="Instructor Dashboard"
                description={tp('page.instructor_greeting', { name })}
                actions={
                    <>
                        <Link href="/instructor/earnings" className={btnGhostCls}>
                            <Wallet className="size-4" /> {tp('page.view_earnings')}
                        </Link>
                        <Link href="/instructor/courses/create" className={btnAccentCls}>
                            + {tp('page.create_new_course')}
                        </Link>
                    </>
                }
            />

            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
                <StatCard
                    label={tp('page.own_courses_published', { count: stats.publishedCourses })}
                    value={tp('page.items_count', { count: formatNumber(stats.courses) })}
                    sub={`${stats.draftCourses} draft`}
                    icon={BookOpen}
                    tone="purple"
                />
                <StatCard
                    label={tp('page.total_course_students')}
                    value={tp('page.people_count', { count: formatNumber(stats.students) })}
                    sub={tp('page.new_this_week_count', { count: formatNumber(stats.newStudents) })}
                    icon={Users}
                    tone="blue"
                />
                <StatCard
                    label={tp('page.total_share_50')}
                    value={formatKyat(stats.shareTotal)}
                    sub={tp('page.based_on_approved_sales')}
                    icon={Wallet}
                    tone="teal"
                />
                <StatCard
                    label={tp('page.average_rating_reviews', { count: formatNumber(stats.reviewsTotal) })}
                    value={stats.avgRating.toFixed(1)}
                    sub={tp('page.questions_count', { count: unansweredCount })}
                    icon={Star}
                    tone="amber"
                />
            </div>

            <div className="mt-6 grid items-start gap-5 xl:grid-cols-3">
                <div className="min-w-0 space-y-6 xl:col-span-2">
                    <SectionCard
                        title={tp('page.monthly_share_lakh')}
                        action={
                            <Link href="/instructor/earnings" className={btnGhostCls}>
                                {tp('page.details')}
                            </Link>
                        }
                    >
                        <p className={`text-[.83rem] ${mutedCls}`}>{tp('page.share_explanation')}</p>
                        <BarChart data={monthlyShare} max={Math.ceil(shareMax)} />
                    </SectionCard>

                    <SectionCard
                        title={tp('page.recent_reviews')}
                        action={
                            <Link href="/instructor/reviews" className={btnGhostCls}>
                                {tp('page.all_reviews')}
                            </Link>
                        }
                    >
                        <div>
                            {recentReviews.length === 0 ? (
                                <p className={`text-[.86rem] ${mutedCls}`}>{tp('page.no_reviews_yet')}</p>
                            ) : (
                                recentReviews.map((r) => (
                                    <div key={r.id} className="flex gap-3.5 border-b border-slate-100 py-3.5 last:border-0 dark:border-[#18264a]">
                                        <Avatar init={r.init} color={r.col} />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className={`text-[.88rem] font-bold ${inkCls}`}>{r.name}</p>
                                                <Stars value={r.stars} />
                                                <span className={`text-[.74rem] font-semibold ${mutedCls}`}>{formatDate(r.date)}</span>
                                            </div>
                                            <p className={`mt-0.5 text-[.76rem] font-semibold ${mutedCls}`}>{r.course}</p>
                                            <p className={`mt-1 text-[.86rem] leading-relaxed ${mutedCls}`}>{r.text}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </SectionCard>
                </div>

                <div className="min-w-0 space-y-6">
                    <SectionCard title={tp('page.unanswered_questions')}>
                        <div className="space-y-3">
                            {unansweredQuestions.length === 0 ? (
                                <p className={`text-[.86rem] ${mutedCls}`}>{tp('page.no_unanswered_questions')}</p>
                            ) : (
                                unansweredQuestions.map((q) => (
                                    <div key={q.id} className="rounded-xl bg-slate-50 p-3.5 dark:bg-[#12234a]">
                                        <p className={`text-[.86rem] font-bold leading-snug ${inkCls}`}>{q.q}</p>
                                        <p className={`mt-1.5 text-[.76rem] ${mutedCls}`}>
                                            {q.student} · {q.lesson} · {formatDate(q.time)}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                        <Link href="/instructor/qa" className={`${btnAccentCls} mt-4 w-full`}>
                            <MessageCircleQuestion className="size-4" /> {tp('page.answer_questions')}
                        </Link>
                    </SectionCard>

                    <SectionCard title={tp('page.upcoming_live_sessions')}>
                        <div className="space-y-3">
                            {upcomingLive.length === 0 ? (
                                <p className={`text-[.86rem] ${mutedCls}`}>{tp('page.no_upcoming_live_session')}</p>
                            ) : (
                                upcomingLive.map((s) => (
                                    <div key={s.title} className="rounded-xl bg-slate-50 p-3.5 dark:bg-[#12234a]">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className={`min-w-0 flex-1 text-[.88rem] font-bold leading-snug ${inkCls}`}>{s.title}</p>
                                            {s.liveNow && <Pill tone="rose">LIVE NOW</Pill>}
                                        </div>
                                        <p className={`mt-1.5 text-[.78rem] ${mutedCls}`}>
                                            {s.when} · {s.time}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                        <Link href="/instructor/live-host" className={`${btnGhostCls} mt-4 w-full`}>
                            <Video className="size-4" /> {tp('page.manage_live')}
                        </Link>
                    </SectionCard>
                </div>
            </div>

            <LmsCard className="mt-6 p-5 sm:p-6">
                <h2 className={`text-[1.05rem] font-extrabold ${inkCls}`}>{tp('page.quick_actions')}</h2>
                <div className="mt-4 flex flex-wrap gap-2.5">
                    <Link href="/instructor/students" className={btnGhostCls}>
                        <Users className="size-4" /> {tp('page.students_label')}
                    </Link>
                    <Link href="/instructor/assignments" className={btnGhostCls}>
                        <BookOpen className="size-4" /> Assignments
                    </Link>
                    <Link href="/instructor/quizzes" className={btnGhostCls}>
                        <Star className="size-4" /> Quizzes
                    </Link>
                    <Link href="/instructor/announcements" className={btnGhostCls}>
                        {tp('page.announcements')}
                    </Link>
                </div>
            </LmsCard>
        </LmsShell>
    );
}

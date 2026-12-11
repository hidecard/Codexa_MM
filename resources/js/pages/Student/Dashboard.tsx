import { Head, Link, usePage } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { SectionCard } from '@/components/lms/section-card';
import { ProgressBar } from '@/components/lms/progress-bar';
import { formatMinutes } from '@/lib/format';
import { BookOpen, CalendarDays, Flame, PlayCircle, Radio, Trophy, Video } from 'lucide-react';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type EnrollmentCard = {
    id: number;
    status: string;
    progress: number;
    completed_lessons: number;
    total_lessons: number;
    course: { id: number; title: string; slug: string; category?: string | null; instructor?: string | null; thumbnail?: string | null };
    continue_lesson: { id: number; title: string } | null;
};

type Props = {
    enrollments?: EnrollmentCard[];
    stats?: { enrolled: number; active: number; completed: number };
    assignments?: { id: number; title: string; due_at?: string | null; course?: { id: number; title: string } | null }[];
    activities?: { id: number; lesson?: string | null; course?: string | null; is_completed: boolean; updated_at?: string | null }[];
    certificates?: { id: number; certificate_number: string; issued_at?: string | null; course?: string | null }[];
    notifications?: { id: number; title: string; message: string; is_read: boolean; created_at?: string | null }[];
    weeklyActivity?: { day: string; minutes: number }[];
    totalWatchMinutes?: number;
    liveClasses?: { id: number; title: string; instructor: string; time: string; liveNow: boolean; status: string }[];
    leaderboard?: { rank: number; name: string; xp: number; you: boolean }[];
};

/* SAMPLE DATA — fallback only, shown when no real data exists yet (from prototype). */
const SAMPLE_WEEK = [
    { day: 'တနင်္လာ', minutes: 35 },
    { day: 'အင်္ဂါ', minutes: 50 },
    { day: 'ဗုဒ္ဓဟူး', minutes: 25 },
    { day: 'ကြာသပတေး', minutes: 45 },
    { day: 'သောကြာ', minutes: 20 },
    { day: 'စနေ', minutes: 41 },
    { day: 'တနင်္ဂနွေ', minutes: 0 },
];
const QUICK_LINKS: { href: string; label?: string; labelKey?: TranslationKey; subKey: TranslationKey; icon: typeof Video }[] = [
    { href: '/student/live-classes', label: 'Live Classes', subKey: 'page.live_classes_sub', icon: Video },
    { href: '/student/community', label: 'Community', subKey: 'page.discussions_sub', icon: BookOpen },
    { href: '/student/leaderboard', label: 'Leaderboard', subKey: 'page.rankings_sub', icon: Trophy },
    { href: '/student/schedule', labelKey: 'page.schedule', subKey: 'page.this_week_plan', icon: CalendarDays },
];

export default function Dashboard({
    enrollments = [],
    stats = { enrolled: 0, active: 0, completed: 0 },
    assignments = [],
    activities = [],
    certificates = [],
    weeklyActivity,
    totalWatchMinutes = 0,
    liveClasses = [],
    leaderboard = [],
}: Props) {
    const { t: tp } = useTranslation();
    const { auth } = usePage<{ auth?: { user?: { name?: string | null } } }>().props;
    const userName = auth?.user?.name?.split(' ')[0] ?? tp('page.student');
    const continueItem = enrollments.find((e) => e.continue_lesson && (e.status === 'active' || e.status === 'completed'));
    const week = weeklyActivity && weeklyActivity.length > 0 ? weeklyActivity : SAMPLE_WEEK;
    const maxMinutes = Math.max(1, ...week.map((d) => d.minutes));
    const weekTotal = week.reduce((s, d) => s + d.minutes, 0);

    return (
        <LmsShell title="Dashboard" nav="student">
            <Head title="Dashboard" />
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                        {tp('page.greeting', { name: userName })}
                    </h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tp('page.keep_learning_today')}</p>
                </div>
                <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-900">
                    <Flame className="size-4 text-amber-500" />
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white">{tp('page.days_count', { count: 12 })}</span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{tp('page.learning_streak')}</span>
                </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
                <StatCard label={tp('page.enrolled_courses')} value={stats.enrolled} tone="teal" />
                <StatCard
                    label={tp('page.total_learning_time')}
                    value={totalWatchMinutes > 0 ? formatMinutes(totalWatchMinutes) : tp('page.this_week_suffix', { value: formatMinutes(weekTotal) })}
                    tone="blue"
                />
                <StatCard label={tp('page.certificates_earned')} value={certificates.length} tone="purple" />
                <StatCard label={tp('page.completed_courses')} value={stats.completed} tone="amber" />
            </div>

            {continueItem && continueItem.continue_lesson && (
                <section className="mt-6 rounded-3xl bg-slate-950 p-6 text-white dark:bg-slate-800 sm:p-8">
                    <p className="text-sm font-bold uppercase tracking-wider text-teal-300">{tp('page.continue_learning_label')}</p>
                    <h2 className="mt-2 text-2xl font-extrabold">{continueItem.course.title}</h2>
                    <p className="mt-1 text-slate-300">{tp('page.next_lesson', { title: continueItem.continue_lesson.title })}</p>
                    <div className="mt-4">
                        <ProgressBar value={continueItem.progress} tone="teal" />
                    </div>
                    <p className="mt-2 text-sm text-slate-300">
                        {tp('page.lessons_progress', {
                            completed: continueItem.completed_lessons,
                            total: continueItem.total_lessons,
                            progress: continueItem.progress,
                        })}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                        <Link
                            href={`/student/courses/${continueItem.course.id}/lessons/${continueItem.continue_lesson.id}`}
                            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            <PlayCircle className="size-5" /> {tp('page.continue_lesson')}
                        </Link>
                        <Link
                            href={`/student/courses/${continueItem.course.id}/learn`}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-bold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            {tp('page.view_course')}
                        </Link>
                    </div>
                </section>
            )}

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <SectionCard
                        title={tp('page.this_week_learning_time')}
                        action={
                            <Link
                                href="/student/progress"
                                className="text-sm font-bold text-teal-600 dark:text-teal-300 hover:text-teal-700 dark:hover:text-teal-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            >
                                {tp('page.details')}
                            </Link>
                        }
                    >
                        <div className="flex h-36 items-end gap-2 pt-2">
                            {week.map((d) => (
                                <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
                                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{d.minutes > 0 ? d.minutes : ''}</span>
                                    <div
                                        className="w-full max-w-8 rounded-t-lg bg-teal-500/80"
                                        style={{ height: `${Math.max(4, (d.minutes / maxMinutes) * 96)}px` }}
                                    />
                                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{d.day.slice(0, 3)}</span>
                                </div>
                            ))}
                        </div>
                        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{tp('page.studied_this_week', { value: formatMinutes(weekTotal) })}</p>
                    </SectionCard>
                </div>

                <SectionCard
                    title={tp('page.upcoming_live_class')}
                    action={
                        <Link
                            href="/student/live-classes"
                            className="text-sm font-bold text-teal-600 dark:text-teal-300 hover:text-teal-700 dark:hover:text-teal-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            {tp('page.all')}
                        </Link>
                    }
                >
                    {liveClasses && liveClasses.length > 0 ? (
                        <ul className="space-y-3">
                            {liveClasses.map((live) => (
                                <li key={live.id}>
                                    <Link
                                        href={`/student/live-classes/${live.id}`}
                                        className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-900/40">
                                            <Radio className="size-5" />
                                        </span>
                                        <span>
                                            <span className="block font-bold text-slate-900 dark:text-white">{live.title}</span>
                                            <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                                                {live.instructor} · {live.time}
                                            </span>
                                            {live.liveNow && (
                                                <span className="mt-1 inline-block rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white">
                                                    {tp('page.live_now')}
                                                </span>
                                            )}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-slate-500 dark:text-slate-400">{tp('page.no_upcoming_live_class')}</p>
                    )}
                </SectionCard>
            </div>

            <section className="mt-8">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{tp('page.courses')}</h2>
                    <Link
                        href="/student/my-courses"
                        className="text-sm font-bold text-teal-600 dark:text-teal-300 hover:text-teal-700 dark:hover:text-teal-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                        {tp('page.view_all')}
                    </Link>
                </div>
                {enrollments.length === 0 ? (
                    <div className="mt-4 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
                        <BookOpen className="mx-auto size-10 text-slate-300" />
                        <p className="mt-3 font-semibold text-slate-700 dark:text-slate-200">{tp('page.no_courses_yet')}</p>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tp('page.find_course_to_start')}</p>
                        <Link
                            href="/courses"
                            className="mt-5 inline-flex rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white hover:bg-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            {tp('page.search_courses')}
                        </Link>
                    </div>
                ) : (
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                        {enrollments.slice(0, 4).map((e) => (
                            <article key={e.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        {e.course.category && (
                                            <p className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-300">{e.course.category}</p>
                                        )}
                                        <h3 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{e.course.title}</h3>
                                        {e.course.instructor && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{e.course.instructor}</p>}
                                    </div>
                                    <span
                                        className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${e.status === 'completed' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' : e.status === 'active' ? 'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'}`}
                                    >
                                        {e.status}
                                    </span>
                                </div>
                                <div className="mt-4">
                                    <ProgressBar value={e.progress} tone="teal" />
                                </div>
                                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                    {tp('page.lessons_progress', { completed: e.completed_lessons, total: e.total_lessons, progress: e.progress })}
                                </p>
                                <div className="mt-4">
                                    {e.status === 'active' || e.status === 'completed' ? (
                                        <Link
                                            href={`/student/courses/${e.course.id}/learn`}
                                            className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm font-bold text-white hover:bg-teal-600 dark:bg-teal-600 dark:hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                        >
                                            <PlayCircle className="size-4" /> {tp('page.open_course')}
                                        </Link>
                                    ) : (
                                        <span className="inline-flex rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-500 dark:bg-slate-800">
                                            {tp('page.waiting_for_approval')}
                                        </span>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
                <SectionCard
                    title={tp('page.assignments_due')}
                    action={
                        <Link
                            href="/student/assignments"
                            className="text-sm font-bold text-teal-600 dark:text-teal-300 hover:text-teal-700 dark:hover:text-teal-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            {tp('page.all')}
                        </Link>
                    }
                >
                    {assignments.length === 0 ? (
                        <p className="text-sm text-slate-500 dark:text-slate-400">{tp('page.no_assignments_yet')}</p>
                    ) : (
                        <ul className="space-y-3">
                            {assignments.slice(0, 5).map((a) => (
                                <li key={a.id} className="flex items-start justify-between gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{a.title}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {a.course?.title}
                                            {a.due_at ? ` · ${tp('page.due_date', { date: a.due_at })}` : ''}
                                        </p>
                                    </div>
                                    <Link
                                        href={`/student/assignments/${a.id}`}
                                        className="shrink-0 text-sm font-bold text-teal-600 dark:text-teal-300 hover:text-teal-700 dark:hover:text-teal-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        {tp('page.open')}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </SectionCard>

                <SectionCard
                    title="Leaderboard"
                    action={
                        <Link
                            href="/student/leaderboard"
                            className="text-sm font-bold text-teal-600 dark:text-teal-300 hover:text-teal-700 dark:hover:text-teal-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            {tp('page.all')}
                        </Link>
                    }
                >
                    {leaderboard && leaderboard.length > 0 ? (
                        <ul className="space-y-2">
                            {leaderboard.map((l) => (
                                <li
                                    key={l.rank}
                                    className={`flex items-center gap-3 rounded-xl p-3 ${l.you ? 'bg-teal-50 ring-1 ring-teal-200 dark:bg-teal-900/20 dark:ring-teal-800' : 'bg-slate-50 dark:bg-slate-800'}`}
                                >
                                    <span className="w-6 text-center text-sm font-extrabold text-amber-500">#{l.rank}</span>
                                    <span className="flex-1 font-bold text-slate-900 dark:text-white">
                                        {l.name}
                                        {l.you && (
                                            <span className="ml-2 rounded-full bg-teal-600 px-2 py-0.5 text-[11px] font-bold text-white">{tp('page.you')}</span>
                                        )}
                                    </span>
                                    <span className="text-sm font-bold text-slate-500 dark:text-slate-400">{l.xp.toLocaleString()} XP</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-slate-500 dark:text-slate-400">Leaderboard data not available.</p>
                    )}
                </SectionCard>

                <SectionCard title={tp('page.recent_activity')}>
                    {activities.length === 0 ? (
                        <p className="text-sm text-slate-500 dark:text-slate-400">{tp('page.learning_history_here')}</p>
                    ) : (
                        <ul className="space-y-3">
                            {activities.slice(0, 5).map((a) => (
                                <li key={a.id} className="flex items-start gap-3 text-sm">
                                    <span className={`mt-1.5 size-2 shrink-0 rounded-full ${a.is_completed ? 'bg-emerald-500' : 'bg-teal-500'}`} />
                                    <div>
                                        <p className="font-medium text-slate-900 dark:text-white">
                                            {a.is_completed ? tp('page.completed_activity') : tp('page.in_progress_activity')}: {a.lesson}
                                        </p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {a.course}
                                            {a.updated_at ? ` · ${a.updated_at}` : ''}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </SectionCard>

                <SectionCard title={tp('page.more_pages')}>
                    <div className="grid grid-cols-2 gap-3">
                        {QUICK_LINKS.map((q) => (
                            <Link
                                key={q.href}
                                href={q.href}
                                className="rounded-xl border border-slate-200 p-4 hover:border-teal-300 hover:bg-teal-50/50 dark:border-slate-700 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            >
                                <q.icon className="size-5 text-teal-600 dark:text-teal-300" />
                                <p className="mt-2 text-sm font-extrabold text-slate-900 dark:text-white">{q.labelKey ? tp(q.labelKey) : q.label}</p>
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{tp(q.subKey)}</p>
                            </Link>
                        ))}
                    </div>
                </SectionCard>
            </div>
        </LmsShell>
    );
}

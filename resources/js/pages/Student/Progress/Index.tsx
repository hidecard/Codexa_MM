import { Head, Link } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { ProgressBar } from '@/components/lms/progress-bar';
import { formatMinutes } from '@/lib/format';
import { BarChart3 } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

type CourseProgress = { id: number; title: string; progress: number; completed: number; total: number };
type Props = {
    weeklyActivity: { day: string; minutes: number }[];
    totalWatchMinutes: number;
    courses: CourseProgress[];
    quizAverage: number;
    assignmentDone: number;
    assignmentTotal: number;
};

export default function Index({ weeklyActivity, totalWatchMinutes, courses, quizAverage, assignmentDone, assignmentTotal }: Props) {
    const { t: tp } = useTranslation();
    const week = weeklyActivity;
    const list = courses;
    const maxMinutes = Math.max(1, ...week.map((d) => d.minutes));
    const weekTotal = week.reduce((s, d) => s + d.minutes, 0);
    const avgProgress = list.length > 0 ? Math.round(list.reduce((s, c) => s + c.progress, 0) / list.length) : 0;

    return (
        <LmsShell title={tp('portal.progress_report')} nav="student">
            <Head title="Progress Report" />
            <div>
                <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                    <BarChart3 className="size-7 text-teal-600 dark:text-teal-300" /> {tp('portal.progress_report')}
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tp('page.progress_intro')}</p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
                <StatCard label={tp('page.average_completion_label')} value={`${avgProgress}%`} tone="teal" />
                <StatCard label={tp('page.this_week_learning_time')} value={formatMinutes(weekTotal)} tone="blue" />
                <StatCard label={tp('page.total_learning_time')} value={formatMinutes(totalWatchMinutes)} tone="purple" />
                <StatCard label={tp('page.quiz_average_score_label')} value={`${quizAverage}%`} tone="amber" />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-3">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{tp('page.this_week_learning_minutes')}</h2>
                    <div className="mt-4 flex h-44 items-end gap-2">
                        {week.map((d) => (
                            <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
                                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{d.minutes > 0 ? d.minutes : ''}</span>
                                <div
                                    className="w-full max-w-10 rounded-t-lg bg-teal-500/80"
                                    style={{ height: `${Math.max(4, (d.minutes / maxMinutes) * 128)}px` }}
                                />
                                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{d.day}</span>
                            </div>
                        ))}
                    </div>
                    <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                        {tp('page.weekly_study_summary', { total: formatMinutes(weekTotal), average: formatMinutes(Math.round(weekTotal / 7)) })}
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Assignment &amp; Quiz</h2>
                    <div className="mt-4 space-y-5">
                        <div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="font-bold text-slate-900 dark:text-white">{tp('page.assignment_completion_label')}</span>
                                <span className="font-extrabold text-teal-700 dark:text-teal-300">
                                    {assignmentDone}/{assignmentTotal}
                                </span>
                            </div>
                            <div className="mt-2">
                                <ProgressBar value={assignmentTotal > 0 ? Math.round((assignmentDone / assignmentTotal) * 100) : 0} tone="teal" />
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="font-bold text-slate-900 dark:text-white">{tp('page.quiz_average_score_label')}</span>
                                <span className="font-extrabold text-teal-700 dark:text-teal-300">{quizAverage}%</span>
                            </div>
                            <div className="mt-2">
                                <ProgressBar value={quizAverage} tone="purple" />
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                            <Link
                                href="/student/assignments"
                                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            >
                                {tp('portal.assignments')}
                            </Link>
                            <Link
                                href="/student/quizzes"
                                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            >
                                {tp('portal.quizzes')}
                            </Link>
                            <Link
                                href="/student/leaderboard"
                                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            >
                                Leaderboard
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{tp('page.progress_by_course_title')}</h2>
                {list.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{tp('page.no_enrolled_courses_yet')}</p>
                ) : (
                    <ul className="mt-4 space-y-5">
                        {list.map((c) => (
                            <li key={c.id}>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <Link
                                        href={`/student/courses/${c.id}/learn`}
                                        className="font-bold text-slate-900 hover:text-teal-700 dark:hover:text-teal-200 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        {c.title}
                                    </Link>
                                    <span className="text-sm font-bold text-slate-500 dark:text-slate-400">
                                        {tp('page.lessons_progress_short', { completed: c.completed, total: c.total, progress: c.progress })}
                                    </span>
                                </div>
                                <div className="mt-2">
                                    <ProgressBar value={c.progress} tone={c.progress >= 100 ? 'green' : 'teal'} />
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </LmsShell>
    );
}

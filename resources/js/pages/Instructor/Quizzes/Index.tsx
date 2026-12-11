import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { BarChart2, Clock, Eye, Plus, Search, Trophy } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { EmptyBox, LmsCard, PageIntro, Pill, btnAccentCls, btnGhostCls, inkCls, inputCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { Pager, applyFilters, useDebouncedSearch, type Paged } from '@/components/shared/pager';
import { useTranslation } from '@/lib/i18n';

type Quiz = {
    id: number;
    title: string;
    pass_mark: number;
    time_limit: number | null;
    questions_count: number;
    attempts_count: number;
    course: { id: number; title: string } | null;
};

type Course = { id: number; title: string };

export default function Index({
    quizzes,
    courses = [],
    filters,
}: {
    quizzes: Paged<Quiz>;
    courses: Course[];
    filters?: { course_id?: number | null; q?: string };
}) {
    const { t: tp } = useTranslation();
    const [query, setQuery] = useState(filters?.q ?? '');
    const courseId = filters?.course_id ? String(filters.course_id) : '';
    const setCourseId = (v: string) => applyFilters('/instructor/quizzes', { course_id: v || undefined, q: query });
    useDebouncedSearch(query, filters?.q ?? '', (q) => applyFilters('/instructor/quizzes', { course_id: courseId || undefined, q }));

    const filtered = quizzes.data; // course + search filter server-side

    return (
        <LmsShell title="Quizzes" nav="instructor">
            <Head title="Quizzes" />
            <PageIntro
                title="Quizzes"
                description={tp('page.instructor_quizzes_intro')}
                actions={
                    <Link href="/instructor/quizzes/create" className={btnAccentCls}>
                        <Plus className="size-4" /> {tp('page.instructor_new_quiz')}
                    </Link>
                }
            />

            <LmsCard className="mt-6 p-5">
                <div className="flex flex-wrap items-end gap-4">
                    <div className="min-w-[200px] flex-1">
                        <label htmlFor="instructor-quizzes-1" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-[#97a6c6]">
                            {tp('page.search_button')}
                        </label>
                        <div className="relative">
                            <Search className={`pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 ${mutedCls}`} />
                            <input
                                id="instructor-quizzes-1"
                                className={`${inputCls} pl-9`}
                                placeholder={tp('page.instructor_search_quiz_placeholder')}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="min-w-[200px]">
                        <label htmlFor="instructor-quizzes-2" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-[#97a6c6]">
                            {tp('page.course')}
                        </label>
                        <select id="instructor-quizzes-2" className={inputCls} value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                            <option value="">{tp('page.all_courses')}</option>
                            {courses.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.title}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </LmsCard>

            {filtered.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.instructor_no_quizzes')} description={tp('page.instructor_no_quizzes_hint')} />
                </div>
            ) : (
                <div className="mt-6 space-y-4">
                    {filtered.map((quiz) => (
                        <LmsCard key={quiz.id} className="p-4 transition hover:border-teal-300 dark:hover:border-teal-700">
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div className="min-w-0 flex-1">
                                    <h2 className={`truncate font-bold ${inkCls}`}>{quiz.title}</h2>
                                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
                                        {quiz.course && <Pill tone="slate">{quiz.course.title}</Pill>}
                                        <Pill tone="amber">
                                            <Trophy className="mr-1 size-3" /> {tp('page.instructor_pass_mark_value', { mark: quiz.pass_mark })}
                                        </Pill>
                                        {quiz.time_limit && (
                                            <Pill tone="blue">
                                                <Clock className="mr-1 size-3" /> {tp('page.instructor_minutes_count', { count: quiz.time_limit })}
                                            </Pill>
                                        )}
                                        <Pill tone="slate">{tp('page.instructor_questions_count_pill', { count: quiz.questions_count })}</Pill>
                                        <Pill tone="slate">
                                            <BarChart2 className="mr-1 size-3" /> {tp('page.instructor_attempts_count_pill', { count: quiz.attempts_count })}
                                        </Pill>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Link href={`/instructor/quizzes/${quiz.id}`} className={btnGhostCls}>
                                        <Eye className="size-4" /> {tp('page.instructor_view_edit_action')}
                                    </Link>
                                    <Link href={`/instructor/quizzes/${quiz.id}/results`} className={btnGhostCls}>
                                        <BarChart2 className="size-4" /> {tp('page.instructor_result_action')}
                                    </Link>
                                </div>
                            </div>
                        </LmsCard>
                    ))}
                </div>
            )}
            <Pager page={quizzes} />
        </LmsShell>
    );
}

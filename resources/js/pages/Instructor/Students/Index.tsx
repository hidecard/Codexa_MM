import { Head, Link } from '@inertiajs/react';
import { Download, MessageSquare } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { ProgressBar } from '@/components/lms/progress-bar';
import { formatNumber } from '@/lib/format';
import { Avatar, Chip, EmptyBox, LmsCard, PageIntro, btnGhostCls, inkCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { Pager, applyFilters, type Paged } from '@/components/shared/pager';
import { useTranslation } from '@/lib/i18n';

type StudentRow = {
    id: number;
    name: string;
    init: string;
    col: string;
    courseId: number;
    courseTitle: string;
    progress: number;
    last: string;
    xp: number;
};

type CourseOption = { id: number; title: string };

export default function Index({
    students,
    courses,
    filters,
    avgProgress = 0,
}: {
    students: Paged<StudentRow>;
    courses: CourseOption[];
    filters?: { course_id?: number | null };
    avgProgress?: number;
}) {
    const { t: tp } = useTranslation();
    const filter: number | 'all' = filters?.course_id ?? 'all';
    const setFilter = (f: number | 'all') => applyFilters('/instructor/students', { course_id: f === 'all' ? undefined : f });
    const courseOptions: CourseOption[] = courses;

    const list = students.data; // course filter applies server-side
    const avg = avgProgress;

    return (
        <LmsShell title={tp('page.instructor_students_title')} nav="instructor">
            <Head title={tp('page.instructor_students_title')} />
            <PageIntro
                eyebrow="INSTRUCTOR"
                title={tp('page.instructor_students_title')}
                description={tp('page.instructor_students_intro')}
                actions={
                    <a href="/instructor/students" className={btnGhostCls}>
                        <Download className="size-4" /> {tp('page.download_student_list')}
                    </a>
                }
            />

            <div className="mt-6 flex flex-wrap items-center gap-2">
                <Chip active={filter === 'all'} onClick={() => setFilter('all')}>
                    {tp('page.all_courses')}
                </Chip>
                {courseOptions.map((c) => (
                    <Chip key={c.id} active={filter === c.id} onClick={() => setFilter(c.id)}>
                        {c.title}
                    </Chip>
                ))}
            </div>

            <p className={`mt-4 text-sm font-semibold ${mutedCls}`}>
                {tp('page.instructor_students_progress_summary', { count: formatNumber(students.total), avg })}
            </p>

            {list.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.instructor_no_students_in_course')} description={tp('page.instructor_students_appear_hint')} />
                </div>
            ) : (
                <div className="mt-4 space-y-3.5">
                    {list.map((s) => (
                        <LmsCard key={s.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                            <Avatar init={s.init} color={s.col} size="lg" />
                            <div className="min-w-0 flex-1">
                                <p className={`text-[.95rem] font-extrabold ${inkCls}`}>
                                    {s.name}
                                    {s.xp > 0 && <span className={`text-[.78rem] font-semibold ${mutedCls}`}> · {formatNumber(s.xp)} XP</span>}
                                </p>
                                <p className={`mt-0.5 text-[.8rem] ${mutedCls}`}>
                                    {s.courseTitle}
                                    {tp('page.instructor_last_active_suffix', { last: s.last })}
                                </p>
                                <div className="mt-2 flex items-center gap-3">
                                    <div className="flex-1">
                                        <ProgressBar value={s.progress} />
                                    </div>
                                    <span className={`flex-none text-[.8rem] font-extrabold ${inkCls}`}>{s.progress}%</span>
                                </div>
                            </div>
                            <Link href="/instructor/qa" className={`${btnGhostCls} flex-none`}>
                                <MessageSquare className="size-4" /> {tp('page.send_message')}
                            </Link>
                        </LmsCard>
                    ))}
                </div>
            )}
            <Pager page={students} />
        </LmsShell>
    );
}

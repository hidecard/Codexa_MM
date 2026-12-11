import { useState, type FormEvent } from 'react';
import { Head } from '@inertiajs/react';
import { HelpCircle, Plus } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import {
    Chip,
    EmptyBox,
    LmsCard,
    PageIntro,
    Pager,
    Pill,
    applyFilters,
    btnAccentCls,
    inkCls,
    inputCls,
    labelCls,
    mutedCls,
    type Paged,
} from '@/pages/Admin/Academy/_shared';
import { useTranslation } from '@/lib/i18n';

// SAMPLE DATA fallback (prototype): used until Admin/Academy/QuizController is wired.
const SAMPLE_QUESTIONS = [
    {
        id: 1,
        course: 'HTML & CSS Foundations',
        q: 'CSS Grid မှာ grid-template-columns: repeat(3, 1fr) ဆိုတာ ဘာကို ဆိုလိုသလဲ?',
        options: ['ကော်လံ ၃ ခု အညီအမျှ', 'အတန်း ၃ ခု', 'စာမျက်နှာ ၃ ခု', 'ဖောင့် အရွယ် ၃ မျိုး'],
        correct: 0,
    },
    {
        id: 2,
        course: 'React.js Complete Course',
        q: 'useEffect dependency array ချန်ထားမိရင် ဘာဖြစ်မလဲ?',
        options: ['တစ်ကြိမ်သာ run မည်', 'render တိုင်း run မည်', 'error တက်မည်', 'ဘာမှ မဖြစ်ပါ'],
        correct: 1,
    },
    {
        id: 3,
        course: 'Python for Beginners',
        q: 'Python မှာ list comprehension ရဲ့ ရည်ရွယ်ချက်က ဘာလဲ?',
        options: ['List အသစ် မြန်မြန် တည်ဆောက်ရန်', 'File ဖတ်ရန်', 'Loop ရပ်ရန်', 'Error ကိုင်တွယ်ရန်'],
        correct: 0,
    },
];

type QuestionRow = (typeof SAMPLE_QUESTIONS)[number];

export default function Index({
    questions,
    courses = [],
    filters,
}: {
    questions?: Paged<QuestionRow>;
    courses?: { id: number; title: string }[];
    filters?: { course_id?: number | null };
}) {
    const { t: tp } = useTranslation();
    const [tab, setTab] = useState<'quiz' | 'assignments'>('quiz');
    // Locally added questions (no backend endpoint yet) stay on top of the
    // server page; the course filter itself is server-side.
    const [added, setAdded] = useState<QuestionRow[]>([]);
    const courseId = filters?.course_id ? String(filters.course_id) : 'all';
    const course = courses.find((c) => String(c.id) === courseId)?.title ?? tp('page.all_courses');
    const setCourse = (v: string) => applyFilters('/admin/academy/quizzes', { course_id: v === 'all' ? undefined : v });
    const [q, setQ] = useState('');
    const [options, setOptions] = useState(['', '', '', '']);
    const [correct, setCorrect] = useState(0);
    const [notice, setNotice] = useState('');

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (!q.trim() || options.some((o) => !o.trim())) return;
        setAdded([{ id: Date.now(), course, q: q.trim(), options: [...options], correct }, ...added]);
        setQ('');
        setOptions(['', '', '', '']);
        setNotice(tp('page.question_added_local_notice'));
    };

    const list = [...added.filter((x) => courseId === 'all' || x.course === course), ...(questions?.data ?? SAMPLE_QUESTIONS)];

    return (
        <LmsShell title={tp('page.manage_quizzes_assignments_heading')} nav="admin">
            <Head title={tp('page.manage_quizzes_assignments_heading')} />
            <PageIntro eyebrow="ADMIN" title={tp('page.manage_quizzes_assignments_heading')} description={tp('page.admin_quizzes_intro')} />

            {notice && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200"
                >
                    {notice}
                </div>
            )}

            <div className="mt-6 flex flex-wrap gap-2">
                <Chip active={tab === 'quiz'} onClick={() => setTab('quiz')}>
                    {tp('page.quiz_questions')}
                </Chip>
                <Chip active={tab === 'assignments'} onClick={() => setTab('assignments')}>
                    {tp('page.grade_assignments')}
                </Chip>
            </div>

            {tab === 'assignments' ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.grade_assignments_separate_page')} description={tp('page.grade_assignments_hint')} />
                    <div className="mt-4 text-center">
                        <a href="/admin/academy/assignments" className={btnAccentCls}>
                            {tp('page.go_to_manage_assignments')}
                        </a>
                    </div>
                </div>
            ) : (
                <>
                    <LmsCard className="mt-6 p-5 sm:p-6">
                        <h2 className={`flex items-center gap-2 text-[1.05rem] font-extrabold ${inkCls}`}>
                            <Plus className="size-5" /> {tp('page.add_new_question')}
                        </h2>
                        <form onSubmit={submit} className="mt-4 grid gap-3">
                            <div>
                                <label htmlFor="admin-academy-quizzes-1" className={labelCls}>
                                    {tp('page.course')}
                                </label>
                                <select id="admin-academy-quizzes-1" className={inputCls} value={courseId} onChange={(e) => setCourse(e.target.value)}>
                                    <option value="all">{tp('page.all_courses')}</option>
                                    {courses.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="admin-academy-quizzes-2" className={labelCls}>
                                    {tp('page.question_label')}
                                </label>
                                <input
                                    id="admin-academy-quizzes-2"
                                    className={inputCls}
                                    value={q}
                                    onChange={(e) => setQ(e.target.value)}
                                    placeholder={tp('page.write_question_placeholder')}
                                    required
                                />
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                {options.map((o, i) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <input
                                            aria-label={tp('page.option_number', { number: i + 1 })}
                                            className={`${inputCls} flex-1`}
                                            value={o}
                                            onChange={(e) => setOptions(options.map((x, j) => (j === i ? e.target.value : x)))}
                                            placeholder={tp('page.option_number', { number: i + 1 })}
                                            required
                                        />
                                        <label className={`flex flex-none cursor-pointer items-center gap-1.5 text-sm font-medium ${mutedCls}`}>
                                            <input
                                                aria-label={tp('page.mark_option_correct', { number: i + 1 })}
                                                type="radio"
                                                name="correct"
                                                checked={correct === i}
                                                onChange={() => setCorrect(i)}
                                                className="size-4 accent-teal-700"
                                            />
                                            {tp('page.correct_answer')}
                                        </label>
                                    </div>
                                ))}
                            </div>
                            <div>
                                <button type="submit" className={btnAccentCls}>
                                    {tp('page.add_question')}
                                </button>
                            </div>
                        </form>
                    </LmsCard>

                    <h2 className={`mt-8 text-lg font-extrabold ${inkCls}`}>{tp('page.question_list_for', { course })}</h2>
                    {list.length === 0 ? (
                        <div className="mt-4">
                            <EmptyBox title={tp('page.no_questions_for_course')} description={tp('page.add_first_question_hint')} />
                        </div>
                    ) : (
                        <div className="mt-4 space-y-3.5">
                            {list.map((x) => (
                                <LmsCard key={x.id} className="p-5">
                                    <p className={`flex gap-2 text-[.95rem] font-extrabold leading-snug ${inkCls}`}>
                                        <HelpCircle className="mt-0.5 size-4 flex-none text-teal-700 dark:text-teal-300" />
                                        {x.q}
                                    </p>
                                    <ul className="mt-3 space-y-1.5">
                                        {x.options.map((o, i) => (
                                            <li key={i} className="flex items-center gap-2 text-sm">
                                                <span
                                                    className={`grid size-5 flex-none place-items-center rounded-full text-[.7rem] font-extrabold ${i === x.correct ? 'bg-teal-700 text-white dark:bg-teal-400 dark:text-teal-950' : 'bg-slate-100 text-slate-600 dark:bg-[#12234a] dark:text-[#97a6c6]'}`}
                                                >
                                                    {String.fromCharCode(65 + i)}
                                                </span>
                                                <span className={inkCls}>{o}</span>
                                                {i === x.correct && <Pill tone="teal">{tp('page.correct_answer')}</Pill>}
                                            </li>
                                        ))}
                                    </ul>
                                </LmsCard>
                            ))}
                        </div>
                    )}
                </>
            )}
            {questions && <Pager page={questions} />}
        </LmsShell>
    );
}

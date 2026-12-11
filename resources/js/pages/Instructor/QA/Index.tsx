import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { MessageCircleQuestion, Send } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { Avatar, Chip, EmptyBox, LmsCard, PageIntro, Pill, btnAccentCls, inkCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { formatDate } from '@/lib/format';
import { Pager, applyFilters, type Paged } from '@/components/shared/pager';
import { useTranslation } from '@/lib/i18n';

type Question = {
    id: number;
    student: string;
    courseId: number;
    courseTitle: string;
    lesson: string;
    q: string;
    time?: string | null;
    answer: string;
    is_answered: boolean;
};

type Props = {
    questions?: Paged<Question>;
    tab?: 'all' | 'open' | 'answered';
    counts?: { all: number; open: number; answered: number };
    flash?: { success?: string | null };
};

const AVATAR_COLORS = ['#f59e0b', '#f43f5e', '#14b8a6', '#ec4899', '#8b5cf6', '#3b82f6', '#10b981', '#f97316'];

function initials(name: string) {
    return name
        .split(' ')
        .filter(Boolean)
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export default function Index({ questions: questionsPage, tab = 'all', counts }: Props) {
    const { t: tp } = useTranslation();
    const { flash } = usePage<Props>().props;
    const [draft, setDraft] = useState<Record<number, string>>({});
    const [answering, setAnswering] = useState<number | null>(null);

    // Tab filter + counts are server-side; this list is one page of 50.
    const list = questionsPage?.data ?? [];
    const setTab = (next: 'all' | 'open' | 'answered') => applyFilters('/instructor/qa', { tab: next });

    const answer = (id: number) => {
        const text = (draft[id] ?? '').trim();
        if (!text || answering !== null) return;
        setAnswering(id);
        router.post(
            `/instructor/qa/${id}/answer`,
            { answer: text },
            {
                onFinish: () => setAnswering(null),
                onSuccess: () => setDraft({ ...draft, [id]: '' }),
            },
        );
    };

    return (
        <LmsShell title={tp('page.instructor_qa_title')} nav="instructor">
            <Head title={tp('page.instructor_qa_title')} />
            <PageIntro title={tp('page.instructor_qa_title')} description={tp('page.instructor_qa_intro')} />

            {flash?.success && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200"
                >
                    {flash.success}
                </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-2">
                <Chip active={tab === 'all'} onClick={() => setTab('all')}>
                    {tp('page.instructor_all_count', { count: counts?.all ?? list.length })}
                </Chip>
                <Chip active={tab === 'open'} onClick={() => setTab('open')}>
                    {tp('page.instructor_unanswered_count', { count: counts?.open ?? 0 })}
                </Chip>
                <Chip active={tab === 'answered'} onClick={() => setTab('answered')}>
                    {tp('page.instructor_answered_count', { count: counts?.answered ?? 0 })}
                </Chip>
            </div>

            {list.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.instructor_no_questions_in_category')} description={tp('page.instructor_new_questions_hint')} />
                </div>
            ) : (
                <div className="mt-6 space-y-3.5">
                    {list.map((q) => (
                        <LmsCard key={q.id} className="p-5">
                            <div className="flex gap-3.5">
                                <Avatar init={initials(q.student)} color={AVATAR_COLORS[q.id % AVATAR_COLORS.length]} />
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className={`text-[.88rem] font-bold ${inkCls}`}>{q.student}</p>
                                        <span className={`text-[.74rem] font-semibold ${mutedCls}`}>{formatDate(q.time)}</span>
                                        {q.is_answered ? (
                                            <Pill tone="teal">{tp('page.instructor_answered_pill')}</Pill>
                                        ) : (
                                            <Pill tone="amber">{tp('page.instructor_unanswered_pill')}</Pill>
                                        )}
                                    </div>
                                    <p className={`mt-0.5 text-[.78rem] font-semibold ${mutedCls}`}>
                                        {q.courseTitle}
                                        {q.lesson ? ` · ${q.lesson}` : ''}
                                    </p>
                                    <p className={`mt-2 flex gap-2 text-[.92rem] font-bold leading-snug ${inkCls}`}>
                                        <MessageCircleQuestion className="mt-0.5 size-4 flex-none text-teal-700 dark:text-teal-300" />
                                        {q.q}
                                    </p>
                                    {q.is_answered ? (
                                        <div className="mt-3 rounded-xl bg-teal-50 p-3.5 dark:bg-teal-950/30">
                                            <p className="text-[.76rem] font-bold text-teal-700 dark:text-teal-300">{tp('page.instructor_your_answer')}</p>
                                            <p className={`mt-1 text-[.88rem] leading-relaxed ${inkCls}`}>{q.answer}</p>
                                        </div>
                                    ) : (
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            <input
                                                aria-label={tp('page.instructor_write_answer')}
                                                className="h-10 min-w-[200px] flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-[#1e2c52] dark:bg-[#070d1f] dark:text-[#e9eefb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                                placeholder={tp('page.instructor_write_answer_placeholder')}
                                                value={draft[q.id] ?? ''}
                                                onChange={(e) => setDraft({ ...draft, [q.id]: e.target.value })}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') answer(q.id);
                                                }}
                                            />
                                            <button type="button" className={btnAccentCls} onClick={() => answer(q.id)} disabled={answering === q.id}>
                                                <Send className="size-4" /> {tp('page.instructor_answer_action')}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </LmsCard>
                    ))}
                </div>
            )}
            <Pager page={questionsPage} label="Questions" />
        </LmsShell>
    );
}

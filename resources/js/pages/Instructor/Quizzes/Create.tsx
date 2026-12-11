import type { FormEvent } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Plus } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LmsCard, PageIntro, btnAccentCls, btnGhostCls, inkCls, inputCls, labelCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/lib/i18n';

type Course = { id: number; title: string };

export default function Create({ courses = [] }: { courses: Course[] }) {
    const { t: tp } = useTranslation();
    const { data, setData, post, processing, errors } = useForm({
        course_id: '',
        title: '',
        description: '',
        pass_mark: 60,
        time_limit: '' as string | number,
        shuffle_questions: false,
        show_correct_answers: false,
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/instructor/quizzes');
    };

    return (
        <LmsShell title={tp('page.instructor_create_quiz_title')} nav="instructor">
            <Head title={tp('page.instructor_create_quiz_title')} />
            <PageIntro
                title={tp('page.instructor_create_quiz_title')}
                description={tp('page.instructor_create_quiz_intro')}
                actions={
                    <Link href="/instructor/quizzes" className={btnGhostCls}>
                        <ArrowLeft className="size-4" /> {tp('page.instructor_all_quizzes')}
                    </Link>
                }
            />

            <form onSubmit={handleSubmit} className="mt-6 max-w-2xl space-y-6">
                <LmsCard className="p-5 sm:p-6">
                    <h2 className={`text-lg font-extrabold ${inkCls}`}>{tp('page.basic_info')}</h2>
                    <p className={`mt-0.5 text-sm ${mutedCls}`}>{tp('page.instructor_quiz_detail_choose_course')}</p>
                    <div className="mt-4 space-y-4">
                        <div>
                            <label htmlFor="instructor-quizzes-create-1" className={labelCls}>
                                {tp('page.instructor_course_required_label')}
                            </label>
                            <select
                                id="instructor-quizzes-create-1"
                                className={inputCls}
                                value={data.course_id}
                                onChange={(e) => setData('course_id', e.target.value)}
                            >
                                <option value="">{tp('page.choose_course')}</option>
                                {courses.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.title}
                                    </option>
                                ))}
                            </select>
                            {errors.course_id && (
                                <p role="alert" className="mt-1 text-sm text-rose-600">
                                    {errors.course_id}
                                </p>
                            )}
                        </div>
                        <Input
                            label={tp('page.instructor_quiz_title_label')}
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            error={errors.title}
                            placeholder={tp('page.instructor_quiz_title_placeholder')}
                            required
                        />
                        <div>
                            <label htmlFor="instructor-quizzes-create-2" className={labelCls}>
                                {tp('page.description')}
                            </label>
                            <Textarea
                                id="instructor-quizzes-create-2"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder={tp('page.instructor_quiz_description_placeholder')}
                                rows={3}
                            />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input
                                label={tp('page.instructor_pass_mark_label')}
                                type="number"
                                min={0}
                                max={100}
                                value={data.pass_mark}
                                onChange={(e) => setData('pass_mark', parseInt(e.target.value) || 0)}
                                error={errors.pass_mark}
                                required
                            />
                            <Input
                                label={tp('page.instructor_time_limit_label')}
                                type="number"
                                min={1}
                                max={600}
                                value={data.time_limit}
                                onChange={(e) => setData('time_limit', e.target.value ? parseInt(e.target.value) : '')}
                                placeholder={tp('page.instructor_example_30_placeholder')}
                            />
                        </div>
                    </div>
                </LmsCard>

                <LmsCard className="p-5 sm:p-6">
                    <h2 className={`text-lg font-extrabold ${inkCls}`}>{tp('page.instructor_settings_heading')}</h2>
                    <div className="mt-4 space-y-4">
                        <label className="flex cursor-pointer items-center justify-between gap-4">
                            <span>
                                <span className={cn('block font-medium', inkCls)}>{tp('page.instructor_shuffle_questions')}</span>
                                <span className={cn('text-sm', mutedCls)}>{tp('page.instructor_shuffle_questions_hint')}</span>
                            </span>
                            <input
                                type="checkbox"
                                checked={data.shuffle_questions}
                                onChange={(e) => setData('shuffle_questions', e.target.checked)}
                                className="size-5 accent-teal-700"
                            />
                        </label>
                        <label className="flex cursor-pointer items-center justify-between gap-4">
                            <span>
                                <span className={cn('block font-medium', inkCls)}>{tp('page.instructor_show_correct_answer')}</span>
                                <span className={cn('text-sm', mutedCls)}>{tp('page.instructor_show_correct_hint')}</span>
                            </span>
                            <input
                                type="checkbox"
                                checked={data.show_correct_answers}
                                onChange={(e) => setData('show_correct_answers', e.target.checked)}
                                className="size-5 accent-teal-700"
                            />
                        </label>
                    </div>
                </LmsCard>

                <div className="flex items-center justify-end gap-3">
                    <Link href="/instructor/quizzes" className={btnGhostCls}>
                        {tp('page.instructor_cancel_action')}
                    </Link>
                    <button type="submit" className={btnAccentCls} disabled={processing}>
                        <Plus className="size-4" /> {tp('page.instructor_create_quiz_action')}
                    </button>
                </div>
            </form>
        </LmsShell>
    );
}

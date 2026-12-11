import { useEffect, useState, type FormEvent } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate } from '@/lib/format';
import { MessageSquareText, Star } from 'lucide-react';
import { Pager, type Paged } from '@/components/shared/pager';
import { useTranslation } from '@/lib/i18n';

type Review = {
    id: number;
    rating: number;
    comment?: string | null;
    is_approved?: boolean;
    created_at?: string | null;
    course?: { id: number; title: string; slug: string } | null;
};

type EnrolledCourse = {
    id: number;
    title: string;
    slug: string;
    review?: { id: number; rating: number; comment?: string | null } | null;
};

type Props = {
    reviews?: Paged<Review>;
    stats?: { total: number; average: number };
    enrolledCourses?: EnrolledCourse[];
    flash?: { success?: string | null };
};

function Stars({ n }: { n: number }) {
    const { t: tp } = useTranslation();
    return (
        <span role="img" aria-label={tp('page.stars_count_label', { count: n })} className="inline-flex gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} aria-hidden="true" className={`size-4 ${i <= n ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`} />
            ))}
        </span>
    );
}

export default function Index({ reviews, enrolledCourses = [], stats }: Props) {
    const { t: tp } = useTranslation();
    const reviewRows = reviews?.data ?? [];
    const { flash } = usePage<Props>().props;
    const [showForm, setShowForm] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        course_id: enrolledCourses[0]?.id ?? 0,
        rating: 5,
        comment: '',
    });

    const avg = stats ? stats.average.toFixed(1) : '0';

    // Prefill the form with the existing review for the selected course.
    useEffect(() => {
        const selected = enrolledCourses.find((c) => c.id === data.course_id);
        if (selected?.review) {
            setData('rating', selected.review.rating);
            setData('comment', selected.review.comment ?? '');
        } else {
            setData('rating', 5);
            setData('comment', '');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data.course_id]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (!data.course_id) return;
        post('/student/reviews', {
            onSuccess: () => setShowForm(false),
        });
    };

    const selectedHasReview = enrolledCourses.find((c) => c.id === data.course_id)?.review;

    return (
        <LmsShell title={tp('page.my_reviews_title')} nav="student">
            <Head title="My Reviews" />
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">{tp('page.my_reviews_title')}</h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {tp('page.reviews_summary', { count: stats?.total ?? reviewRows.length, avg })}
                    </p>
                </div>
                {enrolledCourses.length > 0 && (
                    <button
                        aria-expanded={showForm}
                        onClick={() => setShowForm((s) => !s)}
                        className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                        <MessageSquareText className="size-4" /> {tp('page.write_review_label')}
                    </button>
                )}
            </div>

            {flash?.success && (
                <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-200">
                    {flash.success}
                </div>
            )}

            {showForm && (
                <form onSubmit={submit} className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="font-extrabold text-slate-900 dark:text-white">{tp('page.write_review_label')}</h2>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <label className="block">
                            <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{tp('page.course')}</span>
                            <select
                                value={data.course_id}
                                onChange={(e) => setData('course_id', Number(e.target.value))}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            >
                                {enrolledCourses.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.title}
                                        {c.review ? tp('page.already_reviewed_edit_suffix') : ''}
                                    </option>
                                ))}
                            </select>
                            {errors.course_id && (
                                <p role="alert" className="mt-1 text-xs text-rose-600">
                                    {errors.course_id}
                                </p>
                            )}
                        </label>
                        <div>
                            <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{tp('page.rankings_sub')}</span>
                            <div role="radiogroup" aria-label={tp('page.rankings_sub')} className="flex gap-1 py-2">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        role="radio"
                                        aria-checked={data.rating === i}
                                        onClick={() => setData('rating', i)}
                                        aria-label={tp('page.stars_count_label', { count: i })}
                                        className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        <Star
                                            className={`size-7 ${i <= data.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`}
                                        />
                                    </button>
                                ))}
                            </div>
                            {errors.rating && (
                                <p role="alert" className="mt-1 text-xs text-rose-600">
                                    {errors.rating}
                                </p>
                            )}
                        </div>
                    </div>
                    <label className="mt-3 block">
                        <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{tp('page.comment_label')}</span>
                        <textarea
                            value={data.comment}
                            onChange={(e) => setData('comment', e.target.value)}
                            rows={3}
                            placeholder={tp('page.write_about_course_placeholder')}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                        {errors.comment && (
                            <p role="alert" className="mt-1 text-xs text-rose-600">
                                {errors.comment}
                            </p>
                        )}
                    </label>
                    {selectedHasReview && <p className="mt-2 text-xs text-amber-600">{tp('page.review_already_written_hint')}</p>}
                    <div className="mt-4 flex gap-2">
                        <button
                            type="submit"
                            disabled={processing || !data.course_id}
                            className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            {selectedHasReview ? tp('page.submit_edit_label') : tp('page.submit_review_label')}
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowForm(false)}
                            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            {tp('common.cancel')}
                        </button>
                    </div>
                </form>
            )}

            {reviewRows.length === 0 ? (
                <EmptyState
                    className="mt-8"
                    icon={<MessageSquareText className="size-10" />}
                    title={tp('page.no_reviews_yet_title')}
                    description={tp('page.reviews_empty_hint')}
                    action={
                        <Link
                            href="/student/my-courses"
                            className="inline-flex rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            {tp('page.view_courses')}
                        </Link>
                    }
                />
            ) : (
                <div className="mt-6 grid gap-4">
                    {reviewRows.map((r) => {
                        const approved = r.is_approved ?? false;
                        const title = r.course?.title ?? tp('page.course');
                        const slug = r.course?.slug;
                        return (
                            <article key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{title}</h2>
                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{formatDate(r.created_at)}</p>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <Stars n={r.rating} />
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs font-bold ${approved ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'}`}
                                        >
                                            {approved ? tp('page.published_label') : tp('page.waiting_for_approval')}
                                        </span>
                                    </div>
                                </div>
                                {r.comment && <p className="mt-3 leading-7 text-slate-700 dark:text-slate-200">{r.comment}</p>}
                                {slug && (
                                    <Link
                                        href={`/courses/${slug}`}
                                        className="mt-3 inline-block text-sm font-bold text-teal-600 dark:text-teal-300 hover:text-teal-700 dark:hover:text-teal-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        {tp('page.view_course_arrow')}
                                    </Link>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}
            {reviews && <Pager page={reviews} />}
        </LmsShell>
    );
}

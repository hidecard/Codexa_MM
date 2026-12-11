import { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Reply, Star } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { Avatar, Chip, EmptyBox, LmsCard, PageIntro, Stars, btnGhostCls, inkCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { formatDate } from '@/lib/format';
import { Pager, applyFilters, type Paged } from '@/components/shared/pager';
import { useTranslation } from '@/lib/i18n';

type Review = {
    id: number;
    name: string;
    course: string;
    stars: number;
    text: string;
    date?: string | null;
    status: 'pending' | 'approved';
    reply?: string | null;
};

type Props = {
    reviews?: Paged<Review>;
    filters?: { stars?: number | null };
    stats?: { total: number; average: number; distribution: { stars: number; count: number }[]; fiveStar: number };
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

export default function Index({ reviews, filters, stats }: Props) {
    const { t: tp } = useTranslation();
    const { flash } = usePage<Props>().props;
    const filter: number | 'all' = filters?.stars ?? 'all';
    const setFilter = (f: number | 'all') => applyFilters('/instructor/reviews', { stars: f === 'all' ? undefined : f });
    const [draft, setDraft] = useState<Record<number, string>>({});
    const [replying, setReplying] = useState<number | null>(null);

    const avg = stats?.average ?? 0;
    const shown = reviews?.data ?? []; // star filter applies server-side
    const dist = stats?.distribution ?? [5, 4, 3, 2, 1].map((s) => ({ stars: s, count: 0 }));
    const totalReviews = stats?.total ?? 0;
    const underFour = dist.filter((d) => d.stars < 4).reduce((s, d) => s + d.count, 0);

    const reply = (id: number) => {
        const text = (draft[id] ?? '').trim();
        if (!text || replying !== null) return;
        setReplying(id);
        router.post(
            `/instructor/reviews/${id}/reply`,
            { reply: text },
            {
                onFinish: () => setReplying(null),
                onSuccess: () => setDraft({ ...draft, [id]: '' }),
            },
        );
    };

    return (
        <LmsShell title={tp('page.instructor_my_reviews_title')} nav="instructor">
            <Head title={tp('page.instructor_my_reviews_title')} />
            <PageIntro
                eyebrow="INSTRUCTOR"
                title={tp('page.instructor_my_reviews_title')}
                description={tp('page.instructor_my_reviews_intro')}
                actions={
                    <Link href="/instructor/dashboard" className={btnGhostCls}>
                        Instructor Dashboard
                    </Link>
                }
            />

            {flash?.success && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200"
                >
                    {flash.success}
                </div>
            )}

            <div className="mt-6 grid gap-3.5 sm:grid-cols-3">
                <StatCard
                    label={tp('page.average_rating')}
                    value={avg.toFixed(1)}
                    sub={tp('page.instructor_reviews_count_sub', { count: totalReviews })}
                    icon={Star}
                    tone="amber"
                />
                <StatCard
                    label={tp('page.instructor_five_star_reviews')}
                    value={String(stats?.fiveStar ?? 0)}
                    sub={tp('page.instructor_best_rating_sub')}
                    icon={Star}
                    tone="teal"
                />
                <StatCard
                    label={tp('page.instructor_under_four_star_reviews')}
                    value={String(underFour)}
                    sub={tp('page.instructor_consider_replying_sub')}
                    icon={Star}
                    tone="rose"
                />
            </div>

            <LmsCard className="mt-6 p-5">
                <h2 className={`text-[1.05rem] font-extrabold ${inkCls}`}>{tp('page.instructor_rating_distribution')}</h2>
                <div className="mt-3 space-y-2">
                    {dist.map((d) => (
                        <div key={d.stars} className="flex items-center gap-3 text-sm">
                            <span className={`w-10 flex-none font-bold ${inkCls}`}>{tp('page.instructor_stars_label', { stars: d.stars })}</span>
                            <div aria-hidden="true" className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-[#12234a]">
                                <div
                                    className="h-full rounded-full bg-amber-400"
                                    style={{ width: `${totalReviews ? Math.round((d.count / totalReviews) * 100) : 0}%` }}
                                />
                            </div>
                            <span className={`w-8 flex-none text-right font-semibold ${mutedCls}`}>{d.count}</span>
                        </div>
                    ))}
                </div>
            </LmsCard>

            <div className="mt-6 flex flex-wrap gap-2">
                <Chip active={filter === 'all'} onClick={() => setFilter('all')}>
                    {tp('page.all')}
                </Chip>
                {[5, 4, 3, 2, 1].map((s) => (
                    <Chip key={s} active={filter === s} onClick={() => setFilter(s)}>
                        {tp('page.instructor_stars_label', { stars: s })}
                    </Chip>
                ))}
            </div>

            {shown.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.instructor_no_reviews_in_category')} description={tp('page.try_different_filter')} />
                </div>
            ) : (
                <div className="mt-4 space-y-3.5">
                    {shown.map((r) => (
                        <LmsCard key={r.id} className="p-5">
                            <div className="flex gap-3.5">
                                <Avatar init={initials(r.name)} color={AVATAR_COLORS[r.id % AVATAR_COLORS.length]} />
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className={`text-[.88rem] font-bold ${inkCls}`}>{r.name}</p>
                                        <Stars value={r.stars} />
                                        <span className={`text-[.74rem] font-semibold ${mutedCls}`}>{formatDate(r.date)}</span>
                                    </div>
                                    <p className={`mt-0.5 text-[.76rem] font-semibold ${mutedCls}`}>{r.course}</p>
                                    <p className={`mt-1.5 text-[.88rem] leading-relaxed ${mutedCls}`}>{r.text}</p>
                                    {r.reply ? (
                                        <div className="mt-3 rounded-xl bg-teal-50 p-3.5 dark:bg-teal-950/30">
                                            <p className="text-[.76rem] font-bold text-teal-700 dark:text-teal-300">{tp('page.instructor_your_reply')}</p>
                                            <p className={`mt-1 text-[.86rem] leading-relaxed ${inkCls}`}>{r.reply}</p>
                                        </div>
                                    ) : (
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            <input
                                                aria-label={tp('page.instructor_reply_to_student')}
                                                className="h-10 min-w-[200px] flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-[#1e2c52] dark:bg-[#070d1f] dark:text-[#e9eefb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                                placeholder={tp('page.instructor_reply_to_student_placeholder')}
                                                value={draft[r.id] ?? ''}
                                                onChange={(e) => setDraft({ ...draft, [r.id]: e.target.value })}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') reply(r.id);
                                                }}
                                            />
                                            <button type="button" className={btnGhostCls} onClick={() => reply(r.id)} disabled={replying === r.id}>
                                                <Reply className="size-4" /> {tp('page.instructor_reply_action')}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </LmsCard>
                    ))}
                </div>
            )}
            {reviews && <Pager page={reviews} />}
        </LmsShell>
    );
}

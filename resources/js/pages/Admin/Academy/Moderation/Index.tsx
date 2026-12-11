import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Check, Eye, EyeOff, Flag, Trash2 } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import {
    Avatar,
    Chip,
    EmptyBox,
    LmsCard,
    PageIntro,
    Pill,
    btnGhostCls,
    inkCls,
    mutedCls,
    Pager,
    applyFilters,
    type Paged,
} from '@/pages/Admin/Academy/_shared';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

// Moderation covers course reviews (hidden or awaiting approval) and
// community posts (hide/unhide/delete).
type ReportRow = {
    id: number;
    author: string;
    init: string;
    col: string;
    post: string;
    course: string;
    reason: string;
    reporter: string;
    date: string;
    status: 'pending' | 'hidden' | 'kept' | 'removed';
};
type PostRow = {
    id: number;
    author: string;
    init: string;
    col: string;
    title: string;
    body: string;
    cat: string;
    date: string;
    status: 'published' | 'hidden';
};

function statusPill(status: string, tp: (key: TranslationKey) => string) {
    if (status === 'pending') return <Pill tone="amber">{tp('page.check')}</Pill>;
    if (status === 'hidden') return <Pill tone="slate">{tp('page.hidden')}</Pill>;
    if (status === 'kept') return <Pill tone="teal">{tp('page.kept_status')}</Pill>;
    return <Pill tone="rose">{tp('page.deleted_status')}</Pill>;
}

export default function Index({
    reports,
    posts,
    filters,
    stats,
}: {
    reports?: Paged<ReportRow>;
    posts?: Paged<PostRow>;
    filters?: { tab?: string };
    stats?: { pending: number; reportsTotal: number; hiddenPosts: number; postsTotal: number };
}) {
    const { t: tp } = useTranslation();
    const [section, setSection] = useState<'reviews' | 'posts'>('reviews');
    const tab = (filters?.tab ?? 'all') as 'all' | 'pending' | 'hidden' | 'kept';
    const setTab = (t: typeof tab) => applyFilters('/admin/academy/moderation', { tab: t });
    const [notice, setNotice] = useState('');

    const pending = stats?.pending ?? 0;
    const list = reports?.data ?? []; // tab filters server-side
    const postRows = posts?.data ?? [];
    const hiddenPosts = stats?.hiddenPosts ?? 0;

    const approve = (id: number) => {
        router.post(
            `/admin/academy/moderation/${id}/approve`,
            {},
            { preserveScroll: true, onSuccess: () => setNotice(tp('page.review_approved_kept_notice')) },
        );
    };
    const hide = (id: number) => {
        router.post(`/admin/academy/moderation/${id}/hide`, {}, { preserveScroll: true, onSuccess: () => setNotice(tp('page.review_hidden_notice')) });
    };
    const remove = (id: number) => {
        if (confirm(tp('page.delete_review_confirm'))) {
            router.delete(`/admin/academy/moderation/${id}`, { preserveScroll: true, onSuccess: () => setNotice(tp('page.review_deleted_notice')) });
        }
    };
    const hidePost = (id: number) => {
        router.post(`/admin/academy/moderation/posts/${id}/hide`, {}, { preserveScroll: true, onSuccess: () => setNotice(tp('page.post_hidden_notice')) });
    };
    const unhidePost = (id: number) => {
        router.post(`/admin/academy/moderation/posts/${id}/unhide`, {}, { preserveScroll: true, onSuccess: () => setNotice(tp('page.post_shown_notice')) });
    };
    const removePost = (id: number) => {
        if (confirm(tp('page.delete_post_confirm'))) {
            router.delete(`/admin/academy/moderation/posts/${id}`, { preserveScroll: true, onSuccess: () => setNotice(tp('page.post_deleted_notice')) });
        }
    };

    return (
        <LmsShell title="Community Moderation" nav="admin">
            <Head title="Community Moderation" />
            <PageIntro eyebrow="ADMIN" title="Community Moderation" description={tp('page.admin_moderation_intro', { pending, hidden: hiddenPosts })} />

            {notice && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200"
                >
                    {notice}
                </div>
            )}

            <div className="mt-6 flex flex-wrap gap-2">
                <Chip active={section === 'reviews'} onClick={() => setSection('reviews')}>
                    {tp('page.reviews_tab_count', { count: stats?.reportsTotal ?? list.length })}
                </Chip>
                <Chip active={section === 'posts'} onClick={() => setSection('posts')}>
                    {tp('page.community_posts_tab_count', { count: stats?.postsTotal ?? postRows.length })}
                </Chip>
            </div>

            {section === 'posts' ? (
                postRows.length === 0 ? (
                    <div className="mt-6">
                        <EmptyBox title={tp('page.no_community_posts_yet')} description={tp('page.posts_appear_here')} />
                    </div>
                ) : (
                    <div className="mt-4 space-y-3.5">
                        {postRows.map((p) => (
                            <LmsCard key={p.id} className={`p-5 ${p.status === 'hidden' ? 'opacity-60' : ''}`}>
                                <div className="flex flex-wrap items-start gap-3.5">
                                    <Avatar init={p.init} color={p.col} />
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className={`text-[.93rem] font-extrabold ${inkCls}`}>{p.author}</p>
                                            {p.status === 'hidden' ? (
                                                <Pill tone="slate">{tp('page.hidden')}</Pill>
                                            ) : (
                                                <Pill tone="teal">{tp('page.visible_status')}</Pill>
                                            )}
                                            <span className={`text-[.74rem] font-semibold ${mutedCls}`}>
                                                {p.cat} · {p.date}
                                            </span>
                                        </div>
                                        <p className={`mt-1.5 text-[.9rem] font-extrabold ${inkCls}`}>{p.title}</p>
                                        {p.body && <p className={`mt-1 text-[.88rem] leading-relaxed ${mutedCls}`}>{p.body}</p>}
                                    </div>
                                    <div className="flex flex-none flex-wrap gap-2">
                                        {p.status !== 'hidden' ? (
                                            <button type="button" className={btnGhostCls} onClick={() => hidePost(p.id)}>
                                                <EyeOff className="size-4" /> {tp('page.hide_action')}
                                            </button>
                                        ) : (
                                            <button type="button" className={btnGhostCls} onClick={() => unhidePost(p.id)}>
                                                <Eye className="size-4" /> {tp('page.show_again_action')}
                                            </button>
                                        )}
                                        <button type="button" className={btnGhostCls} onClick={() => removePost(p.id)}>
                                            <Trash2 className="size-4" /> {tp('page.delete')}
                                        </button>
                                    </div>
                                </div>
                            </LmsCard>
                        ))}
                    </div>
                )
            ) : (
                <>
                    <div className="mt-6 flex flex-wrap gap-2">
                        <Chip active={tab === 'all'} onClick={() => setTab('all')}>
                            {tp('page.all')}
                        </Chip>
                        <Chip active={tab === 'pending'} onClick={() => setTab('pending')}>
                            {tp('page.check')}
                        </Chip>
                        <Chip active={tab === 'hidden'} onClick={() => setTab('hidden')}>
                            {tp('page.hidden')}
                        </Chip>
                        <Chip active={tab === 'kept'} onClick={() => setTab('kept')}>
                            {tp('page.kept_status')}
                        </Chip>
                    </div>

                    {list.length === 0 ? (
                        <div className="mt-6">
                            <EmptyBox title={tp('page.no_reports_in_status')} description={tp('page.new_reports_appear_here')} />
                        </div>
                    ) : (
                        <div className="mt-4 space-y-3.5">
                            {list.map((r) => (
                                <LmsCard key={r.id} className={`p-5 ${r.status === 'hidden' || r.status === 'removed' ? 'opacity-60' : ''}`}>
                                    <div className="flex flex-wrap items-start gap-3.5">
                                        <Avatar init={r.init} color={r.col} />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className={`text-[.93rem] font-extrabold ${inkCls}`}>{r.author}</p>
                                                {statusPill(r.status, tp)}
                                                <span className={`flex items-center gap-1 text-[.74rem] font-semibold ${mutedCls}`}>
                                                    <Flag className="size-3" /> {r.course} · {r.date}
                                                </span>
                                            </div>
                                            <p className={`mt-1.5 text-[.88rem] leading-relaxed ${mutedCls}`}>{r.post}</p>
                                            <p role="alert" className="mt-1.5 text-[.8rem] font-bold text-rose-600">
                                                {tp('page.report_reason_label', { reason: r.reason })}
                                            </p>
                                        </div>
                                        <div className="flex flex-none flex-wrap gap-2">
                                            {r.status === 'pending' && (
                                                <>
                                                    <button type="button" className={btnGhostCls} onClick={() => approve(r.id)}>
                                                        <Check className="size-4" /> {tp('page.no_problem_action')}
                                                    </button>
                                                    <button type="button" className={btnGhostCls} onClick={() => hide(r.id)}>
                                                        <EyeOff className="size-4" /> {tp('page.hide_action')}
                                                    </button>
                                                </>
                                            )}
                                            {r.status === 'hidden' && (
                                                <button type="button" className={btnGhostCls} onClick={() => approve(r.id)}>
                                                    <Eye className="size-4" /> {tp('page.show_again_action')}
                                                </button>
                                            )}
                                            {r.status !== 'removed' && (
                                                <button type="button" className={btnGhostCls} onClick={() => remove(r.id)}>
                                                    <Trash2 className="size-4" /> {tp('page.delete')}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </LmsCard>
                            ))}
                        </div>
                    )}
                </>
            )}
            {section === 'posts' ? posts && <Pager page={posts} label="Posts" /> : reports && <Pager page={reports} label="Reviews" />}
        </LmsShell>
    );
}

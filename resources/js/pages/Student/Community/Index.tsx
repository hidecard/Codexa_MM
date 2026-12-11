import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { Bookmark, Heart, MessageCircle, PenLine, Trash2, Users } from 'lucide-react';
import { Pager, applyFilters, type Paged } from '@/components/shared/pager';
import { useTranslation } from '@/lib/i18n';

type Post = {
    id: number;
    name: string;
    init: string;
    col: string;
    time: string;
    cat: string;
    title: string;
    body: string;
    likes: number;
    comments: number;
    liked: boolean;
    saved: boolean;
    mine: boolean;
    status: string;
};

type Props = { posts?: Paged<Post>; categories?: string[]; activeCategory?: string };

export default function Index({ posts: postsPage, categories = [], activeCategory = 'All' }: Props) {
    const { t: tp } = useTranslation();
    const posts = postsPage?.data ?? [];
    const cats = ['All', ...categories.filter((c) => c !== 'General')];
    // Category filter is server-side so it covers every page, not just
    // the 50 posts currently loaded.
    const cat = activeCategory;
    const setCat = (next: string) => applyFilters('/student/community', { category: next === 'All' ? undefined : next });
    const [showForm, setShowForm] = useState(false);
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [newCat, setNewCat] = useState(categories[0] ?? 'General');
    const [notice, setNotice] = useState('');
    // Saves have no backend model yet — local display state only.
    const [savedIds, setSavedIds] = useState<Set<number>>(new Set());

    const filtered = posts;

    const toggleLike = (id: number) => router.post(`/student/community/${id}/like`, {}, { preserveScroll: true });
    const toggleSave = (id: number) =>
        setSavedIds((s) => {
            const n = new Set(s);
            if (n.has(id)) n.delete(id);
            else n.add(id);
            return n;
        });

    const addPost = () => {
        if (!title.trim()) return;
        router.post(
            '/student/community',
            { category: newCat, title: title.trim(), body: body.trim() || null },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setTitle('');
                    setBody('');
                    setShowForm(false);
                    if (cat !== 'All') setCat('All');
                    setNotice(tp('page.post_published'));
                },
            },
        );
    };

    const removePost = (id: number) => {
        if (confirm(tp('page.delete_post_confirm'))) {
            router.delete(`/student/community/${id}`, { preserveScroll: true, onSuccess: () => setNotice(tp('page.post_deleted')) });
        }
    };

    return (
        <LmsShell title="Community" nav="student">
            <Head title="Community" />
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                        <Users className="size-7 text-teal-600 dark:text-teal-300" /> Community
                    </h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tp('page.community_intro')}</p>
                </div>
                <button
                    aria-expanded={showForm}
                    onClick={() => setShowForm((s) => !s)}
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                >
                    <PenLine className="size-4" /> {tp('page.write_new_post')}
                </button>
            </div>

            {notice && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200"
                >
                    {notice}
                </div>
            )}

            {showForm && (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="font-extrabold text-slate-900 dark:text-white">{tp('page.new_discussion')}</h2>
                    <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_160px]">
                        <input
                            aria-label={tp('page.category')}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder={tp('page.write_title_placeholder')}
                            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                        <select
                            aria-label={tp('page.category')}
                            value={newCat}
                            onChange={(e) => setNewCat(e.target.value)}
                            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        >
                            {categories.map((c) => (
                                <option key={c} value={c}>
                                    {c}
                                </option>
                            ))}
                        </select>
                    </div>
                    <textarea
                        aria-label={tp('page.write_details_optional_placeholder')}
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        rows={3}
                        placeholder={tp('page.write_details_optional_placeholder')}
                        className="mt-3 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <button
                        onClick={addPost}
                        disabled={!title.trim()}
                        className="mt-3 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                        {tp('page.post_button')}
                    </button>
                </div>
            )}

            <div className="mt-6 flex flex-wrap gap-2">
                {cats.map((c) => (
                    <button
                        aria-pressed={cat === c}
                        key={c}
                        onClick={() => setCat(c)}
                        className={`rounded-full px-4 py-2 text-sm font-bold ${cat === c ? 'bg-teal-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-teal-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500`}
                    >
                        {c === 'All' ? tp('page.all') : c}
                    </button>
                ))}
            </div>

            <div className="mt-6 flex flex-col gap-4">
                {filtered.map((p) => {
                    const liked = p.liked;
                    const saved = savedIds.has(p.id);
                    return (
                        <article key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-center gap-3">
                                <span
                                    className="grid size-11 shrink-0 place-items-center rounded-full text-xs font-extrabold text-white"
                                    style={{ background: p.col }}
                                >
                                    {p.init}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{p.name}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{p.time}</p>
                                </div>
                                <span className="shrink-0 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">
                                    {p.cat}
                                </span>
                                {p.mine && (
                                    <button
                                        aria-label={tp('page.delete_post_label')}
                                        onClick={() => removePost(p.id)}
                                        title={tp('page.delete_post_label')}
                                        className="shrink-0 rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        <Trash2 className="size-4" />
                                    </button>
                                )}
                            </div>
                            <Link
                                href={`/student/community/${p.id}`}
                                className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            >
                                <h3 className="mt-3.5 font-extrabold leading-snug text-slate-900 hover:text-teal-700 dark:hover:text-teal-200 dark:text-white">
                                    {p.title}
                                </h3>
                            </Link>
                            {p.body && <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{p.body}</p>}
                            <div className="mt-4 flex flex-wrap gap-2.5">
                                <button
                                    aria-pressed={liked}
                                    onClick={() => toggleLike(p.id)}
                                    className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-bold ${liked ? 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-900/20' : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500`}
                                >
                                    <Heart className={`size-4 ${liked ? 'fill-rose-500 text-rose-500' : ''}`} /> {p.likes}
                                </button>
                                <Link
                                    href={`/student/community/${p.id}`}
                                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                >
                                    <MessageCircle className="size-4" /> {tp('page.comments_count_label', { count: p.comments })}
                                </Link>
                                <button
                                    aria-pressed={saved}
                                    onClick={() => toggleSave(p.id)}
                                    className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-bold ${saved ? 'border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-800 dark:bg-teal-900/20' : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500`}
                                >
                                    <Bookmark className={`size-4 ${saved ? 'fill-teal-600 text-teal-600 dark:text-teal-300' : ''}`} />{' '}
                                    {saved ? tp('page.saved_label') : tp('common.save')}
                                </button>
                            </div>
                        </article>
                    );
                })}
                {filtered.length === 0 && (
                    <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                        {tp('page.no_posts_yet')}
                    </p>
                )}
            </div>
            <Pager page={postsPage} label="Posts" />
        </LmsShell>
    );
}

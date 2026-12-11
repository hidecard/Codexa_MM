import { Head, Link } from '@inertiajs/react';
import { Plus, Star } from 'lucide-react';
import { ClientEmpty, ClientPage, Meta, PortalCard } from '@/components/client-portal';
import { CardContent } from '@/components/ui/card';
import { formatDate } from '@/lib/format';

type Feedback = {
    id: number;
    rating: number;
    comment?: string | null;
    created_at?: string;
    project?: { id: number; title: string } | null;
};

type Paginator<T> = { data: T[]; total: number; current_page: number; last_page: number };

type Props = {
    feedback?: Paginator<Feedback> | Feedback[];
    flash?: { success?: string | null; error?: string | null };
};

function Stars({ rating }: { rating: number }) {
    return (
        <span className="inline-flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
            {[1, 2, 3, 4, 5].map((value) => (
                <Star key={value} className={`size-4 ${value <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
            ))}
        </span>
    );
}

export default function Index({ feedback = [], flash }: Props) {
    const items = Array.isArray(feedback) ? feedback : (feedback.data ?? []);
    const total = Array.isArray(feedback) ? items.length : feedback.total;
    const currentPage = Array.isArray(feedback) ? 1 : feedback.current_page;
    const lastPage = Array.isArray(feedback) ? 1 : feedback.last_page;

    return (
        <ClientPage title="Feedback" description="Ratings and comments you have shared about completed projects.">
            <Head title="Client Feedback" />
            {flash?.success && (
                <p role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                    {flash.success}
                </p>
            )}
            {flash?.error && (
                <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
                    {flash.error}
                </p>
            )}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-500">{total} feedback entries</p>
                <Link
                    href="/client/feedback/create"
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                    <Plus className="size-4" /> Give feedback
                </Link>
            </div>
            {items.length === 0 ? (
                <div className="mt-8">
                    <ClientEmpty title="No feedback yet" description="When a project is completed or ready for your review, you can rate it here." />
                </div>
            ) : (
                <div className="mt-6 grid gap-4 lg:grid-cols-2">
                    {items.map((entry) => (
                        <PortalCard key={entry.id}>
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        {entry.project ? (
                                            <Link
                                                href={`/client/projects/${entry.project.id}`}
                                                className="text-lg font-black text-slate-950 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                            >
                                                {entry.project.title}
                                            </Link>
                                        ) : (
                                            <p className="text-lg font-black text-slate-950">Project</p>
                                        )}
                                        <Meta>{formatDate(entry.created_at)}</Meta>
                                    </div>
                                    <Stars rating={entry.rating} />
                                </div>
                                {entry.comment && <p className="mt-4 whitespace-pre-line text-sm text-slate-700">{entry.comment}</p>}
                            </CardContent>
                        </PortalCard>
                    ))}
                </div>
            )}
            {lastPage > 1 && (
                <div className="mt-8 flex items-center justify-between text-sm">
                    {currentPage > 1 ? (
                        <Link
                            href={`/client/feedback?page=${currentPage - 1}`}
                            className="font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                            ← Previous
                        </Link>
                    ) : (
                        <span />
                    )}
                    <span className="text-slate-500">
                        Page {currentPage} of {lastPage}
                    </span>
                    {currentPage < lastPage ? (
                        <Link
                            href={`/client/feedback?page=${currentPage + 1}`}
                            className="font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                            Next →
                        </Link>
                    ) : (
                        <span />
                    )}
                </div>
            )}
        </ClientPage>
    );
}

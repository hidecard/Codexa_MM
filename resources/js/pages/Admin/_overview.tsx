import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { LmsShell } from '@/components/shared/lms-shell';
import { EmptyBox, LmsCard, PageIntro, Pill, inkCls, mutedCls } from '@/pages/Admin/Academy/_shared';

export type Paginator<T> = {
    data: T[];
    total: number;
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

export function OverviewPage({ title, eyebrow, description, children }: { title: string; eyebrow: string; description: string; children: ReactNode }) {
    return (
        <LmsShell title={title} nav="admin">
            <Head title={title} />
            <PageIntro eyebrow={eyebrow} title={title} description={description} />
            <div className="mt-6">{children}</div>
        </LmsShell>
    );
}

export function StatusPill({ value }: { value: string | null | undefined }) {
    if (!value) return <span className={mutedCls}>—</span>;
    const tone = ['published', 'completed', 'paid', 'approved'].includes(value)
        ? 'green'
        : ['draft', 'pending', 'partial'].includes(value)
          ? 'amber'
          : ['cancelled', 'failed', 'overdue'].includes(value)
            ? 'rose'
            : 'slate';
    return <Pill tone={tone}>{value.split('_').join(' ')}</Pill>;
}

export function OverviewTable<T extends { id: number }>({
    items,
    emptyTitle,
    emptyDescription,
    head,
    row,
    paginator,
    caption,
}: {
    items: T[];
    emptyTitle: string;
    emptyDescription: string;
    head: string[];
    caption: string;
    row: (item: T) => ReactNode;
    paginator?: Paginator<T>;
}) {
    if (items.length === 0) {
        return <EmptyBox title={emptyTitle} description={emptyDescription} />;
    }
    return (
        <LmsCard className="overflow-x-auto p-0">
            <table className="w-full min-w-[640px] text-left text-sm">
                <caption className="sr-only">{caption}</caption>
                <thead>
                    <tr className="border-b border-slate-200 dark:border-[#1e2c52]">
                        {head.map((h) => (
                            <th scope="col" key={h} className={`px-4 py-3 font-bold ${mutedCls}`}>
                                {h}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className={inkCls}>{items.map((item) => row(item))}</tbody>
            </table>
            {paginator && paginator.last_page > 1 && (
                <nav aria-label="Pagination" className={`flex items-center justify-between px-4 py-3 text-sm ${mutedCls}`}>
                    <span>
                        Page {paginator.current_page} of {paginator.last_page} · {paginator.total} records
                    </span>
                    <span className="flex gap-3">
                        {paginator.prev_page_url && (
                            <Link
                                href={paginator.prev_page_url}
                                rel="prev"
                                className="rounded font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                            >
                                ← Previous
                            </Link>
                        )}
                        {paginator.next_page_url && (
                            <Link
                                href={paginator.next_page_url}
                                rel="next"
                                className="rounded font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                            >
                                Next →
                            </Link>
                        )}
                    </span>
                </nav>
            )}
        </LmsCard>
    );
}

export const cellCls = 'px-4 py-3 align-top';
export const rowCls = 'border-b border-slate-100 last:border-0 dark:border-[#16213f]';

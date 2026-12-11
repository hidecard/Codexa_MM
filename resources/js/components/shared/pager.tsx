import { useEffect, useRef } from 'react';
import { Link, router } from '@inertiajs/react';
import { useTranslation } from '@/lib/i18n';

/** Laravel paginator shape after ->through() mapping (slice A pagination). */
export type Paged<T> = {
    data: T[];
    total: number;
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

const btnCls =
    'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-[#1e2c52] dark:bg-[#0d1730] dark:text-[#e9eefb] dark:hover:bg-[#12234a]';

/** Prev/next pager for server-paginated indexes. Filter params ride along
 *  in the paginator URLs because controllers call ->withQueryString(). */
export function Pager<T>({ page, label }: { page?: Paged<T> | null; label?: string }) {
    const { t } = useTranslation();
    if (!page || page.last_page <= 1) return null;
    return (
        <div className="mt-5 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-500 dark:text-[#97a6c6]">
                {label ? `${label} · ` : ''}
                {t('common.page_of', { current: page.current_page, last: page.last_page })} · {t('common.total_count', { total: page.total })}
            </p>
            <div className="flex gap-2">
                {page.prev_page_url && (
                    <Link href={page.prev_page_url} preserveState preserveScroll className={btnCls}>
                        ← {t('common.previous')}
                    </Link>
                )}
                {page.next_page_url && (
                    <Link href={page.next_page_url} preserveState preserveScroll className={btnCls}>
                        {t('common.next')} →
                    </Link>
                )}
            </div>
        </div>
    );
}

/**
 * Reload an index with server-side filter params. Empty values and the
 * 'all' tab are omitted so URLs stay clean; page resets to 1 because the
 * `page` param is never carried over.
 */
export function applyFilters(path: string, params: Record<string, string | number | undefined | null>) {
    const data: Record<string, string> = {};
    for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null) continue;
        const v = String(value).trim();
        if (v === '' || v === 'all') continue;
        data[key] = v;
    }
    router.get(path, data, { preserveState: true, preserveScroll: true, replace: true });
}

/**
 * Debounced search: fires onSearch 350ms after the input settles, only
 * when the value differs from what the server last applied (`applied`).
 */
export function useDebouncedSearch(value: string, applied: string, onSearch: (q: string) => void) {
    const callback = useRef(onSearch);
    callback.current = onSearch;
    useEffect(() => {
        if (value.trim() === applied.trim()) return;
        const t = setTimeout(() => callback.current(value.trim()), 350);
        return () => clearTimeout(t);
    }, [value, applied]);
}

import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { FileText, Search } from 'lucide-react';
import { ClientEmpty, ClientPage, Meta, PortalCard, StatusBadge } from '@/components/client-portal';
import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { formatDate, formatKyat } from '@/lib/format';

type Quotation = {
    id: number;
    quotation_number: string;
    status: string;
    subtotal: string | number;
    tax_amount: string | number;
    total: string | number;
    valid_until?: string | null;
    created_at?: string;
    items?: { id: number }[];
};

type Paginator<T> = { data: T[]; total: number; current_page: number; last_page: number };

type Props = {
    quotations?: Paginator<Quotation> | Quotation[];
    filters?: { search?: string; status?: string };
    statuses?: string[];
};

export default function Index({ quotations = [], filters = {}, statuses = [] }: Props) {
    const items = Array.isArray(quotations) ? quotations : (quotations.data ?? []);
    const total = Array.isArray(quotations) ? items.length : quotations.total;
    const currentPage = Array.isArray(quotations) ? 1 : quotations.current_page;
    const lastPage = Array.isArray(quotations) ? 1 : quotations.last_page;
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');

    const applyFilters = () => {
        router.get('/client/quotations', { search: search || undefined, status: status || undefined }, { preserveState: true, replace: true });
    };

    const pageHref = (page: number) => {
        const params = new URLSearchParams();
        if (filters.search) params.set('search', filters.search);
        if (filters.status) params.set('status', filters.status);
        params.set('page', String(page));
        return `/client/quotations?${params.toString()}`;
    };

    return (
        <ClientPage title="Quotations" description="Review price quotations for your projects and approve or reject them.">
            <Head title="Client Quotations" />
            <div className="mt-8 flex flex-wrap items-end gap-3">
                <div className="min-w-56 flex-1">
                    <Input
                        label="Search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        onKeyDown={(event) => event.key === 'Enter' && applyFilters()}
                        placeholder="Quotation number…"
                    />
                </div>
                <div>
                    <label htmlFor="quotation-status" className="mb-1.5 block text-sm font-medium text-slate-700">
                        Status
                    </label>
                    <select
                        id="quotation-status"
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                        className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                        <option value="">All statuses</option>
                        {statuses.map((value) => (
                            <option key={value} value={value}>
                                {value.split('_').join(' ')}
                            </option>
                        ))}
                    </select>
                </div>
                <Button type="button" onClick={applyFilters}>
                    <Search className="size-4" /> Filter
                </Button>
                {(filters.search || filters.status) && (
                    <Link
                        href="/client/quotations"
                        className="pb-2 text-sm font-bold text-slate-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                        Clear
                    </Link>
                )}
            </div>
            <p className="mt-4 text-sm text-slate-500">{total} quotations</p>
            {items.length === 0 ? (
                <div className="mt-8">
                    <ClientEmpty title="No quotations yet" description="Quotations prepared for your projects will appear here." />
                </div>
            ) : (
                <div className="mt-6 grid gap-4 lg:grid-cols-2">
                    {items.map((quotation) => (
                        <PortalCard key={quotation.id}>
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex gap-3">
                                        <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                                            <FileText className="size-5" />
                                        </div>
                                        <div>
                                            <Link
                                                href={`/client/quotations/${quotation.id}`}
                                                className="text-lg font-black text-slate-950 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                            >
                                                {quotation.quotation_number}
                                            </Link>
                                            <Meta>
                                                {quotation.items?.length ?? 0} items · Issued {formatDate(quotation.created_at)}
                                            </Meta>
                                        </div>
                                    </div>
                                    <StatusBadge value={quotation.status} />
                                </div>
                                <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                                    <div className="rounded-xl bg-slate-50 p-3">
                                        <span className="block text-slate-500">Total</span>
                                        <strong>{formatKyat(Number(quotation.total))}</strong>
                                    </div>
                                    <div className="rounded-xl bg-slate-50 p-3">
                                        <span className="block text-slate-500">Valid until</span>
                                        <strong>{formatDate(quotation.valid_until)}</strong>
                                    </div>
                                </div>
                                <div className="mt-5 flex items-center justify-end border-t border-slate-100 pt-4">
                                    <Link
                                        href={`/client/quotations/${quotation.id}`}
                                        className="text-sm font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    >
                                        View quotation →
                                    </Link>
                                </div>
                            </CardContent>
                        </PortalCard>
                    ))}
                </div>
            )}
            {lastPage > 1 && (
                <div className="mt-8 flex items-center justify-between text-sm">
                    {currentPage > 1 ? (
                        <Link
                            href={pageHref(currentPage - 1)}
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
                            href={pageHref(currentPage + 1)}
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

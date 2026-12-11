import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Receipt, Search } from 'lucide-react';
import { ClientEmpty, ClientPage, Meta, PortalCard, StatusBadge } from '@/components/client-portal';
import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { formatDate, formatKyat } from '@/lib/format';

type Invoice = {
    id: number;
    invoice_number: string;
    status: string;
    total: string | number;
    paid_amount: string | number;
    due_date?: string | null;
    created_at?: string;
    items?: { id: number }[];
    payments?: { id: number }[];
};

type Paginator<T> = { data: T[]; total: number; current_page: number; last_page: number };

type Props = {
    invoices?: Paginator<Invoice> | Invoice[];
    filters?: { search?: string; status?: string };
    statuses?: string[];
};

export default function Index({ invoices = [], filters = {}, statuses = [] }: Props) {
    const items = Array.isArray(invoices) ? invoices : (invoices.data ?? []);
    const total = Array.isArray(invoices) ? items.length : invoices.total;
    const currentPage = Array.isArray(invoices) ? 1 : invoices.current_page;
    const lastPage = Array.isArray(invoices) ? 1 : invoices.last_page;
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');

    const applyFilters = () => {
        router.get('/client/invoices', { search: search || undefined, status: status || undefined }, { preserveState: true, replace: true });
    };

    const pageHref = (page: number) => {
        const params = new URLSearchParams();
        if (filters.search) params.set('search', filters.search);
        if (filters.status) params.set('status', filters.status);
        params.set('page', String(page));
        return `/client/invoices?${params.toString()}`;
    };

    return (
        <ClientPage title="Invoices" description="Invoices for your projects, amounts paid, and balances still due.">
            <Head title="Client Invoices" />
            <div className="mt-8 flex flex-wrap items-end gap-3">
                <div className="min-w-56 flex-1">
                    <Input
                        label="Search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        onKeyDown={(event) => event.key === 'Enter' && applyFilters()}
                        placeholder="Invoice number…"
                    />
                </div>
                <div>
                    <label htmlFor="invoice-status" className="mb-1.5 block text-sm font-medium text-slate-700">
                        Status
                    </label>
                    <select
                        id="invoice-status"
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
                        href="/client/invoices"
                        className="pb-2 text-sm font-bold text-slate-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                        Clear
                    </Link>
                )}
                <Link
                    href="/client/payments"
                    className="ml-auto pb-2 text-sm font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                    Payments →
                </Link>
            </div>
            <p className="mt-4 text-sm text-slate-500">{total} invoices</p>
            {items.length === 0 ? (
                <div className="mt-8">
                    <ClientEmpty title="No invoices yet" description="Invoices issued for your projects will appear here." />
                </div>
            ) : (
                <div className="mt-6 grid gap-4 lg:grid-cols-2">
                    {items.map((invoice) => {
                        const balance = Number(invoice.total) - Number(invoice.paid_amount);
                        return (
                            <PortalCard key={invoice.id}>
                                <CardContent className="p-6">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex gap-3">
                                            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                                                <Receipt className="size-5" />
                                            </div>
                                            <div>
                                                <Link
                                                    href={`/client/invoices/${invoice.id}`}
                                                    className="text-lg font-black text-slate-950 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                                >
                                                    {invoice.invoice_number}
                                                </Link>
                                                <Meta>
                                                    Issued {formatDate(invoice.created_at)} · Due {formatDate(invoice.due_date)}
                                                </Meta>
                                            </div>
                                        </div>
                                        <StatusBadge value={invoice.status} />
                                    </div>
                                    <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
                                        <div className="rounded-xl bg-slate-50 p-3">
                                            <span className="block text-slate-500">Total</span>
                                            <strong>{formatKyat(Number(invoice.total))}</strong>
                                        </div>
                                        <div className="rounded-xl bg-slate-50 p-3">
                                            <span className="block text-slate-500">Paid</span>
                                            <strong>{formatKyat(Number(invoice.paid_amount))}</strong>
                                        </div>
                                        <div className="rounded-xl bg-slate-50 p-3">
                                            <span className="block text-slate-500">Balance due</span>
                                            <strong>{formatKyat(balance)}</strong>
                                        </div>
                                    </div>
                                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                                        <span className="text-sm text-slate-500">{invoice.payments?.length ?? 0} payments recorded</span>
                                        <Link
                                            href={`/client/invoices/${invoice.id}`}
                                            className="text-sm font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                        >
                                            View invoice →
                                        </Link>
                                    </div>
                                </CardContent>
                            </PortalCard>
                        );
                    })}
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

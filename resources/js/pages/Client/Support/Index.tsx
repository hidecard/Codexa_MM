import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { LifeBuoy, Plus, Search, Send } from 'lucide-react';
import { ClientEmpty, ClientPage, Meta, PortalCard, StatusBadge } from '@/components/client-portal';
import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/lib/format';

type Ticket = {
    id: number;
    subject: string;
    status: string;
    priority: number;
    created_at?: string;
    updated_at?: string;
    project?: { id: number; title: string } | null;
    messages?: { id: number; message: string; created_at?: string; user?: { id: number; name: string } | null }[];
};

type Paginator<T> = { data: T[]; total: number; current_page: number; last_page: number };

type Props = {
    tickets?: Paginator<Ticket> | Ticket[];
    filters?: { search?: string; status?: string };
    statuses?: string[];
    projects?: { id: number; title: string }[];
    flash?: { success?: string | null; error?: string | null };
};

const selectClass =
    'h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';

export default function Index({ tickets = [], filters = {}, statuses = [], projects = [], flash }: Props) {
    const items = Array.isArray(tickets) ? tickets : (tickets.data ?? []);
    const total = Array.isArray(tickets) ? items.length : tickets.total;
    const currentPage = Array.isArray(tickets) ? 1 : tickets.current_page;
    const lastPage = Array.isArray(tickets) ? 1 : tickets.last_page;
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [showForm, setShowForm] = useState(false);
    const form = useForm({ project_id: '', subject: '', message: '', priority: '1' });

    const applyFilters = () => {
        router.get('/client/support', { search: search || undefined, status: status || undefined }, { preserveState: true, replace: true });
    };

    const pageHref = (page: number) => {
        const params = new URLSearchParams();
        if (filters.search) params.set('search', filters.search);
        if (filters.status) params.set('status', filters.status);
        params.set('page', String(page));
        return `/client/support?${params.toString()}`;
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.post('/client/support', {
            onSuccess: () => {
                form.reset();
                setShowForm(false);
            },
        });
    };

    return (
        <ClientPage title="Support" description="Open a support ticket and follow replies from the Codexa team.">
            <Head title="Client Support" />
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
            <div className="mt-8 flex flex-wrap items-end gap-3">
                <div className="min-w-56 flex-1">
                    <Input
                        label="Search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        onKeyDown={(event) => event.key === 'Enter' && applyFilters()}
                        placeholder="Ticket subject…"
                    />
                </div>
                <div>
                    <label htmlFor="ticket-status" className="mb-1.5 block text-sm font-medium text-slate-700">
                        Status
                    </label>
                    <select id="ticket-status" value={status} onChange={(event) => setStatus(event.target.value)} className={selectClass}>
                        <option value="">All statuses</option>
                        {statuses.map((value) => (
                            <option key={value} value={value}>
                                {value.split('_').join(' ')}
                            </option>
                        ))}
                    </select>
                </div>
                <Button type="button" variant="outline" onClick={applyFilters}>
                    <Search className="size-4" /> Filter
                </Button>
                <Button type="button" className="ml-auto" onClick={() => setShowForm((value) => !value)}>
                    <Plus className="size-4" /> New ticket
                </Button>
            </div>
            {showForm && (
                <PortalCard className="mt-6">
                    <CardContent className="p-6">
                        <h2 className="text-lg font-black">New support ticket</h2>
                        <form onSubmit={submit} className="mt-4 space-y-4">
                            <Input
                                label="Subject"
                                value={form.data.subject}
                                onChange={(event) => form.setData('subject', event.target.value)}
                                error={form.errors.subject}
                                placeholder="What do you need help with?"
                                maxLength={255}
                                required
                            />
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="ticket-project" className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Project (optional)
                                    </label>
                                    <select
                                        id="ticket-project"
                                        value={form.data.project_id}
                                        onChange={(event) => form.setData('project_id', event.target.value)}
                                        className={selectClass}
                                    >
                                        <option value="">Not project-specific</option>
                                        {projects.map((project) => (
                                            <option key={project.id} value={project.id}>
                                                {project.title}
                                            </option>
                                        ))}
                                    </select>
                                    {form.errors.project_id && (
                                        <p role="alert" className="mt-1.5 text-sm text-rose-600">
                                            {form.errors.project_id}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="ticket-priority" className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Priority
                                    </label>
                                    <select
                                        id="ticket-priority"
                                        value={form.data.priority}
                                        onChange={(event) => form.setData('priority', event.target.value)}
                                        className={selectClass}
                                    >
                                        <option value="1">1 — Low</option>
                                        <option value="2">2 — Medium</option>
                                        <option value="3">3 — High</option>
                                        <option value="4">4 — Highest</option>
                                    </select>
                                    {form.errors.priority && (
                                        <p role="alert" className="mt-1.5 text-sm text-rose-600">
                                            {form.errors.priority}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div>
                                <label htmlFor="ticket-message" className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Message
                                </label>
                                <Textarea
                                    id="ticket-message"
                                    value={form.data.message}
                                    onChange={(event) => form.setData('message', event.target.value)}
                                    placeholder="Describe the issue or question…"
                                    required
                                />
                                {form.errors.message && (
                                    <p role="alert" className="mt-1.5 text-sm text-rose-600">
                                        {form.errors.message}
                                    </p>
                                )}
                            </div>
                            <div className="flex justify-end gap-3">
                                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={form.processing || !form.data.subject.trim() || !form.data.message.trim()}>
                                    <Send className="size-4" /> Create ticket
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </PortalCard>
            )}
            <p className="mt-6 text-sm text-slate-500">{total} tickets</p>
            {items.length === 0 ? (
                <div className="mt-6">
                    <ClientEmpty title="No support tickets yet" description="When you open a ticket, it and the team's replies will appear here." />
                </div>
            ) : (
                <div className="mt-6 grid gap-3">
                    {items.map((ticket) => (
                        <PortalCard key={ticket.id}>
                            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                                        <LifeBuoy className="size-5" />
                                    </div>
                                    <div>
                                        <Link
                                            href={`/client/support/${ticket.id}`}
                                            className="font-black text-slate-950 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                        >
                                            {ticket.subject}
                                        </Link>
                                        <Meta>
                                            {ticket.project?.title || 'General'} · Priority {ticket.priority} · {ticket.messages?.length ?? 0} messages · Opened{' '}
                                            {formatDate(ticket.created_at)}
                                        </Meta>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <StatusBadge value={ticket.status} />
                                    <Link
                                        href={`/client/support/${ticket.id}`}
                                        className="text-sm font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    >
                                        View →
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

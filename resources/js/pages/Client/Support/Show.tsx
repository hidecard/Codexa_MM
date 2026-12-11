import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Send } from 'lucide-react';
import { ClientPage, Meta, PortalCard, StatusBadge } from '@/components/client-portal';
import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/lib/format';

type TicketMessage = {
    id: number;
    message: string;
    is_internal?: boolean;
    created_at?: string;
    user?: { id: number; name: string } | null;
};

type Ticket = {
    id: number;
    subject: string;
    status: string;
    priority: number;
    created_at?: string;
    project?: { id: number; title: string } | null;
    client?: { id: number; name: string; email: string } | null;
    messages?: TicketMessage[];
};

type Props = {
    ticket: Ticket;
    flash?: { success?: string | null; error?: string | null };
};

type SharedProps = { auth?: { user?: { id: number; name: string } | null } };

export default function Show({ ticket, flash }: Props) {
    const { props } = usePage<SharedProps>();
    const currentUserId = props.auth?.user?.id;
    const form = useForm({ message: '' });
    const messages = (ticket.messages ?? []).filter((message) => !message.is_internal);
    const canReply = ticket.status !== 'closed';

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.post(`/client/support/${ticket.id}/messages`, {
            onSuccess: () => form.reset(),
        });
    };

    return (
        <ClientPage title={ticket.subject} description="Support ticket conversation with the Codexa team.">
            <Head title={ticket.subject} />
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <Link
                    href="/client/support"
                    className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                    <ArrowLeft className="size-4" /> All tickets
                </Link>
                <StatusBadge value={ticket.status} />
            </div>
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
            <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
                <PortalCard>
                    <CardContent className="p-6">
                        <h2 className="text-lg font-black">Messages</h2>
                        <div className="mt-4 space-y-4">
                            {messages.length ? (
                                messages.map((message) => {
                                    const mine = currentUserId !== undefined && message.user?.id === currentUserId;
                                    return (
                                        <div key={message.id} className={`rounded-xl p-4 ${mine ? 'ml-8 bg-blue-50' : 'mr-8 bg-slate-50'}`}>
                                            <p className="whitespace-pre-line text-sm text-slate-800">{message.message}</p>
                                            <Meta>
                                                {mine ? 'You' : message.user?.name || 'Codexa team'} · {formatDate(message.created_at)}
                                            </Meta>
                                        </div>
                                    );
                                })
                            ) : (
                                <p className="text-sm text-slate-500">No messages on this ticket yet.</p>
                            )}
                        </div>
                        {canReply ? (
                            <form onSubmit={submit} className="mt-6 border-t border-slate-100 pt-4">
                                <label htmlFor="reply-message" className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Reply
                                </label>
                                <Textarea
                                    id="reply-message"
                                    value={form.data.message}
                                    onChange={(event) => form.setData('message', event.target.value)}
                                    placeholder="Write a reply…"
                                    required
                                />
                                {form.errors.message && (
                                    <p role="alert" className="mt-1.5 text-sm text-rose-600">
                                        {form.errors.message}
                                    </p>
                                )}
                                <div className="mt-3 flex justify-end">
                                    <Button type="submit" disabled={form.processing || !form.data.message.trim()}>
                                        <Send className="size-4" /> Send reply
                                    </Button>
                                </div>
                            </form>
                        ) : (
                            <p className="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                                This ticket is closed, so replies are disabled.{' '}
                                <Link
                                    href="/client/support"
                                    className="font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                >
                                    Open a new ticket
                                </Link>{' '}
                                if you still need help.
                            </p>
                        )}
                    </CardContent>
                </PortalCard>
                <div className="space-y-6">
                    <PortalCard>
                        <CardContent className="p-6">
                            <h2 className="text-lg font-black">Details</h2>
                            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                                <div className="rounded-xl bg-slate-50 p-3">
                                    <span className="block text-slate-500">Opened</span>
                                    <strong>{formatDate(ticket.created_at)}</strong>
                                </div>
                                <div className="rounded-xl bg-slate-50 p-3">
                                    <span className="block text-slate-500">Priority</span>
                                    <strong>{ticket.priority}</strong>
                                </div>
                            </div>
                            {ticket.project && (
                                <Meta>
                                    Project:{' '}
                                    <Link
                                        href={`/client/projects/${ticket.project.id}`}
                                        className="font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    >
                                        {ticket.project.title}
                                    </Link>
                                </Meta>
                            )}
                        </CardContent>
                    </PortalCard>
                </div>
            </div>
        </ClientPage>
    );
}

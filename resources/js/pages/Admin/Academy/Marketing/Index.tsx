import { useState, type FormEvent } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { CalendarClock, Mail, Pencil, Plus, Send, Trash2 } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { formatNumber } from '@/lib/format';
import {
    EmptyBox,
    LmsCard,
    PageIntro,
    Pill,
    btnAccentCls,
    btnGhostCls,
    inkCls,
    inputCls,
    labelCls,
    mutedCls,
    Pager,
    type Paged,
} from '@/pages/Admin/Academy/_shared';
import { useTranslation } from '@/lib/i18n';

type Campaign = {
    id: number;
    name: string;
    subject: string;
    body: string;
    audience: string;
    audience_label: string;
    status: 'draft' | 'scheduled' | 'sent';
    scheduled_at: string | null;
    sent_at: string | null;
    sent: number;
    opened: number;
    clicked: number;
    when: string;
};

type Props = {
    campaigns?: Paged<Campaign>;
    stats?: { total: number; totalSent: number };
    audiences?: Record<string, string>;
    mailConfigured?: boolean;
};

export default function Index({ campaigns, audiences = {}, mailConfigured = false, stats }: Props) {
    const { t: tp } = useTranslation();
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [scheduleFor, setScheduleFor] = useState<number | null>(null);
    const [scheduleAt, setScheduleAt] = useState('');

    const form = useForm({ name: '', subject: '', audience: 'all', body: '' });

    const totalSent = stats?.totalSent ?? 0;

    const startEdit = (c: Campaign) => {
        setEditingId(c.id);
        form.setData({ name: c.name, subject: c.subject, audience: c.audience, body: c.body });
        setNotice('');
        setError('');
    };

    const cancelEdit = () => {
        setEditingId(null);
        form.reset();
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        setError('');
        const opts = {
            preserveScroll: true,
            onSuccess: () => {
                setNotice(editingId ? tp('page.campaign_updated_notice') : tp('page.campaign_draft_saved_notice'));
                setEditingId(null);
                form.reset();
            },
            onError: () => setError(tp('page.save_failed_check')),
        };
        if (editingId) {
            form.put(`/admin/academy/marketing/campaigns/${editingId}`, opts);
        } else {
            form.post('/admin/academy/marketing/campaigns', opts);
        }
    };

    const sendNow = (c: Campaign) => {
        setError('');
        router.post(
            `/admin/academy/marketing/campaigns/${c.id}/send`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setNotice(tp('page.campaign_sent_notice', { subject: c.subject })),
                onError: (errs) => setError((errs.send as string) ?? tp('page.campaign_send_failed')),
            },
        );
    };

    const schedule = (c: Campaign) => {
        if (!scheduleAt) return;
        setError('');
        router.post(
            `/admin/academy/marketing/campaigns/${c.id}/schedule`,
            { scheduled_at: scheduleAt },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setNotice(tp('page.campaign_scheduled_notice', { subject: c.subject }));
                    setScheduleFor(null);
                    setScheduleAt('');
                },
                onError: (errs) => setError((errs.scheduled_at as string) ?? tp('page.scheduling_failed')),
            },
        );
    };

    const remove = (c: Campaign) => {
        router.delete(`/admin/academy/marketing/campaigns/${c.id}`, {
            preserveScroll: true,
            onSuccess: () => setNotice(tp('page.campaign_deleted_notice', { subject: c.subject })),
        });
    };

    return (
        <LmsShell title={tp('page.manage_email_campaigns')} nav="admin">
            <Head title={tp('page.manage_email_campaigns')} />
            <PageIntro
                eyebrow="ADMIN"
                title={tp('page.manage_email_campaigns')}
                description={tp('page.admin_marketing_intro', { campaigns: stats?.total ?? campaigns?.total ?? 0, sent: formatNumber(totalSent) })}
            />

            {!mailConfigured && (
                <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                    {tp('page.mail_server_not_configured')}
                </div>
            )}

            {notice && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200"
                >
                    {notice}
                </div>
            )}
            {error && (
                <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
                    {error}
                </div>
            )}

            <LmsCard className="mt-6 p-5 sm:p-6">
                <h2 className={`flex items-center gap-2 text-[1.05rem] font-extrabold ${inkCls}`}>
                    <Plus className="size-5" /> {editingId ? tp('page.edit_campaign') : tp('page.new_campaign')}
                </h2>
                <form onSubmit={submit} className="mt-4 grid gap-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Input label={tp('page.campaign_name_optional')} value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                        <Input label={tp('page.subject_label')} value={form.data.subject} onChange={(e) => form.setData('subject', e.target.value)} required />
                    </div>
                    {form.errors.subject && (
                        <p role="alert" className="-mt-1 text-xs font-semibold text-rose-600">
                            {form.errors.subject}
                        </p>
                    )}
                    <div>
                        <label htmlFor="admin-academy-marketing-1" className={labelCls}>
                            {tp('page.recipients_label')}
                        </label>
                        <select
                            id="admin-academy-marketing-1"
                            className={inputCls}
                            value={form.data.audience}
                            onChange={(e) => form.setData('audience', e.target.value)}
                        >
                            {Object.entries(audiences).map(([key, label]) => (
                                <option key={key} value={key}>
                                    {label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="admin-academy-marketing-2" className={labelCls}>
                            {tp('page.email_body_label')}
                        </label>
                        <Textarea id="admin-academy-marketing-2" rows={4} value={form.data.body} onChange={(e) => form.setData('body', e.target.value)} />
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                        <button type="submit" className={btnAccentCls} disabled={form.processing}>
                            {editingId ? tp('page.save_changes') : tp('page.save_draft')}
                        </button>
                        {editingId && (
                            <button type="button" className={btnGhostCls} onClick={cancelEdit}>
                                {tp('page.cancel_edit')}
                            </button>
                        )}
                    </div>
                </form>
            </LmsCard>

            {(campaigns?.data.length ?? 0) === 0 ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.no_campaigns_yet')} description={tp('page.create_first_campaign_hint')} />
                </div>
            ) : (
                <div className="mt-6 space-y-3.5">
                    {(campaigns?.data ?? []).map((c) => (
                        <LmsCard key={c.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                            <span className="grid size-11 flex-none place-items-center rounded-xl bg-teal-600/10 text-teal-700 dark:text-teal-300">
                                <Mail className="size-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className={`text-[.95rem] font-extrabold leading-snug ${inkCls}`}>{c.subject}</p>
                                <p className={`mt-0.5 text-[.8rem] ${mutedCls}`}>
                                    {c.audience_label} · {c.when}
                                    {c.name !== c.subject ? ` · ${c.name}` : ''}
                                </p>
                                {c.status === 'sent' ? (
                                    <p className={`mt-1 text-[.8rem] font-semibold ${inkCls}`}>
                                        {tp('page.campaign_stats', {
                                            sent: formatNumber(c.sent),
                                            opened: formatNumber(c.opened),
                                            clicked: formatNumber(c.clicked),
                                        })}
                                    </p>
                                ) : c.status === 'scheduled' ? (
                                    <p className={`mt-1 text-[.8rem] font-semibold ${mutedCls}`}>{tp('page.scheduled_to_send')}</p>
                                ) : (
                                    <p className={`mt-1 text-[.8rem] font-semibold ${mutedCls}`}>{tp('page.not_sent_yet')}</p>
                                )}
                                {scheduleFor === c.id && (
                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                        <input
                                            aria-label={tp('page.send_time_label')}
                                            className={inputCls}
                                            type="datetime-local"
                                            value={scheduleAt}
                                            onChange={(e) => setScheduleAt(e.target.value)}
                                        />
                                        <button type="button" className={btnAccentCls} onClick={() => schedule(c)}>
                                            {tp('page.schedule_action')}
                                        </button>
                                        <button type="button" className={btnGhostCls} onClick={() => setScheduleFor(null)}>
                                            {tp('common.cancel')}
                                        </button>
                                    </div>
                                )}
                            </div>
                            <div className="flex flex-none flex-wrap items-center gap-2">
                                {c.status === 'sent' ? (
                                    <Pill tone="teal">{tp('page.sent_status')}</Pill>
                                ) : c.status === 'scheduled' ? (
                                    <>
                                        <Pill tone="amber">{tp('page.scheduled_status')}</Pill>
                                        <button type="button" className={btnAccentCls} onClick={() => sendNow(c)}>
                                            <Send className="size-4" /> {tp('page.send_now')}
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <Pill tone="slate">{tp('page.draft_badge')}</Pill>
                                        <button aria-expanded={scheduleFor === c.id} type="button" className={btnGhostCls} onClick={() => setScheduleFor(c.id)}>
                                            <CalendarClock className="size-4" /> {tp('page.schedule_short')}
                                        </button>
                                        <button type="button" className={btnAccentCls} onClick={() => sendNow(c)}>
                                            <Send className="size-4" /> {tp('page.send_now')}
                                        </button>
                                    </>
                                )}
                                {c.status !== 'sent' && (
                                    <button type="button" className={btnGhostCls} onClick={() => startEdit(c)}>
                                        <Pencil className="size-4" /> {tp('page.edit')}
                                    </button>
                                )}
                                <button
                                    aria-label={tp('page.delete')}
                                    type="button"
                                    className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    onClick={() => remove(c)}
                                    title={tp('page.delete')}
                                >
                                    <Trash2 className="size-4" />
                                </button>
                            </div>
                        </LmsCard>
                    ))}
                </div>
            )}
            {campaigns && <Pager page={campaigns} />}
        </LmsShell>
    );
}

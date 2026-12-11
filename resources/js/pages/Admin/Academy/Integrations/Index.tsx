import { useState, type FormEvent } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { KeyRound, Link2, Pencil, Plus, RefreshCw, Send, Trash2 } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { SectionCard } from '@/components/lms/section-card';
import { Input } from '@/components/ui/input';
import { LmsCard, PageIntro, Pill, btnAccentCls, btnGhostCls, inkCls, inputCls, labelCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { Pager, type Paged } from '@/components/shared/pager';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

const SERVICES: { key: string; name: string; descKey: TranslationKey; connected: boolean }[] = [
    { key: 'kbzpay', name: 'KBZPay', descKey: 'page.payment_gateway_qr', connected: true },
    { key: 'wavepay', name: 'WavePay', descKey: 'page.payment_gateway_qr', connected: true },
    { key: 'cbpay', name: 'CB Pay', descKey: 'page.payment_gateway', connected: true },
    { key: 'youtube', name: 'YouTube', descKey: 'page.lesson_video_embed', connected: true },
    { key: 'zoom', name: 'Zoom', descKey: 'page.live_class_connection', connected: false },
    { key: 'ga', name: 'Google Analytics', descKey: 'page.traffic_measurement', connected: false },
];

type ApiKeyRow = { id: number; name: string; provider: string; last4: string; is_active: boolean; last_used_at: string | null; created: string };

type Props = {
    keys?: Paged<ApiKeyRow>;
    providers?: string[];
    integrations?: { webhook_url: string; services: Record<string, boolean> };
    newKey?: string | null;
    newKeyName?: string | null;
};

export default function Index({ keys: keysPage, providers = ['general'], integrations, newKey = null, newKeyName = null }: Props) {
    const { t: tp } = useTranslation();
    const keys = keysPage?.data ?? [];
    const [connected, setConnected] = useState<Record<string, boolean>>(
        Object.fromEntries(SERVICES.map((s) => [s.key, integrations?.services?.[s.key] ?? s.connected])),
    );
    const [webhook, setWebhook] = useState(integrations?.webhook_url ?? 'https://codexamm.com/webhooks/payments');
    const [lastTest, setLastTest] = useState(tp('page.none_yet'));
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editName, setEditName] = useState('');
    const [editProvider, setEditProvider] = useState('general');

    const form = useForm({ name: '', provider: 'general' });

    const saveSettings = (nextServices: Record<string, boolean>, nextWebhook: string, successMsg: string) => {
        setError('');
        router.put(
            '/admin/academy/integrations/settings',
            { webhook_url: nextWebhook, services: nextServices },
            {
                preserveScroll: true,
                onSuccess: () => setNotice(successMsg),
                onError: (errs) => setError((errs.webhook_url as string) ?? tp('page.save_failed')),
            },
        );
    };

    const toggle = (key: string, name: string) => {
        const next = { ...connected, [key]: !connected[key] };
        setConnected(next);
        saveSettings(next, webhook, `"${name}" ${next[key] ? tp('page.connected_notice') : tp('page.disconnected_notice')}`);
    };

    const saveWebhook = (e: FormEvent) => {
        e.preventDefault();
        saveSettings(connected, webhook, tp('page.webhook_url_saved_notice'));
    };

    const testWebhook = () => setLastTest(tp('page.webhook_test_result'));

    const createKey = (e: FormEvent) => {
        e.preventDefault();
        if (!form.data.name.trim()) return;
        setError('');
        form.post('/admin/academy/integrations/api-keys', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setNotice(tp('page.api_key_created_notice'));
            },
            onError: () => setError(tp('page.key_creation_failed')),
        });
    };

    const startEdit = (k: ApiKeyRow) => {
        setEditingId(k.id);
        setEditName(k.name);
        setEditProvider(k.provider);
    };

    const saveEdit = (k: ApiKeyRow) => {
        router.put(
            `/admin/academy/integrations/api-keys/${k.id}`,
            { name: editName, provider: editProvider },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setEditingId(null);
                    setNotice(tp('page.named_updated_notice', { name: editName }));
                },
            },
        );
    };

    const regenerate = (k: ApiKeyRow) => {
        router.post(
            `/admin/academy/integrations/api-keys/${k.id}/regenerate`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setNotice(tp('page.named_new_key_notice', { name: k.name })),
            },
        );
    };

    const toggleActive = (k: ApiKeyRow) => {
        router.post(
            `/admin/academy/integrations/api-keys/${k.id}/${k.is_active ? 'revoke' : 'reactivate'}`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setNotice(`"${k.name}" ${k.is_active ? tp('page.named_disabled_notice') : tp('page.named_reenabled_notice')}`),
            },
        );
    };

    const remove = (k: ApiKeyRow) => {
        router.delete(`/admin/academy/integrations/api-keys/${k.id}`, {
            preserveScroll: true,
            onSuccess: () => setNotice(tp('page.named_deleted_notice', { name: k.name })),
        });
    };

    return (
        <LmsShell title="Integrations & API Keys" nav="admin">
            <Head title="Integrations & API Keys" />
            <PageIntro eyebrow="ADMIN" title="Integrations & API Keys" description={tp('page.admin_integrations_intro')} />

            {notice && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200"
                >
                    {notice}
                </div>
            )}
            {error && (
                <div
                    role="alert"
                    className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200"
                >
                    {error}
                </div>
            )}

            <div className="mt-6 grid items-start gap-5 xl:grid-cols-2">
                <SectionCard title={tp('page.connected_services')}>
                    <div className="space-y-3">
                        {SERVICES.map((s) => (
                            <div key={s.name} className="flex items-center gap-3.5 rounded-xl border border-slate-100 p-3.5 dark:border-[#18264a]">
                                <span className="grid size-10 flex-none place-items-center rounded-xl bg-teal-600/10 text-teal-700 dark:text-teal-300">
                                    <Link2 className="size-5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className={`text-[.92rem] font-extrabold ${inkCls}`}>{s.name}</p>
                                    <p className={`mt-0.5 text-[.78rem] ${mutedCls}`}>{tp(s.descKey)}</p>
                                </div>
                                <button type="button" className={btnGhostCls} onClick={() => toggle(s.key, s.name)}>
                                    {connected[s.key] ? tp('page.connected_status') : tp('page.connect_action')}
                                </button>
                            </div>
                        ))}
                    </div>
                </SectionCard>

                <div className="space-y-5">
                    <LmsCard className="p-5 sm:p-6">
                        <h2 className={`text-[1.05rem] font-extrabold ${inkCls}`}>Webhook</h2>
                        <form onSubmit={saveWebhook} className="mt-4 grid gap-3">
                            <div>
                                <label htmlFor="admin-academy-integrations-1" className={labelCls}>
                                    {tp('page.webhook_url_label')}
                                </label>
                                <Input id="admin-academy-integrations-1" value={webhook} onChange={(e) => setWebhook(e.target.value)} />
                            </div>
                            <div className="flex flex-wrap gap-2.5">
                                <button type="submit" className={btnAccentCls}>
                                    {tp('page.save_webhook')}
                                </button>
                                <button type="button" className={btnGhostCls} onClick={testWebhook}>
                                    <Send className="size-4" /> {tp('page.send_test')}
                                </button>
                            </div>
                            <p className={`text-[.8rem] ${mutedCls}`}>{tp('page.last_test_label', { value: lastTest })}</p>
                        </form>
                    </LmsCard>

                    <LmsCard className="p-5 sm:p-6">
                        <h2 className={`flex items-center gap-2 text-[1.05rem] font-extrabold ${inkCls}`}>
                            <KeyRound className="size-5" /> API Keys
                        </h2>
                        <p className={`mt-1 text-[.8rem] ${mutedCls}`}>{tp('page.api_key_visibility_hint')}</p>
                        {newKey && (
                            <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 dark:border-amber-900 dark:bg-amber-950/30">
                                <p className="text-[.76rem] font-bold text-amber-800 dark:text-amber-200">
                                    {tp('page.new_key_shown_once', { name: newKeyName ? ` — ${newKeyName}` : '' })}
                                </p>
                                <p className="mt-1 break-all font-mono text-sm font-bold text-amber-900 dark:text-amber-100">{newKey}</p>
                            </div>
                        )}
                        <div className="mt-4 space-y-2.5">
                            {keys.length === 0 ? (
                                <p className={`text-sm ${mutedCls}`}>{tp('page.no_api_keys_yet')}</p>
                            ) : (
                                keys.map((k) => (
                                    <div key={k.id} className="rounded-xl border border-slate-100 p-3.5 dark:border-[#18264a]">
                                        {editingId === k.id ? (
                                            <div className="flex flex-wrap items-center gap-2">
                                                <input
                                                    aria-label={tp('page.edit_key_name')}
                                                    className={`${inputCls} min-w-[140px] flex-1`}
                                                    value={editName}
                                                    onChange={(e) => setEditName(e.target.value)}
                                                />
                                                <select
                                                    aria-label={tp('page.edit_provider')}
                                                    className={inputCls}
                                                    value={editProvider}
                                                    onChange={(e) => setEditProvider(e.target.value)}
                                                >
                                                    {providers.map((p) => (
                                                        <option key={p} value={p}>
                                                            {p}
                                                        </option>
                                                    ))}
                                                </select>
                                                <button type="button" className={btnAccentCls} onClick={() => saveEdit(k)}>
                                                    {tp('common.save')}
                                                </button>
                                                <button type="button" className={btnGhostCls} onClick={() => setEditingId(null)}>
                                                    {tp('common.cancel')}
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-3">
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <p className={`text-[.9rem] font-extrabold ${inkCls}`}>{k.name}</p>
                                                        <Pill tone={k.is_active ? 'teal' : 'slate'}>
                                                            {k.is_active ? tp('page.active_status') : tp('page.revoked_status')}
                                                        </Pill>
                                                    </div>
                                                    <p className={`mt-0.5 font-mono text-[.78rem] ${mutedCls}`}>
                                                        {k.provider} · •••• {k.last4} · {k.created}
                                                        {k.last_used_at ? ` · ${tp('page.last_used_label', { date: k.last_used_at.slice(0, 10) })}` : ''}
                                                    </p>
                                                </div>
                                                <div className="flex flex-none items-center gap-1">
                                                    <button
                                                        type="button"
                                                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                                                        onClick={() => regenerate(k)}
                                                        title={tp('page.create_new_key')}
                                                        aria-label={tp('page.create_new_key')}
                                                    >
                                                        <RefreshCw className="size-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                                                        onClick={() => startEdit(k)}
                                                        title={tp('page.edit')}
                                                        aria-label={tp('page.edit')}
                                                    >
                                                        <Pencil className="size-4" />
                                                    </button>
                                                    <button type="button" className={btnGhostCls} onClick={() => toggleActive(k)}>
                                                        {k.is_active ? tp('page.revoke_action') : tp('page.reopen_action')}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                                        onClick={() => remove(k)}
                                                        title={tp('page.delete')}
                                                        aria-label={tp('page.delete')}
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                        <Pager page={keysPage} label="API keys" />
                        <form onSubmit={createKey} className="mt-4 flex flex-wrap gap-2">
                            <input
                                aria-label={tp('page.key_name')}
                                className={`${inputCls} min-w-[160px] flex-1`}
                                placeholder={tp('page.key_name')}
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                                required
                            />
                            <select
                                aria-label="Provider"
                                className={inputCls}
                                value={form.data.provider}
                                onChange={(e) => form.setData('provider', e.target.value)}
                            >
                                {providers.map((p) => (
                                    <option key={p} value={p}>
                                        {p}
                                    </option>
                                ))}
                            </select>
                            <button type="submit" className={btnAccentCls} disabled={form.processing}>
                                <Plus className="size-4" /> {tp('page.create_new_key')}
                            </button>
                        </form>
                        {form.errors.name && (
                            <p role="alert" className="mt-2 text-xs font-semibold text-rose-600">
                                {form.errors.name}
                            </p>
                        )}
                        {form.errors.provider && (
                            <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                                {form.errors.provider}
                            </p>
                        )}
                    </LmsCard>
                </div>
            </div>
        </LmsShell>
    );
}

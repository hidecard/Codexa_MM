import { useState, type FormEvent } from 'react';
import { Head, router } from '@inertiajs/react';
import { Award, BookOpen, Flame, HelpCircle, MessageCircle, Moon, Pencil, Plus, Save, Target, Trash2, Video, X } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { SectionCard } from '@/components/lms/section-card';
import { Input } from '@/components/ui/input';
import {
    LmsCard,
    PageIntro,
    Pill,
    btnAccentCls,
    btnDangerCls,
    btnGhostCls,
    inkCls,
    inputCls,
    labelCls,
    mutedCls,
    selectCls,
} from '@/pages/Admin/Academy/_shared';
import { cn } from '@/lib/utils';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type Badge = { id: number; name: string; description: string; icon: string; rule_type: string; threshold: number; is_active: boolean };
type XpRule = { key: string; label: string; xp: number };
type RuleType = { value: string; label: string; unit: string };

const ICONS: Record<string, typeof Award> = {
    award: Award,
    book: BookOpen,
    cert: Award,
    flame: Flame,
    quiz: HelpCircle,
    pen: Award,
    chat: MessageCircle,
    live: Video,
    moon: Moon,
    target: Target,
};

const ICON_LABELS: Record<string, TranslationKey | string> = {
    award: 'page.icon_award',
    book: 'page.icon_book',
    cert: 'page.certificate',
    flame: 'page.icon_flame',
    quiz: 'Quiz',
    pen: 'page.icon_pen',
    chat: 'page.icon_chat',
    live: 'Live',
    moon: 'page.icon_moon',
    target: 'page.icon_target',
};

type BadgeForm = { name: string; description: string; icon: string; rule_type: string; threshold: number };

const EMPTY_FORM: BadgeForm = { name: '', description: '', icon: 'award', rule_type: 'xp_threshold', threshold: 100 };

export default function Index({
    badges = [],
    xpRules = [],
    ruleTypes = [],
    icons = [],
}: {
    badges?: Badge[];
    xpRules?: XpRule[];
    ruleTypes?: RuleType[];
    icons?: string[];
}) {
    const { t: tp } = useTranslation();
    const [rules, setRules] = useState<XpRule[]>(xpRules);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<BadgeForm>(EMPTY_FORM);
    const [notice, setNotice] = useState('');
    const [noticeError, setNoticeError] = useState(false);

    const ruleLabel = (value: string) => ruleTypes.find((r) => r.value === value)?.label ?? value;
    const ruleUnit = (value: string) => ruleTypes.find((r) => r.value === value)?.unit ?? '';

    const showError = (errors: Record<string, string>) => {
        setNoticeError(true);
        setNotice(Object.values(errors)[0] ?? tp('page.something_went_wrong_retry'));
    };

    const showOk = (message: string) => {
        setNoticeError(false);
        setNotice(message);
    };

    const startEdit = (badge: Badge) => {
        setEditingId(badge.id);
        setForm({ name: badge.name, description: badge.description, icon: badge.icon, rule_type: badge.rule_type, threshold: badge.threshold });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
    };

    const submitBadge = (e: FormEvent) => {
        e.preventDefault();
        const payload = { ...form, threshold: Number(form.threshold) };
        if (editingId !== null) {
            router.put(`/admin/academy/gamification/badges/${editingId}`, payload, {
                preserveScroll: true,
                onSuccess: () => {
                    showOk(tp('page.badge_updated_notice'));
                    cancelEdit();
                },
                onError: showError,
            });
        } else {
            router.post('/admin/academy/gamification/badges', payload, {
                preserveScroll: true,
                onSuccess: () => {
                    showOk(tp('page.badge_added_notice'));
                    setForm(EMPTY_FORM);
                },
                onError: showError,
            });
        }
    };

    const toggle = (badge: Badge) => {
        router.post(
            `/admin/academy/gamification/badges/${badge.id}/toggle`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => showOk(badge.is_active ? tp('page.badge_disabled_notice') : tp('page.badge_enabled_notice')),
                onError: showError,
            },
        );
    };

    const remove = (badge: Badge) => {
        if (!confirm(tp('page.delete_badge_confirm', { name: badge.name }))) return;
        router.delete(`/admin/academy/gamification/badges/${badge.id}`, {
            preserveScroll: true,
            onSuccess: () => showOk(tp('page.badge_deleted_notice')),
            onError: showError,
        });
    };

    const saveRules = () => {
        const payload: Record<string, number> = {};
        rules.forEach((r) => {
            payload[r.key] = r.xp;
        });
        router.put('/admin/academy/gamification', payload, {
            preserveScroll: true,
            onSuccess: () => showOk(tp('page.xp_rules_saved_notice')),
            onError: showError,
        });
    };

    return (
        <LmsShell title={tp('page.manage_badges_xp')} nav="admin">
            <Head title={tp('page.manage_badges_xp')} />
            <PageIntro eyebrow="ADMIN" title={tp('page.manage_badges_xp')} description={tp('page.admin_gamification_intro')} />

            {notice && (
                <div
                    className={cn(
                        'mt-6 rounded-xl border px-4 py-3 text-sm font-medium',
                        noticeError
                            ? 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200'
                            : 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200',
                    )}
                >
                    {notice}
                </div>
            )}

            <div className="mt-6 grid items-start gap-5 xl:grid-cols-2">
                <SectionCard title={tp('page.badge_list')}>
                    <div className="space-y-3">
                        {badges.map((b) => {
                            const Icon = ICONS[b.icon] ?? Award;
                            return (
                                <div
                                    key={b.id}
                                    className={`flex items-center gap-3.5 rounded-xl border border-slate-100 p-3.5 dark:border-[#18264a] ${b.is_active ? '' : 'opacity-55'}`}
                                >
                                    <span className="grid size-11 flex-none place-items-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                        <Icon className="size-5" />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className={`text-[.92rem] font-extrabold ${inkCls}`}>{b.name}</p>
                                            {b.is_active ? <Pill tone="teal">{tp('page.enabled_status')}</Pill> : <Pill tone="slate">{tp('page.closed')}</Pill>}
                                        </div>
                                        <p className={`mt-0.5 text-[.8rem] ${mutedCls}`}>
                                            {b.description} · {ruleLabel(b.rule_type)} {b.threshold.toLocaleString()} {ruleUnit(b.rule_type)}
                                        </p>
                                    </div>
                                    <div className="flex flex-none flex-wrap justify-end gap-1.5">
                                        <button type="button" className={btnGhostCls} onClick={() => toggle(b)}>
                                            {b.is_active ? tp('page.disable_action') : tp('page.open')}
                                        </button>
                                        <button type="button" className={btnGhostCls} onClick={() => startEdit(b)} aria-label={tp('page.edit')}>
                                            <Pencil className="size-4" />
                                        </button>
                                        <button type="button" className={btnDangerCls} onClick={() => remove(b)} aria-label={tp('page.delete')}>
                                            <Trash2 className="size-4" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                        {badges.length === 0 && <p className={`py-4 text-center text-sm ${mutedCls}`}>{tp('page.no_badges_yet')}</p>}
                    </div>
                    <form onSubmit={submitBadge} className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-[#18264a]">
                        <p className={`text-sm font-bold ${inkCls}`}>{editingId !== null ? tp('page.edit_badge') : tp('page.add_new_badge')}</p>
                        <div>
                            <label className={labelCls} htmlFor="badge-name">
                                {tp('page.name')}
                            </label>
                            <input
                                id="badge-name"
                                className={inputCls}
                                placeholder={tp('page.badge_name')}
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className={labelCls} htmlFor="badge-desc">
                                {tp('page.description')}
                            </label>
                            <input
                                id="badge-desc"
                                className={inputCls}
                                placeholder={tp('page.badge_description_placeholder')}
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                            />
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div>
                                <label className={labelCls} htmlFor="badge-icon">
                                    {tp('page.icon_label')}
                                </label>
                                <select id="badge-icon" className={selectCls} value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}>
                                    {icons.map((icon) => (
                                        <option key={icon} value={icon}>
                                            {ICON_LABELS[icon]?.includes('.') ? tp(ICON_LABELS[icon] as TranslationKey) : (ICON_LABELS[icon] ?? icon)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className={labelCls} htmlFor="badge-rule">
                                    {tp('page.rule_label')}
                                </label>
                                <select
                                    id="badge-rule"
                                    className={selectCls}
                                    value={form.rule_type}
                                    onChange={(e) => setForm({ ...form, rule_type: e.target.value })}
                                >
                                    {ruleTypes.map((r) => (
                                        <option key={r.value} value={r.value}>
                                            {r.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className={labelCls} htmlFor="badge-threshold">
                                    {tp('page.threshold_label')}
                                </label>
                                <input
                                    id="badge-threshold"
                                    className={inputCls}
                                    type="number"
                                    min={1}
                                    value={form.threshold}
                                    onChange={(e) => setForm({ ...form, threshold: Number(e.target.value) })}
                                    required
                                />
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button type="submit" className={btnAccentCls}>
                                {editingId !== null ? <Save className="size-4" /> : <Plus className="size-4" />}{' '}
                                {editingId !== null ? tp('common.save') : tp('page.add')}
                            </button>
                            {editingId !== null && (
                                <button type="button" className={btnGhostCls} onClick={cancelEdit}>
                                    <X className="size-4" /> {tp('common.cancel')}
                                </button>
                            )}
                        </div>
                    </form>
                </SectionCard>

                <div className="space-y-5">
                    <SectionCard title={tp('page.xp_rules')}>
                        <div className="space-y-3">
                            {rules.map((r, i) => (
                                <div key={r.key} className="flex items-center gap-3">
                                    <span className={`min-w-0 flex-1 text-sm font-medium ${inkCls}`}>{r.label}</span>
                                    <Input
                                        aria-label={`${r.label} — XP`}
                                        type="number"
                                        min={0}
                                        value={r.xp}
                                        onChange={(e) => setRules(rules.map((x, j) => (j === i ? { ...x, xp: Number(e.target.value) } : x)))}
                                        className="w-24"
                                    />
                                    <span className={`text-sm font-bold ${mutedCls}`}>XP</span>
                                </div>
                            ))}
                        </div>
                        <button type="button" className={`${btnAccentCls} mt-4`} onClick={saveRules}>
                            <Save className="size-4" /> {tp('page.save_rules')}
                        </button>
                        <p className={`mt-3 text-[.8rem] ${mutedCls}`}>{tp('page.xp_rules_hint')}</p>
                    </SectionCard>

                    <LmsCard className="flex items-center gap-3.5 p-5">
                        <span className="grid size-11 flex-none place-items-center rounded-xl bg-violet-600/10 text-violet-700 dark:text-violet-300">
                            <Award className="size-5" />
                        </span>
                        <div>
                            <p className={`font-extrabold ${inkCls}`}>{tp('page.badges_enabled_count', { count: badges.filter((b) => b.is_active).length })}</p>
                            <p className={`mt-0.5 text-sm ${mutedCls}`}>{tp('page.badges_total_hint', { count: badges.length })}</p>
                        </div>
                    </LmsCard>
                </div>
            </div>
        </LmsShell>
    );
}

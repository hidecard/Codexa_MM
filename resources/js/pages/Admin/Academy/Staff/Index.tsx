import { useState, type FormEvent } from 'react';
import { Head, router } from '@inertiajs/react';
import { MailPlus, ShieldCheck } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { SectionCard } from '@/components/lms/section-card';
import { Input } from '@/components/ui/input';
import {
    Avatar,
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
import { cn } from '@/lib/utils';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type StaffRole = 'Super Admin' | 'Admin' | 'Support' | 'Finance' | 'Instructor';
type StaffRow = { id: number; name: string; init: string; col: string; email: string; role: StaffRole; status: 'active' | 'inactive' };

const PERMISSIONS: { actionKey?: TranslationKey; action?: string; roles: Record<string, string> }[] = [
    { actionKey: 'page.manage_courses_label', roles: { 'Super Admin': '✓', Admin: '✓', Support: '—', Finance: '—' } },
    { actionKey: 'page.manage_students_label', roles: { 'Super Admin': '✓', Admin: '✓', Support: 'view-only', Finance: '—' } },
    { actionKey: 'page.review_payments_action', roles: { 'Super Admin': '✓', Admin: '✓', Support: '—', Finance: '✓' } },
    { actionKey: 'page.approve_refunds_action', roles: { 'Super Admin': '✓', Admin: '—', Support: '—', Finance: '✓' } },
    { actionKey: 'page.answer_support_tickets_action', roles: { 'Super Admin': '✓', Admin: '✓', Support: '✓', Finance: '—' } },
    { actionKey: 'page.coupon_announcements_action', roles: { 'Super Admin': '✓', Admin: '✓', Support: '—', Finance: '—' } },
    { actionKey: 'page.manage_staff_roles_action', roles: { 'Super Admin': '✓', Admin: '—', Support: '—', Finance: '—' } },
    { action: 'Platform Settings', roles: { 'Super Admin': '✓', Admin: '—', Support: '—', Finance: '—' } },
];

const ROLES = ['Super Admin', 'Admin', 'Support', 'Finance'] as const;
const ROLE_OPTIONS: StaffRole[] = [...ROLES, 'Instructor'];

function rolePill(role: string) {
    if (role === 'Super Admin') return <Pill tone="violet">Super Admin</Pill>;
    if (role === 'Admin') return <Pill tone="blue">Admin</Pill>;
    if (role === 'Finance') return <Pill tone="teal">Finance</Pill>;
    if (role === 'Instructor') return <Pill tone="green">Instructor</Pill>;
    return <Pill tone="amber">Support</Pill>;
}

export default function Index({ staff }: { staff?: Paged<StaffRow> }) {
    const { t: tp } = useTranslation();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<(typeof ROLES)[number]>('Support');
    const [notice, setNotice] = useState('');
    const [noticeError, setNoticeError] = useState(false);

    const showError = (errors: Record<string, string>) => {
        setNoticeError(true);
        setNotice(Object.values(errors)[0] ?? tp('page.something_went_wrong_retry'));
    };

    const invite = (e: FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !email.trim()) return;
        router.post(
            '/admin/academy/staff/invite',
            { name: name.trim(), email: email.trim(), role },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setNoticeError(false);
                    setNotice(tp('page.account_created_no_invite_notice', { name: name.trim() }));
                    setName('');
                    setEmail('');
                },
                onError: showError,
            },
        );
    };

    const changeRole = (id: number, newRole: StaffRole) => {
        router.put(
            `/admin/academy/staff/${id}/role`,
            { role: newRole },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setNoticeError(false);
                    setNotice(tp('page.role_changed_notice'));
                },
                onError: showError,
            },
        );
    };

    const toggleStatus = (s: StaffRow) => {
        const next = s.status === 'active' ? 'inactive' : 'active';
        if (next === 'inactive' && !confirm(tp('page.close_account_confirm', { name: s.name }))) return;
        router.put(
            `/admin/academy/staff/${s.id}/status`,
            { status: next },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setNoticeError(false);
                    setNotice(next === 'active' ? tp('page.account_reopened_notice') : tp('page.account_closed_notice'));
                },
                onError: showError,
            },
        );
    };

    return (
        <LmsShell title="Staff & Roles" nav="admin">
            <Head title="Staff & Roles" />
            <PageIntro eyebrow="ADMIN" title="Staff & Roles" description={tp('page.admin_staff_intro')} />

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

            <LmsCard className="mt-6 p-5 sm:p-6">
                <h2 className={`flex items-center gap-2 text-[1.05rem] font-extrabold ${inkCls}`}>
                    <MailPlus className="size-5" /> {tp('page.invite_new_member')}
                </h2>
                <form onSubmit={invite} className="mt-4 grid gap-3 sm:grid-cols-4">
                    <Input label={tp('page.name')} value={name} onChange={(e) => setName(e.target.value)} required />
                    <Input label={tp('page.email_label')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    <div>
                        <label htmlFor="admin-academy-staff-1" className={labelCls}>
                            {tp('page.role_label')}
                        </label>
                        <select
                            id="admin-academy-staff-1"
                            className={inputCls}
                            value={role}
                            onChange={(e) => setRole(e.target.value as (typeof ROLES)[number])}
                        >
                            {ROLES.map((r) => (
                                <option key={r}>{r}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-end">
                        <button type="submit" className={btnAccentCls}>
                            {tp('page.send_invitation')}
                        </button>
                    </div>
                </form>
                <p className={`mt-3 text-[.8rem] ${mutedCls}`}>{tp('page.invitation_email_hint')}</p>
            </LmsCard>

            <SectionCard title={tp('page.members_label')}>
                <div className="space-y-3">
                    {(staff?.data ?? []).map((s) => (
                        <div key={s.id} className="flex flex-wrap items-center gap-3.5 rounded-xl border border-slate-100 p-4 dark:border-[#18264a]">
                            <Avatar init={s.init} color={s.col} />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className={`text-[.92rem] font-extrabold ${inkCls}`}>{s.name}</p>
                                    {rolePill(s.role)}
                                    {s.status === 'active' ? (
                                        <Pill tone="teal">{tp('page.enabled_status')}</Pill>
                                    ) : (
                                        <Pill tone="slate">{tp('page.closed')}</Pill>
                                    )}
                                </div>
                                <p className={`mt-0.5 text-[.8rem] ${mutedCls}`}>{s.email}</p>
                            </div>
                            <select
                                aria-label={tp('page.member_role_label', { name: s.name })}
                                className={`${inputCls} w-40`}
                                value={s.role}
                                onChange={(e) => changeRole(s.id, e.target.value as StaffRole)}
                            >
                                {ROLE_OPTIONS.map((r) => (
                                    <option key={r}>{r}</option>
                                ))}
                            </select>
                            <button type="button" className={btnGhostCls} onClick={() => toggleStatus(s)}>
                                {s.status === 'active' ? tp('page.disable_action') : tp('page.open')}
                            </button>
                        </div>
                    ))}
                    {(staff?.data.length ?? 0) === 0 && <p className={`py-4 text-center text-sm ${mutedCls}`}>{tp('page.no_members_yet')}</p>}
                </div>
            </SectionCard>

            <SectionCard title={tp('page.permission_matrix')}>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <caption className="sr-only">{tp('page.permission_matrix')}</caption>
                        <thead>
                            <tr className={`border-b border-slate-200 text-left dark:border-[#1e2c52] ${mutedCls}`}>
                                <th scope="col" className="py-2 pr-3 font-semibold">
                                    {tp('page.action_label')}
                                </th>
                                {ROLES.map((r) => (
                                    <th scope="col" key={r} className="px-3 py-2 text-center font-semibold">
                                        {r}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-[#18264a]">
                            {PERMISSIONS.map((p) => (
                                <tr key={p.actionKey ?? p.action}>
                                    <th scope="row" className={`py-2.5 pr-3 text-left font-medium ${inkCls}`}>
                                        {p.actionKey ? tp(p.actionKey) : p.action}
                                    </th>
                                    {ROLES.map((r) => (
                                        <td
                                            key={r}
                                            className={`px-3 py-2.5 text-center ${p.roles[r] === '✓' ? 'font-bold text-teal-700 dark:text-teal-300' : mutedCls}`}
                                        >
                                            {p.roles[r] === 'view-only' ? tp('page.view_only') : p.roles[r]}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className={`mt-4 flex items-start gap-2 text-[.8rem] ${mutedCls}`}>
                    <ShieldCheck className="mt-0.5 size-4 flex-none" />
                    {tp('page.permission_matrix_hint')}
                </p>
            </SectionCard>
            {staff && <Pager page={staff} />}
        </LmsShell>
    );
}

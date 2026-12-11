import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { useTranslation, type TranslationKey } from '@/lib/i18n';
import { LmsCard, PageIntro, Pill, btnAccentCls, btnGhostCls, inkCls, mutedCls } from '@/pages/Admin/Academy/_shared';

type PermissionRow = {
    id: number;
    name: string;
};

type RoleRow = {
    id: number;
    name: string;
    permissions: string[];
};

type Props = {
    groups: Record<string, PermissionRow[]>;
    roles: RoleRow[];
};

const ROLE_LABEL: Record<string, string | TranslationKey> = {
    admin: 'Admin',
    'super-admin': 'Super Admin',
    instructor: 'page.instructor',
    student: 'page.student',
    client: 'Client',
    support: 'Support',
    finance: 'Finance',
};

const GROUP_LABEL: Record<string, string | TranslationKey> = {
    admin: 'Admin',
    users: 'page.users_label',
    roles: 'page.roles_label',
    courses: 'page.courses',
    enrollments: 'Enrollments',
    assignments: 'Assignments',
    grades: 'page.grades_label',
    projects: 'Projects',
    quotations: 'Quotations',
    invoices: 'Invoices',
    content: 'Content',
    reports: 'Reports',
    settings: 'Settings',
    tickets: 'Support Tickets',
    other: 'portal.section_other',
};

export default function Index({ groups, roles }: Props) {
    const { t: tp } = useTranslation();
    const [selectedId, setSelectedId] = useState<number>(roles[0]?.id ?? 0);
    const selected = roles.find((role) => role.id === selectedId) ?? roles[0];
    const { data, setData, post, processing, errors } = useForm<{ permissions: string[] }>({
        permissions: selected?.permissions ?? [],
    });

    const selectRole = (role: RoleRow) => {
        setSelectedId(role.id);
        setData('permissions', [...role.permissions]);
    };

    const toggle = (name: string) => {
        setData('permissions', data.permissions.includes(name) ? data.permissions.filter((p) => p !== name) : [...data.permissions, name]);
    };

    const save = () => {
        if (!selected) return;
        post(`/admin/roles/${selected.id}/permissions`);
    };

    const dirty =
        selected !== undefined && (data.permissions.length !== selected.permissions.length || data.permissions.some((p) => !selected.permissions.includes(p)));

    return (
        <LmsShell title={tp('page.permissions_label')} nav="admin">
            <Head title={tp('page.permissions_label')} />
            <PageIntro
                eyebrow="ADMIN"
                title={tp('page.permissions_label')}
                description={tp('page.admin_permissions_intro')}
                actions={
                    <Link href="/admin/roles" className={btnGhostCls}>
                        <ShieldCheck className="size-4" /> {tp('page.roles_label')}
                    </Link>
                }
            />

            <div className="mt-6 flex flex-wrap gap-2">
                {roles.map((role) => (
                    <button
                        aria-pressed={role.id === selected?.id}
                        key={role.id}
                        type="button"
                        onClick={() => selectRole(role)}
                        className={`rounded-full px-4 py-2 text-sm font-bold ${
                            role.id === selected?.id ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-[#12234a] dark:text-slate-300'
                        } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500`}
                    >
                        {ROLE_LABEL[role.name]?.startsWith('page.') ? tp(ROLE_LABEL[role.name] as TranslationKey) : (ROLE_LABEL[role.name] ?? role.name)}
                    </button>
                ))}
            </div>

            {selected === undefined ? (
                <p className={`mt-6 text-sm ${mutedCls}`}>{tp('page.no_roles_yet')}</p>
            ) : (
                <>
                    <div className="mt-6 grid gap-4 lg:grid-cols-2">
                        {Object.entries(groups).map(([group, permissions]) => (
                            <LmsCard key={group} className="p-5 sm:p-6">
                                <div className="flex items-center gap-3">
                                    <span className="grid size-10 place-items-center rounded-xl bg-teal-600/10 text-teal-700 dark:bg-teal-400/10 dark:text-teal-300">
                                        <KeyRound className="size-5" />
                                    </span>
                                    <div>
                                        <h2 className={`text-[1.02rem] font-extrabold ${inkCls}`}>
                                            {GROUP_LABEL[group]?.includes('.') ? tp(GROUP_LABEL[group] as TranslationKey) : (GROUP_LABEL[group] ?? group)}
                                        </h2>
                                        <p className={`text-[.8rem] ${mutedCls}`}>{tp('page.items_count_label', { count: permissions.length })}</p>
                                    </div>
                                </div>
                                <div className="mt-4 space-y-2">
                                    {permissions.map((permission) => (
                                        <label key={permission.id} className="flex cursor-pointer items-center gap-2.5 text-sm">
                                            <input
                                                type="checkbox"
                                                checked={data.permissions.includes(permission.name)}
                                                onChange={() => toggle(permission.name)}
                                                className="size-4 accent-teal-600"
                                            />
                                            <span className={`font-mono text-[.82rem] ${inkCls}`}>{permission.name}</span>
                                        </label>
                                    ))}
                                </div>
                            </LmsCard>
                        ))}
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                        <button type="button" onClick={save} disabled={processing || !dirty} className={btnAccentCls}>
                            {processing ? tp('page.saving_label') : tp('page.save_will')}
                        </button>
                        {dirty && <Pill tone="amber">{tp('page.unsaved_changes')}</Pill>}
                        {errors.permissions && (
                            <p role="alert" className="text-sm font-bold text-red-600">
                                {errors.permissions}
                            </p>
                        )}
                    </div>
                </>
            )}
        </LmsShell>
    );
}

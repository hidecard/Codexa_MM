import { Head, Link } from '@inertiajs/react';
import { ShieldCheck, Users } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { formatNumber } from '@/lib/format';
import { useTranslation, type TranslationKey } from '@/lib/i18n';
import { LmsCard, PageIntro, Pill, btnGhostCls, inkCls, mutedCls } from '@/pages/Admin/Academy/_shared';

type RoleRow = {
    id: number;
    name: string;
    users_count: number;
    permissions: string[];
};

type Props = { roles: RoleRow[] };

const ROLE_LABEL: Record<string, string | TranslationKey> = {
    admin: 'Admin',
    'super-admin': 'Super Admin',
    instructor: 'page.instructor',
    student: 'page.student',
    client: 'Client',
    support: 'Support',
    finance: 'Finance',
};

const ROLE_DESC: Record<string, TranslationKey> = {
    admin: 'page.role_desc_admin',
    'super-admin': 'page.role_desc_super_admin',
    instructor: 'page.role_desc_instructor',
    student: 'page.role_desc_student',
    client: 'page.role_desc_client',
    support: 'page.role_desc_support',
    finance: 'page.role_desc_finance',
};

export default function Index({ roles }: Props) {
    const { t: tp } = useTranslation();
    return (
        <LmsShell title={tp('page.roles_label')} nav="admin">
            <Head title={tp('page.roles_label')} />
            <PageIntro
                eyebrow="ADMIN"
                title={tp('page.roles_label')}
                description={tp('page.admin_roles_intro')}
                actions={
                    <Link href="/admin/users" className={btnGhostCls}>
                        <Users className="size-4" /> {tp('page.users_label')}
                    </Link>
                }
            />

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
                {roles.map((role) => (
                    <LmsCard key={role.id} className="p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <span className="grid size-11 place-items-center rounded-xl bg-teal-600/10 text-teal-700 dark:bg-teal-400/10 dark:text-teal-300">
                                    <ShieldCheck className="size-5" />
                                </span>
                                <div>
                                    <h2 className={`text-[1.05rem] font-extrabold ${inkCls}`}>
                                        {ROLE_LABEL[role.name]?.startsWith('page.')
                                            ? tp(ROLE_LABEL[role.name] as TranslationKey)
                                            : (ROLE_LABEL[role.name] ?? role.name)}
                                    </h2>
                                    <p className={`text-[.8rem] ${mutedCls}`}>{ROLE_DESC[role.name] ? tp(ROLE_DESC[role.name]) : role.name}</p>
                                </div>
                            </div>
                            <Pill tone="teal">{tp('page.people_count_label', { count: formatNumber(role.users_count) })}</Pill>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-1.5">
                            {role.permissions.length === 0 ? (
                                <p className={`text-[.82rem] ${mutedCls}`}>{tp('page.no_permissions_set')}</p>
                            ) : (
                                role.permissions.map((permission) => (
                                    <span
                                        key={permission}
                                        className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-bold text-slate-600 dark:bg-[#12234a] dark:text-slate-300"
                                    >
                                        {permission}
                                    </span>
                                ))
                            )}
                        </div>
                        <Link
                            href={`/admin/users?role=${role.name}`}
                            className={`mt-4 inline-block text-sm font-bold text-teal-600 dark:text-teal-300 hover:text-teal-700 dark:hover:text-teal-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500`}
                        >
                            {tp('page.view_users_with_role')}
                        </Link>
                    </LmsCard>
                ))}
            </div>
            {roles.length === 0 && (
                <p className={`mt-6 rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm ${mutedCls}`}>{tp('page.no_roles_yet')}</p>
            )}
        </LmsShell>
    );
}

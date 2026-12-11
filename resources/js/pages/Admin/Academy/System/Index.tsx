import { Head } from '@inertiajs/react';
import { BookOpen, CheckCircle2, Database, HardDrive, Mail, Server, Users, Wrench, XCircle } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { SectionCard } from '@/components/lms/section-card';
import { StatCard } from '@/components/lms/stat-card';
import { LmsCard, PageIntro, Pill, inkCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { useTranslation } from '@/lib/i18n';

type SystemInfo = {
    php_version: string;
    laravel_version: string;
    app_env: string;
    app_debug: boolean;
    maintenance: boolean;
    database: { driver: string; ok: boolean; file: string; size_human: string };
    storage: { free_human: string; total_human: string; used_percent: number | null; writable: boolean };
    queue: string;
    cache: string;
    mail: string;
    counts: { users: number; courses: number; enrollments: number };
};

type Props = { system?: SystemInfo };

export default function Index({ system }: Props) {
    const { t: tp } = useTranslation();
    if (!system) {
        return (
            <LmsShell title={tp('portal.system_status')} nav="admin">
                <Head title={tp('portal.system_status')} />
                <PageIntro eyebrow="ADMIN" title={tp('portal.system_status')} description={tp('page.admin_system_intro')} />
                <p className={`mt-6 text-sm ${mutedCls}`}>{tp('page.system_info_unavailable')}</p>
            </LmsShell>
        );
    }

    const services = [
        { name: 'Web Server', desc: `Laravel ${system.laravel_version} · PHP ${system.php_version} · ${system.app_env}`, ok: true, icon: Server },
        {
            name: 'Database',
            desc: `${system.database.driver} · ${system.database.file} · ${system.database.size_human}`,
            ok: system.database.ok,
            icon: Database,
        },
        { name: 'Queue Worker', desc: `Connection — ${system.queue}`, ok: true, icon: Server },
        {
            name: 'Storage',
            desc: `${tp('page.storage_free_total', { free: system.storage.free_human, total: system.storage.total_human })}${system.storage.used_percent !== null ? ` · ${tp('page.storage_used_percent', { percent: system.storage.used_percent })}` : ''}`,
            ok: system.storage.writable,
            icon: HardDrive,
        },
        { name: 'Cache', desc: `Driver — ${system.cache}`, ok: true, icon: Server },
        {
            name: 'Mail',
            desc: `Mailer — ${system.mail}${['log', 'array', 'fail'].includes(system.mail) ? ` · ${tp('page.not_actually_sending')}` : ''}`,
            ok: !['log', 'array', 'fail'].includes(system.mail),
            icon: Mail,
        },
    ];

    return (
        <LmsShell title={tp('portal.system_status')} nav="admin">
            <Head title={tp('portal.system_status')} />
            <PageIntro eyebrow="ADMIN" title={tp('portal.system_status')} description={tp('page.admin_system_intro_real')} />

            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-3">
                <StatCard label={tp('page.total_users')} value={tp('page.people_count_label', { count: system.counts.users })} icon={Users} tone="teal" />
                <StatCard
                    label={tp('page.total_courses_label')}
                    value={tp('page.items_count_label', { count: system.counts.courses })}
                    icon={BookOpen}
                    tone="blue"
                />
                <StatCard
                    label={tp('page.total_enrollments_label')}
                    value={tp('page.items_count_label', { count: system.counts.enrollments })}
                    icon={Users}
                    tone="purple"
                />
            </div>

            <div className="mt-6 grid items-start gap-5 xl:grid-cols-2">
                <SectionCard title={tp('page.service_status')}>
                    <div className="space-y-3">
                        {services.map((s) => (
                            <div key={s.name} className="flex items-center gap-3.5 rounded-xl border border-slate-100 p-3.5 dark:border-[#18264a]">
                                <span className="grid size-10 flex-none place-items-center rounded-xl bg-teal-600/10 text-teal-700 dark:text-teal-300">
                                    <s.icon className="size-5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className={`text-[.92rem] font-extrabold ${inkCls}`}>{s.name}</p>
                                    <p className={`mt-0.5 text-[.78rem] ${mutedCls}`}>{s.desc}</p>
                                </div>
                                <div className="flex flex-none flex-col items-end gap-1">
                                    {s.ok ? (
                                        <Pill tone="teal">
                                            <CheckCircle2 className="mr-1 size-3" /> {tp('page.normal_status')}
                                        </Pill>
                                    ) : (
                                        <Pill tone="rose">
                                            <XCircle className="mr-1 size-3" /> {tp('page.check')}
                                        </Pill>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </SectionCard>

                <div className="space-y-5">
                    <LmsCard className="p-5 sm:p-6">
                        <h2 className={`flex items-center gap-2 text-[1.05rem] font-extrabold ${inkCls}`}>
                            <Wrench className="size-5" /> {tp('page.maintenance_mode_label')}
                        </h2>
                        <p className={`mt-2 text-sm leading-relaxed ${mutedCls}`}>{tp('page.maintenance_mode_hint')}</p>
                        <p className={`mt-2 text-sm font-bold ${inkCls}`}>
                            {tp('page.currently_label', { value: system.maintenance ? tp('page.maintenance_on') : tp('page.maintenance_off') })}
                        </p>
                        <p className={`mt-2 text-[.8rem] ${mutedCls}`}>{tp('page.maintenance_toggle_hint')}</p>
                    </LmsCard>

                    <SectionCard title={tp('page.recent_backups')}>
                        <p className={`text-sm ${mutedCls}`}>{tp('page.no_backup_files_yet')}</p>
                    </SectionCard>
                </div>
            </div>
        </LmsShell>
    );
}

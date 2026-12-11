import { Head } from '@inertiajs/react';
import { Download } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { formatDate } from '@/lib/format';
import { useTranslation, type TranslationKey } from '@/lib/i18n';
import {
    Avatar,
    Chip,
    EmptyBox,
    LmsCard,
    PageIntro,
    Pager,
    Pill,
    applyFilters,
    btnGhostCls,
    faintCls,
    inkCls,
    mutedCls,
    type Paged,
} from '@/pages/Admin/Academy/_shared';

type AuditEntry = {
    who: string;
    init: string;
    col: string;
    action: string;
    target: string;
    type: 'course' | 'payment' | 'user' | 'system';
    time: string;
};

type Props = {
    logs: Paged<AuditEntry>;
    filterType?: string;
};

const AUDIT_TYPES: { key: 'all' | AuditEntry['type']; labelKey: TranslationKey }[] = [
    { key: 'all', labelKey: 'page.all' },
    { key: 'course', labelKey: 'page.course' },
    { key: 'payment', labelKey: 'page.payment' },
    { key: 'user', labelKey: 'page.user_label' },
    { key: 'system', labelKey: 'page.system_label' },
];

const TYPE_TONE: Record<AuditEntry['type'], 'blue' | 'teal' | 'violet' | 'slate'> = {
    course: 'blue',
    payment: 'teal',
    user: 'violet',
    system: 'slate',
};

function formatLogTime(iso: string): string {
    const d = new Date(iso.replace(' ', 'T'));
    if (Number.isNaN(d.getTime())) return iso;
    return `${formatDate(iso)} · ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
}

export default function ActivityLogsIndex({ logs, filterType }: Props) {
    const { t: tp } = useTranslation();
    const tab = (filterType ?? 'all') as 'all' | AuditEntry['type'];
    const setTab = (t: typeof tab) => applyFilters('/admin/activity-logs', { type: t });
    const list = logs.data; // type filters server-side

    const download = () => {
        const lines = ['Codexa MM — Audit Log Export', ''];
        list.forEach((a) => {
            lines.push(`${a.time} · ${a.who} · ${a.action} · ${a.target} · ${a.type}`);
        });
        const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'codexa-mm-audit-log.txt';
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <LmsShell title={tp('portal.activity_log')} nav="admin">
            <Head title={tp('portal.activity_log')} />
            <PageIntro
                eyebrow="ADMIN"
                title={tp('portal.activity_log')}
                description={tp('page.admin_activity_intro')}
                actions={
                    <button type="button" className={btnGhostCls} onClick={download}>
                        <Download className="size-4" />
                        {tp('page.download_log')}
                    </button>
                }
            />

            <div className="mt-5 flex flex-wrap gap-2">
                {AUDIT_TYPES.map((t) => (
                    <Chip key={t.key} active={tab === t.key} onClick={() => setTab(t.key)}>
                        {tp(t.labelKey)}
                    </Chip>
                ))}
            </div>

            {list.length === 0 ? (
                <div className="mt-5">
                    <EmptyBox title={tp('page.no_logs_in_category')} />
                </div>
            ) : (
                <LmsCard className="mt-5 divide-y divide-slate-200 dark:divide-[#1e2c52]">
                    {list.map((a, i) => (
                        <div key={i} className="flex items-start gap-3 p-4">
                            <Avatar init={a.init} color={a.col} />
                            <div className="min-w-0 flex-1">
                                <p className={`text-[.9rem] leading-snug ${inkCls}`}>
                                    <b>{a.who}</b> — {a.action}
                                </p>
                                <p className={`mt-0.5 text-[.78rem] ${mutedCls}`}>{a.target}</p>
                            </div>
                            <div className="flex flex-none flex-col items-end gap-1.5">
                                <Pill tone={TYPE_TONE[a.type]}>
                                    {(() => {
                                        const found = AUDIT_TYPES.find((t) => t.key === a.type);
                                        return found ? tp(found.labelKey) : a.type;
                                    })()}
                                </Pill>
                                <span className={`text-[.74rem] font-semibold ${faintCls}`}>{formatLogTime(a.time)}</span>
                            </div>
                        </div>
                    ))}
                </LmsCard>
            )}
            <Pager page={logs} />
        </LmsShell>
    );
}

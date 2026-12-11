import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AppShell } from '@/components/shared/app-shell';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

/** label kept verbatim as fallback; rendering resolves labelKey via t(). */
export const clientNav: { labelKey: TranslationKey; label: string; href: string }[] = [
    { labelKey: 'portal.client_dashboard', label: 'Dashboard', href: '/client/dashboard' },
    { labelKey: 'portal.client_projects', label: 'Projects', href: '/client/projects' },
    { labelKey: 'portal.client_milestones', label: 'Milestones', href: '/client/milestones' },
    { labelKey: 'portal.client_tasks', label: 'Tasks', href: '/client/tasks' },
    { labelKey: 'portal.client_quotations', label: 'Quotations', href: '/client/quotations' },
    { labelKey: 'portal.client_invoices', label: 'Invoices', href: '/client/invoices' },
    { labelKey: 'portal.client_documents', label: 'Documents', href: '/client/documents' },
    { labelKey: 'portal.client_support', label: 'Support', href: '/client/support' },
    { labelKey: 'portal.client_feedback', label: 'Feedback', href: '/client/feedback' },
];

export function ClientPage({ title, description, children }: { title: string; description: string; children: ReactNode }) {
    const { t } = useTranslation();
    return (
        <AppShell navItems={clientNav.map((item) => ({ label: t(item.labelKey), href: item.href }))}>
            <PageHeader eyebrow="Codexa Solutions" title={title} description={description} />
            {children}
        </AppShell>
    );
}

export function ClientEmpty({ title, description }: { title: string; description: string }) {
    return <EmptyState title={title} description={description} />;
}

const STATUS_KEYS: Record<string, TranslationKey> = {
    completed: 'common.status_completed',
    approved: 'common.status_approved',
    paid: 'common.status_paid',
    resolved: 'common.status_resolved',
    cancelled: 'common.status_cancelled',
    overdue: 'common.status_overdue',
    closed: 'common.status_closed',
    in_progress: 'common.status_in_progress',
    review: 'common.status_review',
    testing: 'common.status_testing',
    client_review: 'common.status_client_review',
};

export function StatusBadge({ value }: { value: string }) {
    const { t } = useTranslation();
    const variant = ['completed', 'approved', 'paid', 'resolved'].includes(value)
        ? 'success'
        : ['cancelled', 'overdue', 'closed'].includes(value)
          ? 'danger'
          : ['in_progress', 'review', 'testing', 'client_review'].includes(value)
            ? 'warning'
            : 'secondary';

    const labelKey = STATUS_KEYS[value];
    return <Badge variant={variant}>{labelKey ? t(labelKey) : value.split('_').join(' ')}</Badge>;
}

export function PortalCard({ children, className = '' }: { children: ReactNode; className?: string }) {
    return <Card className={`transition hover:border-blue-200 hover:shadow-sm ${className}`}>{children}</Card>;
}

export function Meta({ children }: { children: ReactNode }) {
    return <p className="mt-1 text-sm text-slate-500">{children}</p>;
}

export function ActionLink({ href, children }: { href: string; children: ReactNode }) {
    return (
        <Link
            href={href}
            className="rounded text-sm font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
            {children}
        </Link>
    );
}

export { CardContent };

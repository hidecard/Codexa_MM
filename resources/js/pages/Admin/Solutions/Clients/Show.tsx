import { Link } from '@inertiajs/react';
import {
    BackLink,
    DeleteButton,
    DetailList,
    PageShell,
    RowLink,
    SectionCard,
    StatusPill,
    btnGhostCls,
    formatDate,
    money,
    mutedCls,
    tdCls,
    type UserRef,
} from '../_shared';

type Client = {
    id: number;
    company_name: string;
    company_email: string | null;
    company_phone: string | null;
    company_address: string | null;
    tax_id: string | null;
    status: string;
    created_at: string | null;
    user?: UserRef | null;
    projects?: { id: number; title: string; status: string; budget: string | number | null; due_date: string | null }[];
    quotations?: { id: number; quotation_number: string; status: string; total: string | number }[];
    invoices?: { id: number; invoice_number: string; status: string; total: string | number; due_date: string | null }[];
};

export default function Show({ client }: { client: Client }) {
    return (
        <PageShell
            title={client.company_name}
            description={client.user ? `${client.user.name} · ${client.user.email}` : undefined}
            actions={
                <>
                    <BackLink href="/admin/solutions/clients" label="Clients" />
                    <Link href={`/admin/solutions/clients/${client.id}/edit`} className={btnGhostCls}>
                        Edit
                    </Link>
                    <DeleteButton href={`/admin/solutions/clients/${client.id}`} confirmText={`Delete client "${client.company_name}"?`} />
                </>
            }
        >
            <SectionCard title="Company details">
                <DetailList
                    items={[
                        ['Status', <StatusPill key="s" status={client.status} />],
                        ['Contact user', client.user ? `${client.user.name} (${client.user.email})` : '—'],
                        ['Company email', client.company_email ?? '—'],
                        ['Company phone', client.company_phone ?? '—'],
                        ['Tax ID', client.tax_id ?? '—'],
                        ['Client since', formatDate(client.created_at)],
                        ['Address', client.company_address ?? '—'],
                    ]}
                />
            </SectionCard>

            <SectionCard
                title="Recent projects"
                actions={
                    <Link href="/admin/solutions/projects/create" className={btnGhostCls}>
                        New project
                    </Link>
                }
            >
                {(client.projects ?? []).length === 0 ? (
                    <p className={`text-sm ${mutedCls}`}>No projects yet.</p>
                ) : (
                    <table className="w-full border-collapse">
                        <caption className="sr-only">Recent invoices</caption>
                        <caption className="sr-only">Recent quotations</caption>
                        <caption className="sr-only">Recent projects</caption>
                        <tbody className="divide-y divide-slate-100 dark:divide-[#1e2c52]/60">
                            {(client.projects ?? []).map((p) => (
                                <tr key={p.id}>
                                    <td className={tdCls}>
                                        <RowLink href={`/admin/solutions/projects/${p.id}`}>{p.title}</RowLink>
                                    </td>
                                    <td className={tdCls}>
                                        <StatusPill status={p.status} />
                                    </td>
                                    <td className={`${tdCls} ${mutedCls}`}>Due {formatDate(p.due_date)}</td>
                                    <td className={`${tdCls} text-right font-bold`}>{money(p.budget)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </SectionCard>

            <div className="grid gap-6 lg:grid-cols-2">
                <SectionCard title="Recent quotations" className="mt-0 lg:mt-6">
                    {(client.quotations ?? []).length === 0 ? (
                        <p className={`text-sm ${mutedCls}`}>No quotations yet.</p>
                    ) : (
                        <table className="w-full border-collapse">
                            <tbody className="divide-y divide-slate-100 dark:divide-[#1e2c52]/60">
                                {(client.quotations ?? []).map((q) => (
                                    <tr key={q.id}>
                                        <td className={tdCls}>
                                            <RowLink href={`/admin/finance/quotations/${q.id}`}>{q.quotation_number}</RowLink>
                                        </td>
                                        <td className={tdCls}>
                                            <StatusPill status={q.status} />
                                        </td>
                                        <td className={`${tdCls} text-right font-bold`}>{money(q.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </SectionCard>

                <SectionCard title="Recent invoices" className="mt-0 lg:mt-6">
                    {(client.invoices ?? []).length === 0 ? (
                        <p className={`text-sm ${mutedCls}`}>No invoices yet.</p>
                    ) : (
                        <table className="w-full border-collapse">
                            <tbody className="divide-y divide-slate-100 dark:divide-[#1e2c52]/60">
                                {(client.invoices ?? []).map((inv) => (
                                    <tr key={inv.id}>
                                        <td className={tdCls}>
                                            <RowLink href={`/admin/finance/invoices/${inv.id}`}>{inv.invoice_number}</RowLink>
                                            <span className={`block text-xs ${mutedCls}`}>Due {formatDate(inv.due_date)}</span>
                                        </td>
                                        <td className={tdCls}>
                                            <StatusPill status={inv.status} />
                                        </td>
                                        <td className={`${tdCls} text-right font-bold`}>{money(inv.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </SectionCard>
            </div>
        </PageShell>
    );
}

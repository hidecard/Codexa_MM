import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { CreateLink, EmptyBox, FilterBar, PageShell, Pagination, RowLink, Select, StatusPill, TableCard, mutedCls, tdCls, type Paginated } from '../_shared';

type Service = {
    id: number;
    title: string;
    slug: string;
    short_description: string | null;
    status: string;
    category?: { id: number; name: string } | null;
};

type Props = {
    services: Paginated<Service>;
    categories: { id: number; name: string }[];
    filters: { status?: string | null; category_id?: string | number | null };
};

export default function Index({ services, categories, filters }: Props) {
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [categoryId, setCategoryId] = useState(String(filters.category_id ?? 'all'));

    const apply = () => router.get('/admin/solutions/services', { status, category_id: categoryId }, { preserveState: true, replace: true });

    return (
        <PageShell
            title="Services"
            description={`${services.total} services offered`}
            actions={
                <>
                    <Link
                        href="/admin/solutions/services/categories"
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-[#1e2c52] dark:bg-[#0d1730] dark:text-[#e9eefb] dark:hover:bg-[#12234a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                        Categories
                    </Link>
                    <CreateLink href="/admin/solutions/services/create" label="New service" />
                </>
            }
        >
            <FilterBar onSubmit={apply}>
                <Select
                    aria-label="Filter by status"
                    value={status}
                    onChange={setStatus}
                    className="w-44"
                    options={[
                        { value: 'all', label: 'All statuses' },
                        { value: 'active', label: 'Active' },
                        { value: 'inactive', label: 'Inactive' },
                    ]}
                />
                <Select
                    aria-label="Filter by category"
                    value={categoryId}
                    onChange={setCategoryId}
                    className="w-52"
                    options={[{ value: 'all', label: 'All categories' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
                />
            </FilterBar>

            {services.data.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title="No services found" description="No service matches the current filters, or none has been created yet." />
                </div>
            ) : (
                <TableCard caption="Services" headers={['Service', 'Category', 'Slug', 'Status', '']}>
                    {services.data.map((service) => (
                        <tr key={service.id}>
                            <td className={tdCls}>
                                <RowLink href={`/admin/solutions/services/${service.id}/edit`}>{service.title}</RowLink>
                                {service.short_description && (
                                    <span className={`block max-w-md truncate text-xs ${mutedCls}`}>{service.short_description}</span>
                                )}
                            </td>
                            <td className={`${tdCls} ${mutedCls}`}>{service.category?.name ?? '—'}</td>
                            <td className={`${tdCls} ${mutedCls}`}>{service.slug}</td>
                            <td className={tdCls}>
                                <StatusPill status={service.status} />
                            </td>
                            <td className={`${tdCls} text-right`}>
                                <Link
                                    href={`/admin/solutions/services/${service.id}/edit`}
                                    className="text-sm font-bold text-teal-700 hover:underline dark:text-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                >
                                    Edit
                                </Link>
                            </td>
                        </tr>
                    ))}
                </TableCard>
            )}
            <Pagination page={services} />
        </PageShell>
    );
}

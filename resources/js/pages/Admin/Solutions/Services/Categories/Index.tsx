import { Link } from '@inertiajs/react';
import { CreateLink, EmptyBox, PageShell, Pagination, RowLink, StatusPill, TableCard, mutedCls, tdCls, type Paginated } from '../../_shared';

type Category = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    position: number;
    is_active: boolean;
    services_count?: number;
};

export default function Index({ categories }: { categories: Paginated<Category> }) {
    return (
        <PageShell
            title="Service categories"
            description={`${categories.total} categories, ordered by position`}
            actions={
                <>
                    <Link
                        href="/admin/solutions/services"
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-[#1e2c52] dark:bg-[#0d1730] dark:text-[#e9eefb] dark:hover:bg-[#12234a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                        ← Services
                    </Link>
                    <CreateLink href="/admin/solutions/services/categories/create" label="New category" />
                </>
            }
        >
            {categories.data.length === 0 ? (
                <div className="mt-6">
                    <EmptyBox title="No categories yet" description="Create a category before adding services." />
                </div>
            ) : (
                <TableCard caption="Service categories" headers={['Category', 'Slug', 'Services', 'Position', 'Status', '']}>
                    {categories.data.map((category) => (
                        <tr key={category.id}>
                            <td className={tdCls}>
                                <RowLink href={`/admin/solutions/services/categories/${category.id}/edit`}>{category.name}</RowLink>
                                {category.description && <span className={`block max-w-md truncate text-xs ${mutedCls}`}>{category.description}</span>}
                            </td>
                            <td className={`${tdCls} ${mutedCls}`}>{category.slug}</td>
                            <td className={`${tdCls} ${mutedCls}`}>{category.services_count ?? 0}</td>
                            <td className={`${tdCls} ${mutedCls}`}>{category.position}</td>
                            <td className={tdCls}>
                                <StatusPill status={category.is_active ? 'active' : 'inactive'} />
                            </td>
                            <td className={`${tdCls} text-right`}>
                                <Link
                                    href={`/admin/solutions/services/categories/${category.id}/edit`}
                                    className="text-sm font-bold text-teal-700 hover:underline dark:text-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                >
                                    Edit
                                </Link>
                            </td>
                        </tr>
                    ))}
                </TableCard>
            )}
            <Pagination page={categories} />
        </PageShell>
    );
}

import { formatDate } from '@/lib/format';
import { mutedCls } from '@/pages/Admin/Academy/_shared';
import { OverviewPage, OverviewTable, StatusPill, cellCls, rowCls, type Paginator } from '@/pages/Admin/_overview';

type Project = {
    id: number;
    title: string;
    slug: string;
    client_name: string | null;
    status: string;
    published_at: string | null;
};

export default function Index({ projects }: { projects: Paginator<Project> }) {
    return (
        <OverviewPage title="Portfolio" eyebrow="Content" description="Portfolio projects in display order.">
            <OverviewTable
                caption="Portfolio projects"
                items={projects.data}
                paginator={projects}
                emptyTitle="No portfolio projects yet"
                emptyDescription="Portfolio projects will appear here once created."
                head={['Project', 'Client', 'Status', 'Published']}
                row={(project) => (
                    <tr key={project.id} className={rowCls}>
                        <td className={cellCls}>
                            <span className="font-bold">{project.title}</span>
                            <span className={`block text-xs ${mutedCls}`}>/{project.slug}</span>
                        </td>
                        <td className={cellCls}>{project.client_name ?? '—'}</td>
                        <td className={cellCls}>
                            <StatusPill value={project.status} />
                        </td>
                        <td className={cellCls}>{project.published_at ? formatDate(project.published_at) : 'Not published'}</td>
                    </tr>
                )}
            />
        </OverviewPage>
    );
}

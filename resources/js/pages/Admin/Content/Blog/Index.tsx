import { formatDate } from '@/lib/format';
import { mutedCls } from '@/pages/Admin/Academy/_shared';
import { OverviewPage, OverviewTable, StatusPill, cellCls, rowCls, type Paginator } from '@/pages/Admin/_overview';

type Post = {
    id: number;
    title: string;
    slug: string;
    status: string;
    category: string | null;
    author: string | null;
    published_at: string | null;
    created_at: string | null;
};

export default function Index({ posts }: { posts: Paginator<Post> }) {
    return (
        <OverviewPage title="Blog posts" eyebrow="Content" description="All blog posts, newest first.">
            <OverviewTable
                caption="Blog posts"
                items={posts.data}
                paginator={posts}
                emptyTitle="No blog posts yet"
                emptyDescription="Blog posts will appear here once created."
                head={['Title', 'Category', 'Author', 'Status', 'Published']}
                row={(post) => (
                    <tr key={post.id} className={rowCls}>
                        <td className={cellCls}>
                            <span className="font-bold">{post.title}</span>
                            <span className={`block text-xs ${mutedCls}`}>/{post.slug}</span>
                        </td>
                        <td className={cellCls}>{post.category ?? '—'}</td>
                        <td className={cellCls}>{post.author ?? '—'}</td>
                        <td className={cellCls}>
                            <StatusPill value={post.status} />
                        </td>
                        <td className={cellCls}>{post.published_at ? formatDate(post.published_at) : 'Not published'}</td>
                    </tr>
                )}
            />
        </OverviewPage>
    );
}

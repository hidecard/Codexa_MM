import { Link } from '@inertiajs/react';
import { LmsCard, inkCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { OverviewPage } from '@/pages/Admin/_overview';

type Counts = {
    blog: number;
    blog_published: number;
    portfolio: number;
    portfolio_published: number;
    faq: number;
    faq_published: number;
};

export default function Index({ counts }: { counts: Counts }) {
    const sections = [
        { label: 'Blog posts', href: '/admin/content/blog', total: counts.blog, published: counts.blog_published },
        { label: 'Portfolio projects', href: '/admin/content/portfolio', total: counts.portfolio, published: counts.portfolio_published },
        { label: 'FAQ entries', href: '/admin/content/faq', total: counts.faq, published: counts.faq_published },
    ];
    return (
        <OverviewPage title="Content" eyebrow="Admin" description="Public-site content overview. Counts are live from the database.">
            <div className="grid gap-4 sm:grid-cols-3">
                {sections.map((s) => (
                    <LmsCard key={s.href} className="p-5">
                        <p className={`text-sm font-bold ${mutedCls}`}>{s.label}</p>
                        <p className={`mt-2 text-3xl font-extrabold ${inkCls}`}>{s.total}</p>
                        <p className={`mt-1 text-sm ${mutedCls}`}>{s.published} published</p>
                        <Link
                            href={s.href}
                            className="mt-4 inline-block text-sm font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            View all →
                        </Link>
                    </LmsCard>
                ))}
            </div>
        </OverviewPage>
    );
}

import { Pill } from '@/pages/Admin/Academy/_shared';
import { OverviewPage, OverviewTable, cellCls, rowCls, type Paginator } from '@/pages/Admin/_overview';

type Faq = {
    id: number;
    question: string;
    category: string | null;
    sort_order: number;
    is_published: boolean;
};

export default function Index({ faqs }: { faqs: Paginator<Faq> }) {
    return (
        <OverviewPage title="FAQ" eyebrow="Content" description="Frequently asked questions in display order.">
            <OverviewTable
                caption="FAQ entries"
                items={faqs.data}
                paginator={faqs}
                emptyTitle="No FAQ entries yet"
                emptyDescription="FAQ entries will appear here once created."
                head={['Question', 'Category', 'Order', 'Visibility']}
                row={(faq) => (
                    <tr key={faq.id} className={rowCls}>
                        <td className={`${cellCls} font-bold`}>{faq.question}</td>
                        <td className={cellCls}>{faq.category ?? '—'}</td>
                        <td className={cellCls}>{faq.sort_order}</td>
                        <td className={cellCls}>
                            <Pill tone={faq.is_published ? 'green' : 'amber'}>{faq.is_published ? 'published' : 'hidden'}</Pill>
                        </td>
                    </tr>
                )}
            />
        </OverviewPage>
    );
}

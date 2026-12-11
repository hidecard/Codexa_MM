import { formatDate, formatKyat } from '@/lib/format';
import { OverviewPage, OverviewTable, StatusPill, cellCls, rowCls, type Paginator } from '@/pages/Admin/_overview';

type Transaction = {
    id: number;
    provider_reference: string | null;
    payment_id: number | null;
    amount: number | null;
    method: string | null;
    status: string | null;
    created_at: string | null;
};

export default function Index({ transactions }: { transactions: Paginator<Transaction> }) {
    return (
        <OverviewPage title="Payment transactions" eyebrow="Finance" description="Provider transaction records linked to invoice payments.">
            <OverviewTable
                caption="Payment transactions"
                items={transactions.data}
                paginator={transactions}
                emptyTitle="No transactions yet"
                emptyDescription="Provider transactions will appear here once a payment provider records them."
                head={['Reference', 'Payment', 'Amount', 'Method', 'Status', 'Recorded']}
                row={(tx) => (
                    <tr key={tx.id} className={rowCls}>
                        <td className={`${cellCls} font-bold`}>{tx.provider_reference ?? `#${tx.id}`}</td>
                        <td className={cellCls}>{tx.payment_id ? `#${tx.payment_id}` : '—'}</td>
                        <td className={cellCls}>{tx.amount !== null ? formatKyat(tx.amount) : '—'}</td>
                        <td className={cellCls}>{tx.method ?? '—'}</td>
                        <td className={cellCls}>
                            <StatusPill value={tx.status} />
                        </td>
                        <td className={cellCls}>{tx.created_at ? formatDate(tx.created_at) : '—'}</td>
                    </tr>
                )}
            />
        </OverviewPage>
    );
}

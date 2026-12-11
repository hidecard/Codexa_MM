import { formatDate, formatKyat } from '@/lib/format';
import { mutedCls } from '@/pages/Admin/Academy/_shared';
import { OverviewPage, OverviewTable, StatusPill, cellCls, rowCls, type Paginator } from '@/pages/Admin/_overview';

type Payment = {
    id: number;
    invoice_number: string | null;
    amount: number;
    method: string | null;
    status: string;
    paid_at: string | null;
    created_at: string | null;
};

export default function Index({ payments, total_paid }: { payments: Paginator<Payment>; total_paid: number }) {
    return (
        <OverviewPage
            title="Invoice payments"
            eyebrow="Finance"
            description={`Payments recorded against client invoices. Completed total: ${formatKyat(total_paid)}.`}
        >
            <OverviewTable
                caption="Invoice payments"
                items={payments.data}
                paginator={payments}
                emptyTitle="No invoice payments yet"
                emptyDescription="Payments recorded on invoices will appear here."
                head={['Invoice', 'Amount', 'Method', 'Status', 'Paid']}
                row={(payment) => (
                    <tr key={payment.id} className={rowCls}>
                        <td className={`${cellCls} font-bold`}>{payment.invoice_number ?? <span className={mutedCls}>—</span>}</td>
                        <td className={cellCls}>{formatKyat(payment.amount)}</td>
                        <td className={cellCls}>{payment.method ?? '—'}</td>
                        <td className={cellCls}>
                            <StatusPill value={payment.status} />
                        </td>
                        <td className={cellCls}>{payment.paid_at ? formatDate(payment.paid_at) : '—'}</td>
                    </tr>
                )}
            />
        </OverviewPage>
    );
}

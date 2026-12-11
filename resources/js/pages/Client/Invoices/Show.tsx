import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { ClientPage, Meta, PortalCard, StatusBadge } from '@/components/client-portal';
import { CardContent } from '@/components/ui/card';
import { formatDate, formatKyat } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';

type InvoiceItem = {
    id: number;
    description: string;
    quantity: number;
    unit_price: string | number;
    total: string | number;
};

type Payment = {
    id: number;
    amount: string | number;
    method: string;
    status: string;
    paid_at?: string | null;
    created_at?: string;
};

type Invoice = {
    id: number;
    invoice_number: string;
    status: string;
    subtotal: string | number;
    tax_amount: string | number;
    total: string | number;
    paid_amount: string | number;
    due_date?: string | null;
    notes?: string | null;
    created_at?: string;
    items?: InvoiceItem[];
    payments?: Payment[];
    project?: { id: number; title: string } | null;
    quotation?: { id: number; quotation_number: string } | null;
};

type Props = { invoice: Invoice; paymentsEnabled?: boolean };

export default function Show({ invoice, paymentsEnabled = false }: Props) {
    const { t: tp } = useTranslation();
    const balance = Number(invoice.total) - Number(invoice.paid_amount);
    const payForm = useForm({ amount: '' });

    return (
        <ClientPage title={invoice.invoice_number} description="Invoice details, line items, and payments recorded against it.">
            <Head title={invoice.invoice_number} />
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <Link
                    href="/client/invoices"
                    className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                    <ArrowLeft className="size-4" /> All invoices
                </Link>
                <div className="flex items-center gap-3">
                    <a
                        href={`/client/invoices/${invoice.id}/print`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                        Print / PDF <span className="sr-only"> {tp('common.opens_in_new_tab')}</span>
                    </a>
                    <StatusBadge value={invoice.status} />
                </div>
            </div>
            {paymentsEnabled && balance > 0 && (
                <PortalCard className="mt-6">
                    <CardContent className="p-6">
                        <h2 className="text-lg font-black">Pay online</h2>
                        <form
                            className="mt-3 flex flex-wrap items-end gap-3"
                            onSubmit={(e) => {
                                e.preventDefault();
                                payForm.post(`/client/invoices/${invoice.id}/pay`, { preserveScroll: true });
                            }}
                        >
                            <div>
                                <label htmlFor="pay-amount" className="text-sm font-bold text-slate-700">
                                    Amount (Ks, blank = full balance)
                                </label>
                                <input
                                    id="pay-amount"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    max={balance}
                                    value={payForm.data.amount}
                                    onChange={(e) => payForm.setData('amount', e.target.value)}
                                    className="mt-1 block rounded-xl border border-slate-200 p-2.5 text-sm focus:border-blue-500 focus:outline-none"
                                    placeholder={String(balance)}
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={payForm.processing}
                                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                            >
                                Pay now
                            </button>
                        </form>
                        {payForm.errors.amount && (
                            <p role="alert" className="mt-2 text-sm text-red-600">
                                {payForm.errors.amount}
                            </p>
                        )}
                    </CardContent>
                </PortalCard>
            )}
            <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
                <div className="space-y-6">
                    <PortalCard>
                        <CardContent className="p-6">
                            <h2 className="text-lg font-black">Items</h2>
                            {invoice.items?.length ? (
                                <div className="mt-4 overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <caption className="sr-only">Invoice items</caption>
                                        <thead>
                                            <tr className="border-b border-slate-200 text-slate-500">
                                                <th scope="col" className="py-2 pr-4 font-semibold">
                                                    Description
                                                </th>
                                                <th scope="col" className="py-2 pr-4 text-right font-semibold">
                                                    Qty
                                                </th>
                                                <th scope="col" className="py-2 pr-4 text-right font-semibold">
                                                    Unit price
                                                </th>
                                                <th scope="col" className="py-2 text-right font-semibold">
                                                    Total
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {invoice.items.map((item) => (
                                                <tr key={item.id} className="border-b border-slate-100">
                                                    <td className="py-3 pr-4 font-semibold text-slate-800">{item.description}</td>
                                                    <td className="py-3 pr-4 text-right">{item.quantity}</td>
                                                    <td className="py-3 pr-4 text-right">{formatKyat(Number(item.unit_price))}</td>
                                                    <td className="py-3 text-right font-semibold">{formatKyat(Number(item.total))}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="mt-4 text-sm text-slate-500">No line items on this invoice.</p>
                            )}
                            <dl className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-sm">
                                <div className="flex justify-between">
                                    <dt className="text-slate-500">Subtotal</dt>
                                    <dd className="font-semibold">{formatKyat(Number(invoice.subtotal))}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-slate-500">Tax</dt>
                                    <dd className="font-semibold">{formatKyat(Number(invoice.tax_amount))}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-slate-500">Total</dt>
                                    <dd className="font-semibold">{formatKyat(Number(invoice.total))}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-slate-500">Paid</dt>
                                    <dd className="font-semibold">{formatKyat(Number(invoice.paid_amount))}</dd>
                                </div>
                                <div className="flex justify-between text-base">
                                    <dt className="font-black">Balance due</dt>
                                    <dd className="font-black">{formatKyat(balance)}</dd>
                                </div>
                            </dl>
                        </CardContent>
                    </PortalCard>
                    <PortalCard>
                        <CardContent className="p-6">
                            <h2 className="text-lg font-black">Payments</h2>
                            {invoice.payments?.length ? (
                                <div className="mt-4 space-y-3">
                                    {invoice.payments.map((payment) => (
                                        <div
                                            key={payment.id}
                                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"
                                        >
                                            <div>
                                                <p className="font-black text-slate-950">{formatKyat(Number(payment.amount))}</p>
                                                <Meta>
                                                    {payment.method} · {formatDate(payment.paid_at ?? payment.created_at)}
                                                </Meta>
                                            </div>
                                            <StatusBadge value={payment.status} />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="mt-4 text-sm text-slate-500">
                                    No payments recorded against this invoice yet. If you have already paid, please{' '}
                                    <Link
                                        href="/client/support"
                                        className="font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    >
                                        contact support
                                    </Link>{' '}
                                    so we can record it.
                                </p>
                            )}
                        </CardContent>
                    </PortalCard>
                    {invoice.notes && (
                        <PortalCard>
                            <CardContent className="p-6">
                                <h2 className="text-lg font-black">Notes</h2>
                                <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{invoice.notes}</p>
                            </CardContent>
                        </PortalCard>
                    )}
                </div>
                <div className="space-y-6">
                    <PortalCard>
                        <CardContent className="p-6">
                            <h2 className="text-lg font-black">Details</h2>
                            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                                <div className="rounded-xl bg-slate-50 p-3">
                                    <span className="block text-slate-500">Issued</span>
                                    <strong>{formatDate(invoice.created_at)}</strong>
                                </div>
                                <div className="rounded-xl bg-slate-50 p-3">
                                    <span className="block text-slate-500">Due date</span>
                                    <strong>{formatDate(invoice.due_date)}</strong>
                                </div>
                            </div>
                            {invoice.project && (
                                <Meta>
                                    Project:{' '}
                                    <Link
                                        href={`/client/projects/${invoice.project.id}`}
                                        className="font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    >
                                        {invoice.project.title}
                                    </Link>
                                </Meta>
                            )}
                            {invoice.quotation && (
                                <Meta>
                                    Quotation:{' '}
                                    <Link
                                        href={`/client/quotations/${invoice.quotation.id}`}
                                        className="font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    >
                                        {invoice.quotation.quotation_number}
                                    </Link>
                                </Meta>
                            )}
                        </CardContent>
                    </PortalCard>
                </div>
            </div>
        </ClientPage>
    );
}

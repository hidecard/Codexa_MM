import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';
import { ClientPage, Meta, PortalCard, StatusBadge } from '@/components/client-portal';
import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { formatDate, formatKyat } from '@/lib/format';

type QuotationItem = {
    id: number;
    description: string;
    quantity: number;
    unit_price: string | number;
    total: string | number;
};

type Quotation = {
    id: number;
    quotation_number: string;
    status: string;
    subtotal: string | number;
    tax_amount: string | number;
    total: string | number;
    valid_until?: string | null;
    notes?: string | null;
    created_at?: string;
    items?: QuotationItem[];
    project?: { id: number; title: string } | null;
};

type Props = {
    quotation: Quotation;
    flash?: { success?: string | null; error?: string | null };
};

export default function Show({ quotation, flash }: Props) {
    const [showReject, setShowReject] = useState(false);
    const [approving, setApproving] = useState(false);
    const [actionError, setActionError] = useState<string | null>(null);
    const rejectForm = useForm({ rejection_reason: '' });
    const canRespond = quotation.status === 'sent';

    const approve = () => {
        if (!window.confirm(`Approve quotation ${quotation.quotation_number} for ${formatKyat(Number(quotation.total))}?`)) return;
        setActionError(null);
        router.post(
            `/client/quotations/${quotation.id}/approve`,
            {},
            {
                onStart: () => setApproving(true),
                onFinish: () => setApproving(false),
                onError: () => setActionError('Could not approve this quotation. It may no longer be awaiting your response.'),
            },
        );
    };

    const reject = () => {
        rejectForm.post(`/client/quotations/${quotation.id}/reject`, {
            onSuccess: () => {
                rejectForm.reset();
                setShowReject(false);
            },
        });
    };

    return (
        <ClientPage title={quotation.quotation_number} description="Quotation details, line items, and totals.">
            <Head title={quotation.quotation_number} />
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <Link
                    href="/client/quotations"
                    className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                    <ArrowLeft className="size-4" /> All quotations
                </Link>
                <StatusBadge value={quotation.status} />
            </div>
            {flash?.success && (
                <p role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                    {flash.success}
                </p>
            )}
            {flash?.error && (
                <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
                    {flash.error}
                </p>
            )}
            {actionError && (
                <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
                    {actionError}
                </p>
            )}
            <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
                <div className="space-y-6">
                    <PortalCard>
                        <CardContent className="p-6">
                            <h2 className="text-lg font-black">Items</h2>
                            {quotation.items?.length ? (
                                <div className="mt-4 overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <caption className="sr-only">Quotation items</caption>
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
                                            {quotation.items.map((item) => (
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
                                <p className="mt-4 text-sm text-slate-500">No line items on this quotation.</p>
                            )}
                            <dl className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-sm">
                                <div className="flex justify-between">
                                    <dt className="text-slate-500">Subtotal</dt>
                                    <dd className="font-semibold">{formatKyat(Number(quotation.subtotal))}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-slate-500">Tax</dt>
                                    <dd className="font-semibold">{formatKyat(Number(quotation.tax_amount))}</dd>
                                </div>
                                <div className="flex justify-between text-base">
                                    <dt className="font-black">Total</dt>
                                    <dd className="font-black">{formatKyat(Number(quotation.total))}</dd>
                                </div>
                            </dl>
                        </CardContent>
                    </PortalCard>
                    {quotation.notes && (
                        <PortalCard>
                            <CardContent className="p-6">
                                <h2 className="text-lg font-black">Notes</h2>
                                <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{quotation.notes}</p>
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
                                    <strong>{formatDate(quotation.created_at)}</strong>
                                </div>
                                <div className="rounded-xl bg-slate-50 p-3">
                                    <span className="block text-slate-500">Valid until</span>
                                    <strong>{formatDate(quotation.valid_until)}</strong>
                                </div>
                            </div>
                            {quotation.project && (
                                <Meta>
                                    Project:{' '}
                                    <Link
                                        href={`/client/projects/${quotation.project.id}`}
                                        className="font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    >
                                        {quotation.project.title}
                                    </Link>
                                </Meta>
                            )}
                        </CardContent>
                    </PortalCard>
                    {canRespond && (
                        <PortalCard>
                            <CardContent className="p-6">
                                <h2 className="text-lg font-black">Your response</h2>
                                <p className="mt-2 text-sm text-slate-500">Approve this quotation to proceed, or reject it with an optional reason.</p>
                                <div className="mt-4 flex flex-wrap gap-3">
                                    <Button type="button" onClick={approve} disabled={approving || rejectForm.processing}>
                                        <Check className="size-4" /> Approve
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="danger"
                                        onClick={() => setShowReject((value) => !value)}
                                        disabled={approving || rejectForm.processing}
                                    >
                                        <X className="size-4" /> Reject
                                    </Button>
                                </div>
                                {showReject && (
                                    <div className="mt-4 rounded-xl bg-slate-50 p-4">
                                        <label htmlFor="rejection-reason" className="mb-1.5 block text-sm font-medium text-slate-700">
                                            Reason (optional)
                                        </label>
                                        <Textarea
                                            id="rejection-reason"
                                            value={rejectForm.data.rejection_reason}
                                            onChange={(event) => rejectForm.setData('rejection_reason', event.target.value)}
                                            placeholder="Tell us why this quotation does not work for you…"
                                        />
                                        {rejectForm.errors.rejection_reason && (
                                            <p role="alert" className="mt-1.5 text-sm text-rose-600">
                                                {rejectForm.errors.rejection_reason}
                                            </p>
                                        )}
                                        <div className="mt-3 flex justify-end">
                                            <Button type="button" variant="danger" onClick={reject} disabled={rejectForm.processing}>
                                                Confirm rejection
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </PortalCard>
                    )}
                </div>
            </div>
        </ClientPage>
    );
}

import { Head, Link } from '@inertiajs/react';
import { CreditCard, Receipt } from 'lucide-react';
import { ClientPage, Meta, PortalCard } from '@/components/client-portal';
import { CardContent } from '@/components/ui/card';

export default function Index() {
    return (
        <ClientPage title="Payments" description="Payments are recorded against your invoices.">
            <Head title="Client Payments" />
            <div className="mt-8 grid gap-4 lg:grid-cols-2">
                <PortalCard>
                    <CardContent className="p-6">
                        <div className="flex gap-3">
                            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                                <Receipt className="size-5" />
                            </div>
                            <div>
                                <h2 className="text-lg font-black text-slate-950">Payments by invoice</h2>
                                <Meta>Each invoice shows the payments recorded against it, the amount paid so far, and the balance still due.</Meta>
                            </div>
                        </div>
                        <div className="mt-5 border-t border-slate-100 pt-4">
                            <Link
                                href="/client/invoices"
                                className="text-sm font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                            >
                                View your invoices →
                            </Link>
                        </div>
                    </CardContent>
                </PortalCard>
                <PortalCard>
                    <CardContent className="p-6">
                        <div className="flex gap-3">
                            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                                <CreditCard className="size-5" />
                            </div>
                            <div>
                                <h2 className="text-lg font-black text-slate-950">Making a payment</h2>
                                <Meta>
                                    Online payment is not available in the client portal yet. If you have paid an invoice and it does not show on the invoice
                                    page, let us know and we will record it.
                                </Meta>
                            </div>
                        </div>
                        <div className="mt-5 border-t border-slate-100 pt-4">
                            <Link
                                href="/client/support"
                                className="text-sm font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                            >
                                Contact support →
                            </Link>
                        </div>
                    </CardContent>
                </PortalCard>
            </div>
        </ClientPage>
    );
}

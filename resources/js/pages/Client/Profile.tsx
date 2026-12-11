import { Head, Link, usePage } from '@inertiajs/react';
import { FolderKanban, LifeBuoy, Receipt, UserRound } from 'lucide-react';
import { ClientPage, Meta, PortalCard } from '@/components/client-portal';
import { CardContent } from '@/components/ui/card';
import NotificationPreferences from '@/components/notification-preferences';

type SharedProps = {
    auth?: {
        user?: {
            id: number;
            name: string;
            email: string;
            roles?: string[];
        } | null;
    };
};

export default function Profile() {
    const { props } = usePage<SharedProps>();
    const user = props.auth?.user;

    return (
        <ClientPage title="Profile" description="Your client portal account details.">
            <Head title="Client Profile" />
            <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
                <PortalCard>
                    <CardContent className="p-6">
                        <div className="flex gap-3">
                            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                                <UserRound className="size-5" />
                            </div>
                            <div>
                                <h2 className="text-lg font-black text-slate-950">{user?.name || 'Client account'}</h2>
                                <Meta>{user?.email || 'Signed-in client account'}</Meta>
                            </div>
                        </div>
                        <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                            <div className="rounded-xl bg-slate-50 p-3">
                                <span className="block text-slate-500">Name</span>
                                <strong>{user?.name || 'Not available'}</strong>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-3">
                                <span className="block text-slate-500">Email</span>
                                <strong>{user?.email || 'Not available'}</strong>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-3">
                                <span className="block text-slate-500">Account type</span>
                                <strong>{user?.roles?.length ? user.roles.join(', ') : 'client'}</strong>
                            </div>
                        </div>
                        <p className="mt-6 text-sm text-slate-500">
                            Account details cannot be edited from the client portal yet. If your name or email needs to change,{' '}
                            <Link
                                href="/client/support"
                                className="font-bold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                            >
                                contact support
                            </Link>{' '}
                            and we will update it for you.
                        </p>
                    </CardContent>
                </PortalCard>
                <div className="space-y-6">
                    <PortalCard>
                        <CardContent className="p-6">
                            <h2 className="text-lg font-black">Notification preferences</h2>
                            <div className="mt-4">
                                <NotificationPreferences />
                            </div>
                        </CardContent>
                    </PortalCard>
                    <PortalCard>
                        <CardContent className="p-6">
                            <h2 className="text-lg font-black">Quick links</h2>
                            <div className="mt-4 space-y-3 text-sm">
                                <Link
                                    href="/client/projects"
                                    className="flex items-center gap-2 font-semibold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                >
                                    <FolderKanban className="size-4" /> Your projects
                                </Link>
                                <Link
                                    href="/client/invoices"
                                    className="flex items-center gap-2 font-semibold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                >
                                    <Receipt className="size-4" /> Invoices and payments
                                </Link>
                                <Link
                                    href="/client/support"
                                    className="flex items-center gap-2 font-semibold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                >
                                    <LifeBuoy className="size-4" /> Support tickets
                                </Link>
                            </div>
                        </CardContent>
                    </PortalCard>
                </div>
            </div>
        </ClientPage>
    );
}

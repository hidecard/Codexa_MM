import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AuthLayout from '../../layouts/AuthLayout';

export default function VerifyEmail({ status }: { status?: string }) {
    const form = useForm({});
    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/email/verification-notification');
    };
    return (
        <AuthLayout title="Verify your email" description="Thanks for signing up. Please verify your email address by clicking the link we emailed you.">
            <Head title="Verify email" />
            {status === 'verification-link-sent' && (
                <div className="mb-5 rounded-xl border border-blue-400/30 bg-blue-400/10 px-4 py-3 text-sm text-blue-200" role="status">
                    A new verification link has been sent to your email address.
                </div>
            )}
            <form onSubmit={submit} className="space-y-5">
                <button
                    disabled={form.processing}
                    className="w-full rounded-xl bg-blue-600 px-4 py-3.5 font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {form.processing ? 'Sending…' : 'Resend verification email'}
                </button>
            </form>
            <p className="mt-8 text-center text-sm text-slate-400">
                <Link href="/logout" method="post" as="button" className="font-bold text-blue-400 hover:text-blue-300">
                    Log out
                </Link>
            </p>
        </AuthLayout>
    );
}

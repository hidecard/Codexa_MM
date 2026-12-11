import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AuthLayout from '../../layouts/AuthLayout';

export default function ConfirmPassword() {
    const form = useForm({ password: '' });
    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/confirm-password', { onFinish: () => form.reset('password') });
    };
    return (
        <AuthLayout title="Confirm your password" description="Please confirm your password before continuing.">
            <Head title="Confirm password" />
            <form onSubmit={submit} className="space-y-5">
                <label htmlFor="password" className="block">
                    <span className="mb-2 block text-sm font-semibold text-slate-200">Password</span>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)}
                        autoComplete="current-password"
                        autoFocus
                        aria-invalid={Boolean(form.errors.password)}
                        aria-describedby={form.errors.password ? 'password-error' : undefined}
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3.5 text-white outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        placeholder="Your password"
                    />
                    {form.errors.password && (
                        <span id="password-error" role="alert" className="mt-1 block text-sm text-rose-300">
                            {form.errors.password}
                        </span>
                    )}
                </label>
                <button
                    disabled={form.processing}
                    className="w-full rounded-xl bg-blue-600 px-4 py-3.5 font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {form.processing ? 'Confirming…' : 'Confirm'}
                </button>
            </form>
        </AuthLayout>
    );
}

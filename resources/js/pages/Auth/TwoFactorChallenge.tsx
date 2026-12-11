import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import AuthLayout from '../../layouts/AuthLayout';

export default function TwoFactorChallenge() {
    const [recovery, setRecovery] = useState(false);
    const form = useForm({ code: '', recovery_code: '' });
    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/two-factor-challenge');
    };
    const field = recovery ? 'recovery_code' : 'code';
    return (
        <AuthLayout
            title="Two-factor authentication"
            description={recovery ? 'Enter one of your recovery codes.' : 'Enter the authentication code from your authenticator app.'}
        >
            <Head title="Two-factor authentication" />
            <form onSubmit={submit} className="space-y-5">
                <label htmlFor={field} className="block">
                    <span className="mb-2 block text-sm font-semibold text-slate-200">{recovery ? 'Recovery code' : 'Authentication code'}</span>
                    <input
                        id={field}
                        name={field}
                        type="text"
                        inputMode={recovery ? 'text' : 'numeric'}
                        autoComplete="one-time-code"
                        autoFocus
                        value={form.data[field]}
                        onChange={(e) => form.setData(field, e.target.value)}
                        aria-invalid={Boolean(form.errors[field])}
                        aria-describedby={form.errors[field] ? `${field}-error` : undefined}
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3.5 text-white outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        placeholder={recovery ? 'Recovery code' : '123456'}
                    />
                    {form.errors[field] && (
                        <span id={`${field}-error`} role="alert" className="mt-1 block text-sm text-rose-300">
                            {form.errors[field]}
                        </span>
                    )}
                </label>
                <button
                    disabled={form.processing}
                    className="w-full rounded-xl bg-blue-600 px-4 py-3.5 font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {form.processing ? 'Verifying…' : 'Verify'}
                </button>
            </form>
            <p className="mt-8 text-center text-sm text-slate-400">
                <button
                    type="button"
                    className="font-bold text-blue-400 hover:text-blue-300"
                    onClick={() => {
                        setRecovery(!recovery);
                        form.clearErrors();
                        form.reset();
                    }}
                >
                    {recovery ? 'Use an authentication code' : 'Use a recovery code'}
                </button>
            </p>
        </AuthLayout>
    );
}

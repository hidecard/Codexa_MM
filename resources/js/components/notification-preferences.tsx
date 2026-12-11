import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';

type Preferences = {
    email_enabled: boolean;
    in_app_enabled: boolean;
    push_enabled: boolean;
};

type SharedProps = {
    notification_preferences?: Preferences | null;
};

const ROWS: { key: 'email_enabled' | 'in_app_enabled'; label: string; hint: string }[] = [
    { key: 'email_enabled', label: 'Email notifications', hint: 'Enrollment, grading, invoice and payment emails' },
    { key: 'in_app_enabled', label: 'In-app notifications', hint: 'Notifications inside your portal' },
];

/**
 * Real notification channel preferences, persisted via
 * PUT /notification-preferences. Email off stops queued event mail
 * server-side (NotificationPreference::emailEnabledFor).
 */
export default function NotificationPreferences() {
    const { props } = usePage<SharedProps>();
    const initial: Preferences = props.notification_preferences ?? {
        email_enabled: true,
        in_app_enabled: true,
        push_enabled: false,
    };
    const [prefs, setPrefs] = useState<Preferences>(initial);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const toggle = (key: 'email_enabled' | 'in_app_enabled') => {
        const next = { ...prefs, [key]: !prefs[key] };
        setPrefs(next);
        setSaving(true);
        setSaved(false);
        router.put('/notification-preferences', next, {
            preserveScroll: true,
            onSuccess: () => setSaved(true),
            onError: () => setPrefs(prefs),
            onFinish: () => setSaving(false),
        });
    };

    return (
        <div>
            <ul className="space-y-4">
                {ROWS.map((row) => (
                    <li key={row.key} className="flex items-center justify-between gap-3">
                        <span>
                            <span className="block text-sm font-bold text-slate-900 dark:text-white">{row.label}</span>
                            <span className="block text-xs text-slate-500 dark:text-slate-400">{row.hint}</span>
                        </span>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={prefs[row.key]}
                            aria-label={row.label}
                            disabled={saving}
                            onClick={() => toggle(row.key)}
                            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-60 ${prefs[row.key] ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                        >
                            <span
                                className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${prefs[row.key] ? 'left-[22px]' : 'left-0.5'}`}
                            />
                        </button>
                    </li>
                ))}
            </ul>
            {saved && <p role="status" className="mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400">Preferences saved.</p>}
        </div>
    );
}

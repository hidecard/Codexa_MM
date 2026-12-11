import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type Preferences = {
    email_enabled: boolean;
    in_app_enabled: boolean;
    push_enabled: boolean;
};

type SharedProps = {
    notification_preferences?: Preferences | null;
};

const ROWS: { key: 'email_enabled' | 'in_app_enabled'; labelKey: TranslationKey; hintKey: TranslationKey }[] = [
    { key: 'email_enabled', labelKey: 'common.email_notifications', hintKey: 'common.email_notifications_hint' },
    { key: 'in_app_enabled', labelKey: 'common.in_app_notifications', hintKey: 'common.in_app_notifications_hint' },
];

/**
 * Real notification channel preferences, persisted via
 * PUT /notification-preferences. Email off stops queued event mail
 * server-side (NotificationPreference::emailEnabledFor).
 */
export default function NotificationPreferences() {
    const { t } = useTranslation();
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
                            <span className="block text-sm font-bold text-slate-900 dark:text-white">{t(row.labelKey)}</span>
                            <span id={`notif-pref-${row.key}-hint`} className="block text-xs text-slate-500 dark:text-slate-400">
                                {t(row.hintKey)}
                            </span>
                        </span>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={prefs[row.key]}
                            aria-label={t(row.labelKey)}
                            aria-describedby={`notif-pref-${row.key}-hint`}
                            disabled={saving}
                            onClick={() => toggle(row.key)}
                            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:opacity-60 ${prefs[row.key] ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                        >
                            <span
                                aria-hidden="true"
                                className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${prefs[row.key] ? 'left-[22px]' : 'left-0.5'}`}
                            />
                        </button>
                    </li>
                ))}
            </ul>
            {saved && (
                <p role="status" className="mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {t('common.preferences_saved')}
                </p>
            )}
        </div>
    );
}

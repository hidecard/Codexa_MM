import { router } from '@inertiajs/react';
import { useTranslation, type Locale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

const options: { value: Locale; label: string; ariaLabel: string }[] = [
    { value: 'my', label: 'မြန်မာ', ariaLabel: 'မြန်မာဘာသာ' },
    { value: 'en', label: 'EN', ariaLabel: 'English' },
];

/** EN / မြန်မာ toggle; POST /locale persists to session (+ user.locale). */
export function LocaleSwitcher({ className }: { className?: string }) {
    const { locale, t } = useTranslation();

    const switchTo = (next: Locale) => {
        if (next === locale) return;
        router.post('/locale', { locale: next }, { preserveScroll: true });
    };

    return (
        <div
            role="group"
            aria-label={t('common.language')}
            className={cn(
                'inline-flex items-center rounded-xl border border-lms-line bg-lms-surface p-0.5',
                className,
            )}
        >
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    onClick={() => switchTo(option.value)}
                    aria-pressed={locale === option.value}
                    aria-label={option.ariaLabel}
                    lang={option.value}
                    className={cn(
                        'rounded-lg px-2.5 py-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500',
                        locale === option.value
                            ? 'bg-teal-700 text-white'
                            : 'text-lms-muted hover:text-lms-ink',
                    )}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}

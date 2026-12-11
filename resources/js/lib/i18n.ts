import { usePage } from '@inertiajs/react';

/**
 * i18n readiness scaffold.
 *
 * Strings live in lang/{en,my}/{nav,auth,common}.php and are shared to
 * every page by HandleInertiaRequests nested by group, English base
 * with the active locale overlaid (untranslated keys fall back to
 * English). Add a key to lang/en first, then to this union, then use
 * t('group.key') in shared components. Page copy is intentionally not
 * migrated yet — translation is owner/content work.
 */
export type Locale = 'en' | 'my';

export type TranslationKey =
    | 'nav.courses'
    | 'nav.instructors'
    | 'nav.blog'
    | 'nav.about'
    | 'nav.contact'
    | 'nav.jobs'
    | 'nav.dashboard'
    | 'nav.login'
    | 'nav.signup'
    | 'nav.main_navigation'
    | 'nav.mobile_navigation'
    | 'nav.toggle_navigation'
    | 'nav.skip_to_content'
    | 'nav.home'
    | 'nav.language'
    | 'nav.footer_courses'
    | 'nav.footer_platform'
    | 'nav.footer_help'
    | 'nav.footer_services'
    | 'nav.privacy'
    | 'nav.terms'
    | 'nav.faq'
    | 'auth.email'
    | 'auth.password'
    | 'auth.new_password'
    | 'auth.confirm_password'
    | 'auth.full_name'
    | 'auth.remember_me'
    | 'auth.forgot_password'
    | 'auth.sign_in'
    | 'auth.signing_in'
    | 'auth.create_account'
    | 'auth.creating_account'
    | 'auth.back_to_homepage'
    | 'auth.back_to_sign_in'
    | 'auth.log_out'
    | 'common.save'
    | 'common.cancel'
    | 'common.close'
    | 'common.search'
    | 'common.back'
    | 'common.continue'
    | 'common.submit'
    | 'common.loading'
    | 'common.try_again'
    | 'common.language'
    | 'common.switch_to_light'
    | 'common.switch_to_dark';

export type Translations = Partial<
    Record<'nav' | 'auth' | 'common', Partial<Record<string, string>>>
>;

type I18nProps = {
    locale?: string;
    translations?: Translations;
};

/** Pure lookup, usable outside React. Falls back to the key itself. */
export function translate(
    translations: Translations | undefined,
    key: TranslationKey,
    replacements?: Record<string, string | number>,
): string {
    const [group, name] = key.split('.') as ['nav' | 'auth' | 'common', string];
    let text = translations?.[group]?.[name] ?? key;
    if (replacements) {
        for (const [name, value] of Object.entries(replacements)) {
            text = text.split(`:${name}`).join(String(value));
        }
    }
    return text;
}

/** Hook for components: const { t, locale } = useTranslation(); */
export function useTranslation() {
    const { locale, translations } = usePage<I18nProps>().props;
    return {
        locale: (locale === 'en' ? 'en' : 'my') as Locale,
        t: (key: TranslationKey, replacements?: Record<string, string | number>) =>
            translate(translations, key, replacements),
    };
}

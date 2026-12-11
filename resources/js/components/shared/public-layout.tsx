import { Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Facebook, Linkedin, Mail, MapPin, Menu, Phone, X, Youtube } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { SeoHead } from '@/components/shared/seo-head';
import { LocaleSwitcher } from '@/components/shared/locale-switcher';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { useTranslation, type TranslationKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type SharedProps = {
    url?: string;
    auth?: { user?: { id: number; name: string } | null };
};

const navItems: { labelKey: TranslationKey; href: string }[] = [
    { labelKey: 'nav.courses', href: '/courses' },
    { labelKey: 'nav.instructors', href: '/instructors' },
    { labelKey: 'nav.blog', href: '/blog' },
    { labelKey: 'nav.about', href: '/about' },
    { labelKey: 'nav.contact', href: '/contact' },
];

const footerColumns: { headingKey: TranslationKey; links: { labelKey: TranslationKey; href: string }[] }[] = [
    {
        headingKey: 'nav.footer_courses',
        links: [
            { labelKey: 'nav.web_development', href: '/courses?category=web-development' },
            { labelKey: 'nav.programming', href: '/courses?category=programming' },
            { labelKey: 'nav.backend', href: '/courses?category=backend' },
            { labelKey: 'nav.mobile', href: '/courses?category=mobile' },
            { labelKey: 'nav.design', href: '/courses?category=design' },
        ],
    },
    {
        headingKey: 'nav.footer_platform',
        links: [
            { labelKey: 'nav.learning_paths', href: '/student/paths' },
            { labelKey: 'nav.live_classes', href: '/student/live-classes' },
            { labelKey: 'nav.instructors', href: '/instructors' },
            { labelKey: 'nav.community', href: '/student/community' },
            { labelKey: 'nav.blog', href: '/blog' },
            { labelKey: 'nav.jobs', href: '/jobs' },
        ],
    },
    {
        headingKey: 'nav.footer_help',
        links: [
            { labelKey: 'nav.help_faq', href: '/faq' },
            { labelKey: 'nav.verify_certificate', href: '/student/certificates' },
            { labelKey: 'nav.about', href: '/about' },
            { labelKey: 'nav.contact', href: '/contact' },
            { labelKey: 'nav.terms_privacy', href: '/terms' },
        ],
    },
    {
        headingKey: 'nav.footer_services',
        links: [
            { labelKey: 'nav.our_services', href: '/services' },
            { labelKey: 'nav.portfolio', href: '/portfolio' },
            { labelKey: 'nav.start_project', href: '/contact' },
        ],
    },
];

export function PublicLayout({ children }: { children: ReactNode }) {
    const { url = '', auth } = usePage<SharedProps>().props;
    const [open, setOpen] = useState(false);
    const toggleRef = useRef<HTMLButtonElement>(null);

    // Inline disclosure, not a modal: no focus trap, but Escape closes
    // the menu and returns focus to its toggle button.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setOpen(false);
                toggleRef.current?.focus();
            }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);
    const user = auth?.user ?? null;
    const { t } = useTranslation();

    return (
        <>
            <SeoHead />
            <div className="min-h-screen bg-[#edf0f7] text-[#0d1730] dark:bg-[#070d1f] dark:text-[#e9eefb]">
                <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-teal-700 focus:ring-2 focus:ring-teal-500"
                >
                    {t('nav.skip_to_content')}
                </a>
                <header className="sticky top-0 z-40 border-b border-[#dce3f0] bg-white/90 backdrop-blur dark:border-[#1e2c52] dark:bg-[#0d1730]/90">
                    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                        <BrandLogo />
                        <nav className="hidden items-center gap-1 lg:flex" aria-label={t('nav.main_navigation')}>
                            {navItems.map((item) => {
                                const active = url === item.href || url.startsWith(`${item.href}/`) || url.startsWith(`${item.href}?`);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        aria-current={active ? 'page' : undefined}
                                        className={cn(
                                            'rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500',
                                            active
                                                ? 'bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300'
                                                : 'text-[#5a6a8a] hover:bg-[#eef3fb] hover:text-[#0d1730] dark:text-[#97a6c6] dark:hover:bg-[#12234a] dark:hover:text-white',
                                        )}
                                    >
                                        {t(item.labelKey)}
                                    </Link>
                                );
                            })}
                        </nav>
                        <div className="flex items-center gap-2 sm:gap-3">
                            <LocaleSwitcher className="hidden sm:inline-flex" />
                            <ThemeToggle />
                            {user ? (
                                <Link
                                    href="/dashboard"
                                    className="hidden rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 sm:inline-flex"
                                >
                                    {t('nav.dashboard')}
                                </Link>
                            ) : (
                                <div className="hidden items-center gap-2 sm:flex">
                                    <Link
                                        href="/login"
                                        className="rounded-xl px-4 py-2 text-sm font-bold text-[#5a6a8a] hover:bg-[#eef3fb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:text-[#97a6c6] dark:hover:bg-[#12234a]"
                                    >
                                        {t('nav.login')}
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        {t('nav.signup')}
                                    </Link>
                                </div>
                            )}
                            <button
                                ref={toggleRef}
                                type="button"
                                className="inline-flex items-center justify-center rounded-lg p-2 text-[#5a6a8a] hover:bg-[#eef3fb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:text-[#97a6c6] dark:hover:bg-[#12234a] lg:hidden"
                                aria-expanded={open}
                                aria-controls="public-mobile-nav"
                                aria-label={t('nav.toggle_navigation')}
                                onClick={() => setOpen((v) => !v)}
                            >
                                {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
                            </button>
                        </div>
                    </div>
                    {open && (
                        <nav
                            id="public-mobile-nav"
                            className="border-t border-[#dce3f0] bg-white px-4 py-3 dark:border-[#1e2c52] dark:bg-[#0d1730] lg:hidden"
                            aria-label={t('nav.mobile_navigation')}
                        >
                            <div className="flex flex-col gap-1">
                                {navItems.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setOpen(false)}
                                        className="rounded-lg px-3 py-2 text-sm font-semibold text-[#0d1730] hover:bg-[#eef3fb] dark:text-[#e9eefb] dark:hover:bg-[#12234a]"
                                    >
                                        {t(item.labelKey)}
                                    </Link>
                                ))}
                                <Link
                                    href="/jobs"
                                    onClick={() => setOpen(false)}
                                    className="rounded-lg px-3 py-2 text-sm font-semibold text-[#0d1730] hover:bg-[#eef3fb] dark:text-[#e9eefb] dark:hover:bg-[#12234a]"
                                >
                                    {t('nav.jobs')}
                                </Link>
                                <div className="mt-2 border-t border-[#e7ecf5] pt-3 dark:border-[#18264a] sm:hidden">
                                    <LocaleSwitcher />
                                </div>
                                <div className="mt-2 flex gap-2 border-t border-[#e7ecf5] pt-3 dark:border-[#18264a]">
                                    {user ? (
                                        <Link href="/dashboard" className="flex-1 rounded-xl bg-teal-700 px-4 py-2 text-center text-sm font-bold text-white">
                                            {t('nav.dashboard')}
                                        </Link>
                                    ) : (
                                        <>
                                            <Link
                                                href="/login"
                                                className="flex-1 rounded-xl px-4 py-2 text-center text-sm font-bold text-[#0d1730] hover:bg-[#eef3fb] dark:text-white dark:hover:bg-[#12234a]"
                                            >
                                                {t('nav.login')}
                                            </Link>
                                            <Link href="/register" className="flex-1 rounded-xl bg-teal-700 px-4 py-2 text-center text-sm font-bold text-white">
                                                {t('nav.signup')}
                                            </Link>
                                        </>
                                    )}
                                </div>
                            </div>
                        </nav>
                    )}
                </header>
                <main id="main-content">{children}</main>
                <footer className="mt-16 bg-[#0a1128] text-slate-300">
                    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
                            <div className="sm:col-span-2 lg:col-span-4">
                                <BrandLogo href="/" variant="dark" className="w-44" />
                                <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">{t('nav.footer_blurb')}</p>
                                <ul className="mt-6 space-y-3 text-sm text-slate-400">
                                    <li className="flex items-start gap-3">
                                        <MapPin className="mt-0.5 size-4 shrink-0 text-teal-400" aria-hidden="true" />
                                        <span>အမှတ် ၁၂၃၊ ပြည်လမ်း၊ ကမာရွတ် မြို့နယ်၊ ရန်ကုန်</span>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <Mail className="size-4 shrink-0 text-teal-400" aria-hidden="true" />
                                        <a
                                            href="mailto:support@codexamm.com"
                                            className="rounded transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                        >
                                            support@codexamm.com
                                        </a>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <Phone className="size-4 shrink-0 text-teal-400" aria-hidden="true" />
                                        <a
                                            href="tel:+959771234567"
                                            className="rounded transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                        >
                                            09 771 234 567
                                        </a>
                                    </li>
                                </ul>
                                <div className="mt-6 flex items-center gap-3">
                                    <a
                                        href="https://www.facebook.com"
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={`Facebook ${t('common.opens_in_new_tab')}`}
                                        className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 transition hover:border-slate-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        <Facebook className="size-4" aria-hidden="true" />
                                    </a>
                                    <a
                                        href="https://www.linkedin.com"
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={`LinkedIn ${t('common.opens_in_new_tab')}`}
                                        className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 transition hover:border-slate-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        <Linkedin className="size-4" aria-hidden="true" />
                                    </a>
                                    <a
                                        href="https://www.youtube.com"
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={`YouTube ${t('common.opens_in_new_tab')}`}
                                        className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 transition hover:border-slate-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        <Youtube className="size-4" aria-hidden="true" />
                                    </a>
                                </div>
                            </div>

                            {footerColumns.map((col) => (
                                <div key={col.headingKey} className="lg:col-span-2">
                                    <h2 className="text-sm font-semibold uppercase tracking-wider text-white">{t(col.headingKey)}</h2>
                                    <ul className="mt-4 space-y-3 text-sm">
                                        {col.links.map((link) => (
                                            <li key={link.href + link.labelKey}>
                                                <Link
                                                    href={link.href}
                                                    className="rounded text-slate-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                                >
                                                    {t(link.labelKey)}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>

                        <div className="mt-12 flex flex-col gap-4 border-t border-slate-800 pt-8 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-slate-400">© {new Date().getFullYear()} Codexa MM · Learn · Code · Grow</p>
                            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                                <Link
                                    href="/privacy-policy"
                                    className="rounded text-slate-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                >
                                    {t('nav.privacy')}
                                </Link>
                                <Link
                                    href="/terms"
                                    className="rounded text-slate-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                >
                                    {t('nav.terms')}
                                </Link>
                                <Link
                                    href="/faq"
                                    className="rounded text-slate-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                >
                                    {t('nav.faq')}
                                </Link>
                                <Link
                                    href="/contact"
                                    className="rounded text-slate-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                >
                                    {t('nav.contact')}
                                </Link>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}

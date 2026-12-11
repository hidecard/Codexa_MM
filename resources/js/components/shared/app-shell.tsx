import { Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { LocaleSwitcher } from '@/components/shared/locale-switcher';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type NavItem = { label: string; href: string };

type AppShellProps = {
    title?: string;
    navItems?: NavItem[];
    children: ReactNode;
};

type SharedProps = { auth?: { user?: { name: string; roles?: string[] } | null } };

export function AppShell({ navItems = [], children }: AppShellProps) {
    const { props, url } = usePage<SharedProps>();
    const user = props.auth?.user;
    const [open, setOpen] = useState(false);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const { t } = useTranslation();

    // Inline disclosure, not a modal: Escape closes + focus back to toggle.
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

    return (
        <div className="min-h-screen bg-slate-50 text-slate-950">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-blue-700 focus:ring-2 focus:ring-blue-500"
            >
                {t('nav.skip_to_content')}
            </a>
            <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-6">
                        <BrandLogo />
                        {navItems.length > 0 && (
                            <nav className="hidden items-center gap-1 md:flex" aria-label={t('common.primary_navigation')}>
                                {navItems.map((item) => {
                                    const active = url === item.href || url.startsWith(`${item.href}/`);
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            aria-current={active ? 'page' : undefined}
                                            className={cn(
                                                'rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                                                active ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                                            )}
                                        >
                                            {item.label}
                                        </Link>
                                    );
                                })}
                            </nav>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        {user && <span className="hidden text-sm font-medium text-slate-700 sm:block">{user.name}</span>}
                        <LocaleSwitcher className="hidden sm:inline-flex" />
                        {navItems.length > 0 && (
                            <button
                                ref={toggleRef}
                                type="button"
                                className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:hidden"
                                aria-expanded={open}
                                aria-controls="mobile-nav"
                                aria-label={t('nav.toggle_navigation')}
                                onClick={() => setOpen((v) => !v)}
                            >
                                {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
                            </button>
                        )}
                    </div>
                </div>
                {open && navItems.length > 0 && (
                    <nav id="mobile-nav" className="border-t border-slate-200 bg-white px-4 py-3 md:hidden" aria-label={t('nav.mobile_navigation')}>
                        <div className="flex flex-col gap-1">
                            {navItems.map((item) => {
                                const active = url === item.href || url.startsWith(`${item.href}/`);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        aria-current={active ? 'page' : undefined}
                                        onClick={() => setOpen(false)}
                                        className={cn(
                                            'rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                                            active ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-100',
                                        )}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </div>
                    </nav>
                )}
            </header>
            <main id="main-content" className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {children}
            </main>
        </div>
    );
}

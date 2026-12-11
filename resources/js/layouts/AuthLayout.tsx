import { Link } from "@inertiajs/react";
import type { ReactNode } from "react";
import { BrandLogo } from "../components/BrandLogo";
import { LocaleSwitcher } from "../components/shared/locale-switcher";
import { useTranslation } from "../lib/i18n";

type AuthLayoutProps = {
    children: ReactNode;
    title: string;
    description: string;
};

export default function AuthLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { t } = useTranslation();
    return (
        <div className="min-h-screen bg-slate-950 text-white lg:grid lg:grid-cols-[0.9fr_1.1fr]">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-blue-700 focus:ring-2 focus:ring-blue-500"
            >
                {t("nav.skip_to_content")}
            </a>
            <aside className="relative hidden overflow-hidden p-10 lg:flex lg:flex-col lg:justify-between">
                <div aria-hidden="true" className="absolute -left-40 top-24 size-[30rem] rounded-full bg-blue-600/20 blur-3xl" />
                <BrandLogo variant="dark" className="relative z-10" />
                <div className="relative z-10 max-w-md">
                    <p className="text-sm font-black uppercase tracking-[0.25em] text-blue-300">
                        Learn. Build. Innovate.
                    </p>
                    <p className="mt-5 text-5xl font-black leading-tight">
                        Your next chapter in technology starts here.
                    </p>
                    <p className="mt-6 leading-7 text-slate-400">
                        Join a community learning practical skills and building
                        meaningful digital products for Myanmar and beyond.
                    </p>
                </div>
                <p className="relative z-10 text-sm text-slate-400">
                    Technology · Education · Innovation
                </p>
            </aside>
            <main id="main-content" className="flex min-h-screen flex-col px-6 py-8 sm:px-10 lg:justify-center lg:px-20">
                <div className="mx-auto w-full max-w-md">
                    <div className="mb-12 flex items-center justify-between gap-3">
                        <div className="lg:hidden">
                            <BrandLogo />
                        </div>
                        <LocaleSwitcher className="ml-auto border-slate-700 bg-slate-900 [&_button:not([aria-pressed='true'])]:text-slate-300" />
                    </div>
                    <p className="text-sm font-black uppercase tracking-[0.2em] text-blue-400">
                        Codexa MM
                    </p>
                    <h1 className="mt-3 text-3xl font-black tracking-tight">
                        {title}
                    </h1>
                    <p className="mt-3 leading-7 text-slate-400">
                        {description}
                    </p>
                    <div className="mt-8">{children}</div>
                    <Link
                        href="/"
                        className="mt-10 inline-block rounded text-sm font-semibold text-slate-400 transition hover:text-white"
                    >
                        ← {t("auth.back_to_homepage")}
                    </Link>
                </div>
            </main>
        </div>
    );
}

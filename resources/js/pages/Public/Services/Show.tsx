import { Head, Link } from "@inertiajs/react";
import { ArrowLeft, CheckCircle2, MessageCircle } from "lucide-react";
import { PublicLayout } from "@/components/shared/public-layout";

type Service = {
    title: string;
    description: string;
    features?: string[];
    category?: { name: string };
};

export default function Show({ service }: { service: Service }) {
    return (
        <PublicLayout>
            <Head title={service.title} />
            <div className="bg-slate-50 text-slate-950">
                <section className="bg-slate-950 text-white">
                    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
                        <Link
                            href="/services"
                            className="inline-flex items-center gap-2 text-sm font-bold text-blue-300 hover:text-white"
                        >
                            <ArrowLeft size={16} aria-hidden="true" /> All solutions
                        </Link>
                        <div className="mt-12 max-w-4xl">
                            <p className="text-sm font-black uppercase tracking-[0.22em] text-blue-300">
                                {service.category?.name}
                            </p>
                            <h1 className="mt-4 text-5xl font-black leading-tight tracking-tight sm:text-6xl">
                                {service.title}
                            </h1>
                            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
                                {service.description}
                            </p>
                        </div>
                    </div>
                </section>
                <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 lg:grid-cols-[1fr_360px] lg:px-8">
                    <section className="rounded-3xl border border-slate-200 bg-white p-7">
                        <h2 className="text-2xl font-black">How we can help</h2>
                        <div className="mt-7 space-y-5">
                            {(service.features ?? []).map((feature) => (
                                <div
                                    key={feature}
                                    className="flex gap-3 text-lg text-slate-600"
                                >
                                    <CheckCircle2
                                        aria-hidden="true"
                                        className="mt-1 shrink-0 text-blue-600"
                                        size={20}
                                    />
                                    <span>{feature}</span>
                                </div>
                            ))}
                        </div>
                    </section>
                    <aside className="h-fit rounded-3xl bg-white p-7 shadow-xl shadow-slate-200/60 ring-1 ring-slate-200 lg:sticky lg:top-6">
                        <div className="grid size-12 place-items-center rounded-2xl bg-blue-50 text-blue-600">
                            <MessageCircle size={23} aria-hidden="true" />
                        </div>
                        <h2 className="mt-6 text-2xl font-black">
                            Have a project in mind?
                        </h2>
                        <p className="mt-3 leading-7 text-slate-600">
                            Tell us what you are building. We’ll listen first,
                            then help you find the right next step.
                        </p>
                        <Link
                            href="/contact"
                            className="mt-6 block rounded-xl bg-blue-600 px-5 py-3.5 text-center font-bold text-white transition hover:bg-blue-700"
                        >
                            Start a conversation
                        </Link>
                    </aside>
                </div>
            </div>
        </PublicLayout>
    );
}

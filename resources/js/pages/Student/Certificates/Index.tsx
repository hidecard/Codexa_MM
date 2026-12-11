import { Head, Link } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate } from '@/lib/format';
import { Award, ExternalLink, FileBadge } from 'lucide-react';
import { Pager, type Paged } from '@/components/shared/pager';
import { useTranslation } from '@/lib/i18n';

type Certificate = {
    id: number;
    certificate_number: string;
    issued_at?: string | null;
    course?: { title: string; slug: string } | null;
    verification_code?: string | null;
};

export default function Index({ certificates }: { certificates?: Paged<Certificate> }) {
    const { t: tp } = useTranslation();
    const rows = certificates?.data ?? [];
    return (
        <LmsShell title={tp('portal.certificates')} nav="student">
            <Head title="Certificates" />
            <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">{tp('portal.certificates')}</h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {tp('page.certificates_from_completed', { count: certificates?.total ?? rows.length })}
                </p>
            </div>

            {rows.length === 0 ? (
                <EmptyState
                    className="mt-8"
                    icon={<FileBadge className="size-10" />}
                    title={tp('page.no_certificates_yet')}
                    description={tp('page.certificate_empty_hint')}
                    action={
                        <Link
                            href="/student/my-courses"
                            className="inline-flex rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            {tp('page.view_courses')}
                        </Link>
                    }
                />
            ) : (
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                    {rows.map((c) => (
                        <article key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-start gap-3">
                                <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300">
                                    <Award className="size-6" />
                                </div>
                                <div className="min-w-0">
                                    <h2 className="text-lg font-extrabold leading-snug text-slate-900 dark:text-white">
                                        {c.course?.title ?? tp('page.certificate')}
                                    </h2>
                                    <p className="mt-1 font-mono text-sm text-slate-600 dark:text-slate-300">{c.certificate_number}</p>
                                    {c.issued_at && (
                                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                            {tp('page.issued_at_label', { date: formatDate(c.issued_at) })}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                                <Link
                                    href={`/student/certificates/${c.id}`}
                                    className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-3 py-2 text-sm font-bold text-white hover:bg-teal-600 dark:bg-teal-600 dark:hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                >
                                    {tp('page.view_certificate')}
                                </Link>
                                <a
                                    href={`/student/certificates/${c.id}/print`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                >
                                    {tp('page.print')} <span className="sr-only"> {tp('common.opens_in_new_tab')}</span>
                                </a>
                                {c.course?.slug && (
                                    <Link
                                        href={`/courses/${c.course.slug}`}
                                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        {tp('page.course')}
                                    </Link>
                                )}
                                {c.verification_code && (
                                    <Link
                                        href={`/verify/${c.verification_code}`}
                                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        <ExternalLink className="size-4" /> {tp('page.approve')}
                                    </Link>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}
            {certificates && <Pager page={certificates} />}
        </LmsShell>
    );
}

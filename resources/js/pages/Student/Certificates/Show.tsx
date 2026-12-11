import { Head, Link, usePage } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { formatDate } from '@/lib/format';
import { Award, ChevronLeft, Download, ExternalLink, ShieldCheck } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

type Certificate = {
    id: number;
    certificate_number: string;
    issued_at?: string | null;
    course?: { title: string; slug: string } | null;
    verification_code?: string | null;
    student_name?: string | null;
};

type Props = { certificate?: Certificate | null };

export default function Show({ certificate = null }: Props) {
    const { t: tp } = useTranslation();
    const { auth } = usePage<{ auth?: { user?: { name?: string | null } } }>().props;
    const studentName = certificate?.student_name ?? auth?.user?.name ?? tp('page.student');

    if (!certificate) {
        return (
            <LmsShell title={tp('page.certificate')} nav="student">
                <Head title="Certificate" />
                <p className="text-slate-500 dark:text-slate-400">{tp('page.certificate_not_found')}</p>
                <Link
                    href="/student/certificates"
                    className="mt-4 inline-block text-sm font-bold text-teal-600 dark:text-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                >
                    {tp('page.back_to_certificates')}
                </Link>
            </LmsShell>
        );
    }

    return (
        <LmsShell title={tp('page.certificate')} nav="student">
            <Head title={tp('page.certificate_head_title', { title: certificate.course?.title ?? certificate.certificate_number })} />
            <Link
                href="/student/certificates"
                className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-teal-700 dark:hover:text-teal-200 dark:text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
                <ChevronLeft className="size-4" /> {tp('page.all_certificates')}
            </Link>

            <div className="mt-6 overflow-hidden rounded-3xl border-4 border-double border-amber-300 bg-white p-8 text-center shadow-sm dark:border-amber-700 dark:bg-slate-900 sm:p-12">
                <p className="text-xs font-bold uppercase tracking-[0.3em] text-teal-600 dark:text-teal-300">Codexa MM</p>
                <Award className="mx-auto mt-4 size-14 text-amber-500" />
                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    {tp('page.certificate_of_completion')}
                </h1>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Certificate of Completion</p>
                <p className="mt-8 text-sm text-slate-500 dark:text-slate-400">{tp('page.certificate_awarded_to')}</p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{studentName}</p>
                <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">{tp('page.certificate_completed_course')}</p>
                <p className="mt-2 text-xl font-extrabold text-teal-700 dark:text-teal-400">{certificate.course?.title ?? '—'}</p>
                <div className="mx-auto mt-8 flex max-w-md flex-wrap items-center justify-center gap-x-8 gap-y-2 border-t border-slate-200 pt-6 text-sm dark:border-slate-700">
                    <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{tp('page.certificate_number_label')}</p>
                        <p className="font-mono font-bold text-slate-900 dark:text-white">{certificate.certificate_number}</p>
                    </div>
                    {certificate.issued_at && (
                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{tp('page.issued_date_label')}</p>
                            <p className="font-bold text-slate-900 dark:text-white">{formatDate(certificate.issued_at)}</p>
                        </div>
                    )}
                    {certificate.verification_code && (
                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{tp('page.verification_code_label')}</p>
                            <p className="font-mono font-bold text-slate-900 dark:text-white">{certificate.verification_code}</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
                {certificate.verification_code && (
                    <Link
                        href={`/verify/${certificate.verification_code}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                        <ShieldCheck className="size-4" /> {tp('page.public_verification_page')}
                    </Link>
                )}
                <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                >
                    <Download className="size-4" /> {tp('page.print_save_certificate')}
                </button>
                <a
                    href={`/student/certificates/${certificate.id}/print`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                >
                    <ExternalLink className="size-4" /> {tp('page.open_print_page')} <span className="sr-only"> {tp('common.opens_in_new_tab')}</span>
                </a>
                {certificate.course?.slug && (
                    <Link
                        href={`/courses/${certificate.course.slug}`}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                        <ExternalLink className="size-4" /> {tp('page.view_course')}
                    </Link>
                )}
            </div>
        </LmsShell>
    );
}

import { useState, type FormEvent } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Download, FileUp, Upload } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { SectionCard } from '@/components/lms/section-card';
import { LmsCard, PageIntro, Pill, btnAccentCls, btnGhostCls, inkCls, labelCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type PreviewRow = { line: number; title: string; category: string; price: number; level: string };

type Preview = {
    token: string;
    filename: string;
    total_rows: number;
    valid_rows: number;
    errors: string[];
    sample: PreviewRow[];
};

type ImportResult = { created: number; skipped: number; failed?: number; errors: string[]; date: string };

type HistoryRow = {
    id: number;
    filename: string;
    status: 'completed' | 'partial' | 'failed';
    rows_total: number;
    rows_imported: number;
    rows_skipped: number;
    rows_failed: number;
    errors: string[];
    imported_by: string;
    date: string;
};

type Props = { preview?: Preview | null; result?: ImportResult | null; history?: HistoryRow[] };

const HISTORY_STATUS: Record<HistoryRow['status'], { tone: 'teal' | 'amber' | 'rose'; labelKey: TranslationKey }> = {
    completed: { tone: 'teal', labelKey: 'page.completed' },
    partial: { tone: 'amber', labelKey: 'page.partial_status' },
    failed: { tone: 'rose', labelKey: 'page.failed_status' },
};

const SAMPLE_CSV =
    'title,category,price,level\nReact Hooks Masterclass,Web Development,95000,intermediate\nPython Data Analysis,Programming,110000,beginner\nFigma for Beginners,Design,40000,beginner\n';

export default function Index({ preview = null, result = null, history = [] }: Props) {
    const { t: tp } = useTranslation();
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');
    const [dismissedPreview, setDismissedPreview] = useState(false);
    const form = useForm({ file: null as File | null });

    const showPreview = preview && !dismissedPreview;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (!form.data.file) return;
        setError('');
        setDismissedPreview(false);
        form.post('/admin/academy/import/preview', {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => setNotice(tp('page.csv_read_notice')),
            onError: (errs) => setError((errs.file as string) ?? tp('page.file_upload_failed')),
        });
    };

    const confirm = () => {
        if (!preview) return;
        router.post(
            '/admin/academy/import/confirm',
            { token: preview.token },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setNotice(tp('page.imported_notice'));
                    setDismissedPreview(true);
                },
                onError: (errs) => setError((errs.file as string) ?? tp('page.import_failed')),
            },
        );
    };

    const downloadSample = () => {
        const url = URL.createObjectURL(new Blob([SAMPLE_CSV], { type: 'text/csv' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = 'courses-sample.csv';
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <LmsShell title="Bulk Import" nav="admin">
            <Head title="Bulk Import" />
            <PageIntro eyebrow="ADMIN" title="Bulk Import" description={tp('page.admin_import_intro')} />

            {notice && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200"
                >
                    {notice}
                </div>
            )}
            {error && (
                <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
                    {error}
                </div>
            )}

            <div className="mt-6 grid items-start gap-5 xl:grid-cols-2">
                <LmsCard className="p-5 sm:p-6">
                    <h2 className={`flex items-center gap-2 text-[1.05rem] font-extrabold ${inkCls}`}>
                        <FileUp className="size-5" /> {tp('page.import_courses')}
                    </h2>
                    <form onSubmit={submit} className="mt-4 grid gap-4">
                        <div>
                            <label htmlFor="admin-academy-import-1" className={labelCls}>
                                {tp('page.csv_file_max')}
                            </label>
                            <input
                                id="admin-academy-import-1"
                                type="file"
                                accept=".csv,.txt"
                                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 file:mr-3 file:rounded-lg file:border-0 file:bg-teal-600 file:px-3 file:py-1.5 file:text-sm file:font-bold file:text-white dark:border-[#1e2c52] dark:bg-[#070d1f] dark:text-[#e9eefb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                onChange={(e) => form.setData('file', e.target.files?.[0] ?? null)}
                                required
                            />
                            {form.errors.file && (
                                <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                                    {form.errors.file}
                                </p>
                            )}
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                            <button type="submit" className={btnAccentCls} disabled={form.processing || !form.data.file}>
                                <Upload className="size-4" /> {tp('page.upload_and_preview')}
                            </button>
                            <button type="button" className={btnGhostCls} onClick={downloadSample}>
                                <Download className="size-4" /> {tp('page.download_sample_csv')}
                            </button>
                        </div>
                        <p className={`text-[.8rem] leading-relaxed ${mutedCls}`}>{tp('page.import_columns_hint')}</p>
                    </form>

                    {showPreview && (
                        <div className="mt-5 rounded-xl border border-slate-100 p-4 dark:border-[#18264a]">
                            <div className="flex flex-wrap items-center gap-2">
                                <p className={`text-[.92rem] font-extrabold ${inkCls}`}>{tp('page.preview_label', { filename: preview.filename })}</p>
                                <Pill tone="teal">{tp('page.rows_ok_count', { count: preview.valid_rows })}</Pill>
                                <Pill tone="slate">{tp('page.rows_total_count', { count: preview.total_rows })}</Pill>
                                {preview.errors.length > 0 && <Pill tone="amber">{tp('page.errors_count', { count: preview.errors.length })}</Pill>}
                            </div>
                            {preview.sample.length > 0 && (
                                <div className="mt-3 overflow-x-auto">
                                    <table className="w-full text-left text-[.8rem]">
                                        <caption className="sr-only">{tp('page.preview_sample_rows')}</caption>
                                        <thead>
                                            <tr className={mutedCls}>
                                                <th scope="col" className="py-1 pr-3 font-bold">
                                                    {tp('page.title')}
                                                </th>
                                                <th scope="col" className="py-1 pr-3 font-bold">
                                                    Category
                                                </th>
                                                <th scope="col" className="py-1 pr-3 font-bold">
                                                    {tp('page.price_label')}
                                                </th>
                                                <th scope="col" className="py-1 font-bold">
                                                    Level
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {preview.sample.map((r) => (
                                                <tr key={r.line} className={inkCls}>
                                                    <td className="py-1 pr-3 font-semibold">{r.title || tp('page.no_title')}</td>
                                                    <td className="py-1 pr-3">{r.category || 'General'}</td>
                                                    <td className="py-1 pr-3">{r.price.toLocaleString()}</td>
                                                    <td className="py-1">{r.level}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                            {preview.errors.length > 0 && (
                                <ul className="mt-2 space-y-1">
                                    {preview.errors.map((err, i) => (
                                        <li key={i} className="text-[.8rem] text-rose-600">
                                            {err}
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <div className="mt-4 flex flex-wrap gap-2.5">
                                <button type="button" className={btnAccentCls} onClick={confirm} disabled={preview.valid_rows === 0}>
                                    <Upload className="size-4" /> {tp('page.confirm_import_courses', { count: preview.valid_rows })}
                                </button>
                                <button type="button" className={btnGhostCls} onClick={() => setDismissedPreview(true)}>
                                    {tp('common.cancel')}
                                </button>
                            </div>
                        </div>
                    )}
                </LmsCard>

                <SectionCard title={tp('page.import_result')}>
                    {result ? (
                        <div className="rounded-xl border border-slate-100 p-4 dark:border-[#18264a]">
                            <div className="flex flex-wrap items-center gap-2">
                                <p className={`text-[.92rem] font-extrabold ${inkCls}`}>{tp('page.courses')}</p>
                                <Pill tone="teal">{tp('page.succeeded_count', { count: result.created })}</Pill>
                                {result.skipped > 0 && <Pill tone="amber">{tp('page.skipped_count', { count: result.skipped })}</Pill>}
                                {(result.failed ?? 0) > 0 && <Pill tone="rose">{tp('page.failed_count', { count: result.failed ?? 0 })}</Pill>}
                                <span className={`ml-auto text-[.76rem] font-semibold ${mutedCls}`}>{result.date}</span>
                            </div>
                            {result.errors.length > 0 && (
                                <ul className="mt-2 space-y-1">
                                    {result.errors.map((err, i) => (
                                        <li key={i} className="text-[.8rem] text-rose-600">
                                            {err}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    ) : (
                        <p className={`text-sm ${mutedCls}`}>{tp('page.no_import_result_yet')}</p>
                    )}
                </SectionCard>
            </div>

            <div className="mt-5">
                <SectionCard title={tp('page.import_history_count', { count: history.length })}>
                    {history.length === 0 ? (
                        <p className={`text-sm ${mutedCls}`}>{tp('page.no_import_history_yet')}</p>
                    ) : (
                        <div className="space-y-3">
                            {history.map((h) => (
                                <div key={h.id} className="rounded-xl border border-slate-100 p-4 dark:border-[#18264a]">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className={`text-[.92rem] font-extrabold ${inkCls}`}>{h.filename}</p>
                                        <Pill tone={HISTORY_STATUS[h.status].tone}>{tp(HISTORY_STATUS[h.status].labelKey)}</Pill>
                                        <span className={`ml-auto text-[.76rem] font-semibold ${mutedCls}`}>
                                            {h.imported_by ? `${h.imported_by} · ` : ''}
                                            {h.date}
                                        </span>
                                    </div>
                                    <p className={`mt-1.5 text-[.8rem] font-semibold ${mutedCls}`}>
                                        {tp('page.import_history_meta', {
                                            total: h.rows_total,
                                            imported: h.rows_imported,
                                            skipped: h.rows_skipped,
                                            failed: h.rows_failed,
                                        })}
                                    </p>
                                    {h.errors.length > 0 && (
                                        <ul className="mt-2 space-y-1">
                                            {h.errors.slice(0, 3).map((err, i) => (
                                                <li key={i} className="text-[.8rem] text-rose-600">
                                                    {err}
                                                </li>
                                            ))}
                                            {h.errors.length > 3 && (
                                                <li className={`text-[.8rem] ${mutedCls}`}>{tp('page.more_errors_count', { count: h.errors.length - 3 })}</li>
                                            )}
                                        </ul>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </SectionCard>
            </div>
        </LmsShell>
    );
}

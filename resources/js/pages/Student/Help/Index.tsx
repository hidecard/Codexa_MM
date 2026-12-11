import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { ChevronDown, HelpCircle, LifeBuoy, MessageCircle, Send } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

type Faq = { q: string; a: string; category?: string | null };
type Props = { faqs: Faq[]; supportId?: number | null };

const TOPICS = ['ငွေပေးချေမှု ပြဿနာ', 'နည်းပညာ ပြဿနာ', 'လက်မှတ် ပြဿနာ', 'အကောင့် ပြဿနာ', 'အခြား'];

export default function Index({ faqs, supportId }: Props) {
    const { t: tp } = useTranslation();
    const list = faqs;
    const [open, setOpen] = useState<number | null>(0);
    const [topic, setTopic] = useState(TOPICS[0]);
    const [course, setCourse] = useState('');
    const [msg, setMsg] = useState('');
    const [sent, setSent] = useState(false);
    const [sending, setSending] = useState(false);

    const submitTicket = () => {
        if (!msg.trim() || !supportId) return;
        setSending(true);
        const body = `[${topic}]${course.trim() ? ` · ${tp('page.course_prefix_label', { course: course.trim() })}` : ''}\n${msg.trim()}`;
        router.post(
            '/student/messages',
            { recipient_id: supportId, body },
            {
                preserveScroll: true,
                onSuccess: () => setSent(true),
                onFinish: () => setSending(false),
            },
        );
    };

    return (
        <LmsShell title={tp('page.help_faq')} nav="student">
            <Head title="Help & FAQ" />
            <div>
                <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                    <HelpCircle className="size-7 text-teal-600 dark:text-teal-300" /> {tp('page.help_faq')}
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tp('page.help_faq_intro')}</p>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-5">
                <div className="lg:col-span-3">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{tp('page.frequently_asked_questions')}</h2>
                    {list.length === 0 ? (
                        <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
                            {tp('page.no_faq_yet')}
                        </p>
                    ) : (
                        <div className="mt-4 flex flex-col gap-3">
                            {list.map((f, i) => (
                                <div key={f.q} className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                                    <button
                                        aria-expanded={open === i}
                                        onClick={() => setOpen((o) => (o === i ? null : i))}
                                        className="flex w-full items-center gap-3 p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        <span className="min-w-0 flex-1 font-extrabold leading-snug text-slate-900 dark:text-white">{f.q}</span>
                                        <ChevronDown
                                            className={`size-5 shrink-0 text-slate-500 dark:text-slate-400 transition-transform ${open === i ? 'rotate-180' : ''}`}
                                        />
                                    </button>
                                    {open === i && (
                                        <div className="px-5 pb-5">
                                            <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">{f.a}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="lg:col-span-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-24">
                        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                            <LifeBuoy className="size-5 text-teal-600 dark:text-teal-300" /> {tp('page.contact_support')}
                        </h2>
                        {sent ? (
                            <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm leading-6 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-200">
                                <p className="font-extrabold">{tp('page.request_received')}</p>
                                <p className="mt-1">{tp('page.support_reply_hint')}</p>
                                <Link
                                    href="/student/messages"
                                    className="mt-3 inline-flex items-center gap-2 font-bold text-teal-700 dark:text-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                >
                                    <MessageCircle className="size-4" /> {tp('page.go_to_messages')}
                                </Link>
                            </div>
                        ) : (
                            <div className="mt-4 space-y-3">
                                <label className="block">
                                    <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{tp('page.issue_category')}</span>
                                    <select
                                        value={topic}
                                        onChange={(e) => setTopic(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    >
                                        {TOPICS.map((t) => (
                                            <option key={t} value={t}>
                                                {t}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label className="block">
                                    <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                                        {tp('page.related_course_optional')}
                                    </span>
                                    <input
                                        value={course}
                                        onChange={(e) => setCourse(e.target.value)}
                                        placeholder={tp('page.example_course_placeholder')}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                </label>
                                <label className="block">
                                    <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{tp('page.issue_details')}</span>
                                    <textarea
                                        value={msg}
                                        onChange={(e) => setMsg(e.target.value)}
                                        rows={5}
                                        placeholder={tp('page.describe_issue_placeholder')}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                </label>
                                <button
                                    onClick={submitTicket}
                                    disabled={!msg.trim() || !supportId || sending}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                >
                                    <Send className="size-4" /> {sending ? tp('page.sending_label') : tp('page.send_request')}
                                </button>
                                {!supportId && <p className="text-xs text-rose-500">{tp('page.support_account_unavailable')}</p>}
                                <p className="text-xs text-slate-500 dark:text-slate-400">{tp('page.response_time_hint')}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </LmsShell>
    );
}

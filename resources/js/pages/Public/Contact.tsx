import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { PublicLayout } from '@/components/shared/public-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Clock3, Mail, MapPin, Phone } from 'lucide-react';
import type { FormEvent } from 'react';
import { useTranslation } from '@/lib/i18n';

type Flash = { flash?: { success?: string } };

const topics = [
    { value: 'သင်တန်း အကြောင်း မေးမြန်းရန်', labelKey: 'page.public_topic_course_question' },
    { value: 'ငွေပေးချေမှု ပြဿနာ', labelKey: 'page.public_topic_payment_problem' },
    { value: 'နည်းပညာ ပြဿနာ', labelKey: 'page.public_topic_technical_problem' },
    { value: 'အဖွဲ့လိုက် / ကုမ္ပဏီ သင်တန်း', labelKey: 'page.public_topic_team_course' },
    { value: 'အကြံပြုချက်', labelKey: 'page.public_topic_suggestion' },
    { value: 'အခြား', labelKey: 'page.public_topic_other' },
] as const;

export default function Contact() {
    const { t: tp } = useTranslation();
    const { props } = usePage<Flash>();
    const form = useForm({ name: '', email: '', phone: '', subject: '', message: '', website: '' });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/contact', { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <PublicLayout>
            <Head title={tp('page.contact')} />
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{tp('page.contact')}</h1>
                <p className="mt-1 max-w-2xl text-sm text-[#5a6a8a] dark:text-[#97a6c6]">{tp('page.contact_intro')}</p>

                <div className="mt-8 grid gap-4 sm:grid-cols-3">
                    <Card>
                        <CardContent className="flex items-start gap-4 p-5">
                            <span className="grid size-11 flex-none place-items-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-300">
                                <Mail className="size-5" />
                            </span>
                            <div>
                                <h2 className="font-extrabold">Email</h2>
                                <a href="mailto:support@codexamm.com" className="mt-0.5 block text-sm font-semibold text-teal-700 dark:text-teal-300">
                                    support@codexamm.com
                                </a>
                                <p className="mt-1 text-xs leading-relaxed text-[#5a6a8a] dark:text-[#97a6c6]">{tp('page.reply_within_24h')}</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="flex items-start gap-4 p-5">
                            <span className="grid size-11 flex-none place-items-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-300">
                                <Phone className="size-5" />
                            </span>
                            <div>
                                <h2 className="font-extrabold">{tp('page.phone_viber')}</h2>
                                <a href="tel:+959771234567" className="mt-0.5 block text-sm font-semibold text-teal-700 dark:text-teal-300">
                                    09 771 234 567
                                </a>
                                <p className="mt-1 flex items-center gap-1 text-xs leading-relaxed text-[#5a6a8a] dark:text-[#97a6c6]">
                                    <Clock3 className="size-3.5" /> {tp('page.office_hours')}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="flex items-start gap-4 p-5">
                            <span className="grid size-11 flex-none place-items-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-300">
                                <MapPin className="size-5" />
                            </span>
                            <div>
                                <h2 className="font-extrabold">{tp('page.office_address_label')}</h2>
                                <p className="mt-0.5 text-sm font-semibold">အမှတ် ၁၂၃၊ ပြည်လမ်း၊ ကမာရွတ် မြို့နယ်၊ ရန်ကုန်</p>
                                <p className="mt-1 text-xs leading-relaxed text-[#5a6a8a] dark:text-[#97a6c6]">{tp('page.book_appointment')}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="mt-8 grid gap-8 lg:grid-cols-2">
                    <Card>
                        <CardContent className="p-6 sm:p-8">
                            <h2 className="text-xl font-extrabold">{tp('page.send_message')}</h2>
                            {props.flash?.success && (
                                <div
                                    className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200"
                                    role="status"
                                >
                                    {props.flash.success}
                                </div>
                            )}
                            <form className="mt-5 space-y-5" onSubmit={submit} aria-label="Contact form">
                                <input
                                    type="text"
                                    name="website"
                                    value={form.data.website}
                                    onChange={(e) => form.setData('website', e.target.value)}
                                    tabIndex={-1}
                                    autoComplete="off"
                                    aria-hidden="true"
                                    className="absolute -left-[9999px] h-px w-px overflow-hidden"
                                />
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <Input
                                        label={tp('page.name')}
                                        name="name"
                                        autoComplete="name"
                                        required
                                        value={form.data.name}
                                        onChange={(e) => form.setData('name', e.target.value)}
                                        error={form.errors.name}
                                    />
                                    <Input
                                        label="Email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        required
                                        value={form.data.email}
                                        onChange={(e) => form.setData('email', e.target.value)}
                                        error={form.errors.email}
                                    />
                                </div>
                                <Input
                                    label={tp('page.phone_optional')}
                                    name="phone"
                                    autoComplete="tel"
                                    value={form.data.phone}
                                    onChange={(e) => form.setData('phone', e.target.value)}
                                    error={form.errors.phone}
                                />
                                <div>
                                    <label htmlFor="topic" className="mb-1.5 block text-sm font-medium">
                                        {tp('page.subject_category')}
                                    </label>
                                    <select
                                        id="topic"
                                        value={topics.some((t) => t.value === form.data.subject) ? form.data.subject : ''}
                                        onChange={(e) => form.setData('subject', e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-700 dark:bg-slate-900"
                                    >
                                        <option value="">{tp('page.choose')}</option>
                                        {topics.map((t) => (
                                            <option key={t.value} value={t.value}>
                                                {tp(t.labelKey)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <Input
                                    label={tp('page.title')}
                                    name="subject"
                                    required
                                    value={form.data.subject}
                                    onChange={(e) => form.setData('subject', e.target.value)}
                                    error={form.errors.subject}
                                />
                                <div>
                                    <label htmlFor="message" className="mb-1.5 block text-sm font-medium">
                                        Message
                                    </label>
                                    <textarea
                                        id="message"
                                        name="message"
                                        required
                                        rows={5}
                                        value={form.data.message}
                                        onChange={(e) => form.setData('message', e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-700 dark:bg-slate-900"
                                        placeholder={tp('page.message_placeholder')}
                                        aria-invalid={Boolean(form.errors.message)}
                                    />
                                    {form.errors.message && <p className="mt-1.5 text-sm text-rose-600">{form.errors.message}</p>}
                                </div>
                                <Button type="submit" disabled={form.processing}>
                                    {form.processing ? tp('page.sending') : tp('page.send_message')}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                    <div className="space-y-6">
                        <Card>
                            <CardContent className="p-6">
                                <h2 className="font-extrabold">{tp('page.quick_help')}</h2>
                                <p className="mt-2 text-sm leading-relaxed text-[#5a6a8a] dark:text-[#97a6c6]">
                                    အကောင့် ဝင်မရတာ၊ video ကြည့်မရတာ စတဲ့ အရေးပေါ် ကိစ္စတွေအတွက် Help page က Support Ticket က ပိုမြန်ပါတယ်။ ပို့လိုက်တဲ့ message တွေက Admin ဘက် Support
                                    Tickets ထဲ ရောက်သွားပြီး အဖွဲ့က အဲဒီကနေ ပြန်ကြားပေးပါတယ်။
                                </p>
                                <div className="mt-4 flex flex-wrap gap-3">
                                    <Link href="/faq" className="text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-300">
                                        {tp('page.help_faq_link')}
                                    </Link>
                                    <Link href="/student/messages" className="text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-300">
                                        {tp('page.message_instructor_link')}
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-6">
                                <h2 className="font-extrabold">{tp('page.view_courses')}</h2>
                                <p className="mt-2 text-sm text-[#5a6a8a] dark:text-[#97a6c6]">{tp('page.ready_to_enroll')}</p>
                                <div className="mt-4 flex flex-wrap gap-3">
                                    <Link href="/courses" className="text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-300">
                                        {tp('page.view_courses_arrow')}
                                    </Link>
                                    <Link href="/services" className="text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-300">
                                        {tp('page.services_arrow')}
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}

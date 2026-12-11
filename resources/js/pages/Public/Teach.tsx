import { useState, type FormEvent } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { BarChart3, GraduationCap, Users, Wallet } from 'lucide-react';
import { PublicLayout } from '@/components/shared/public-layout';
import { SectionCard } from '@/components/lms/section-card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LmsCard, PageIntro, btnAccentCls, btnGhostCls, inkCls, inputCls, labelCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { useTranslation } from '@/lib/i18n';

type Application = { id: number; status: string; expertise: string; admin_note: string | null; created_at: string | null };
type PageProps = { auth?: { user?: { id: number; name: string; email: string; roles?: string[] } | null } };

export default function Teach({ application }: { application?: Application | null }) {
    const { t: tp } = useTranslation();
    const { props } = usePage<PageProps>();
    const user = props.auth?.user ?? null;
    const [students, setStudents] = useState(120);
    const [submitted, setSubmitted] = useState(false);
    const [field, setField] = useState('');
    const [experience, setExperience] = useState('အတွေ့အကြုံ 3–4 နှစ်');
    const [about, setAbout] = useState('');
    const [portfolio, setPortfolio] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const estimated = students * 65000 * 0.5;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        router.post(
            '/teach/apply',
            {
                bio: about,
                expertise: field,
                experience,
                portfolio_links: portfolio.trim() ? [portfolio.trim()] : [],
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setErrors({});
                    setSubmitted(true);
                },
                onError: (errs) => setErrors(errs as Record<string, string>),
                onFinish: () => setProcessing(false),
            },
        );
    };

    return (
        <PublicLayout>
            <Head title={tp('page.public_teach_title')} />
            <PageIntro
                eyebrow="INSTRUCTOR"
                title={tp('page.public_teach_heading')}
                description={tp('page.public_teach_intro')}
                actions={
                    <>
                        <a href="#apply-form" className={btnAccentCls}>
                            {tp('page.public_submit_application_action')}
                        </a>
                        <Link href="/instructor/dashboard" className={btnGhostCls}>
                            {tp('page.public_view_instructor_dashboard')}
                        </Link>
                    </>
                }
            />

            <div className="mt-6 grid gap-4 md:grid-cols-3">
                <LmsCard className="p-5">
                    <div className="grid size-11 place-items-center rounded-xl bg-teal-600/10 text-teal-700 dark:text-teal-300">
                        <Wallet className="size-5" />
                    </div>
                    <h3 className={`mt-3 font-extrabold ${inkCls}`}>{tp('page.public_revenue_share_heading')}</h3>
                    <p className={`mt-1 text-sm leading-relaxed ${mutedCls}`}>
                        သင်တန်း တစ်ခု ရောင်းရတိုင်း ဈေးနှုန်းရဲ့ ထက်ဝက်ကို သင် ရပါတယ်။ KBZPay / WavePay / Bank ဖြင့် လစဉ် 5 ရက်နေ့မှာ ပေးချေပါတယ်။
                    </p>
                </LmsCard>
                <LmsCard className="p-5">
                    <div className="grid size-11 place-items-center rounded-xl bg-blue-600/10 text-blue-700 dark:text-blue-300">
                        <Users className="size-5" />
                    </div>
                    <h3 className={`mt-3 font-extrabold ${inkCls}`}>{tp('page.public_thousands_students_heading')}</h3>
                    <p className={`mt-1 text-sm leading-relaxed ${mutedCls}`}>
                        Platform ပေါ်က ကျောင်းသား 4,280+ ဦးထံ သင့်သင်တန်း တိုက်ရိုက် ရောက်ပါတယ်။ Marketing ကို Codexa MM အဖွဲ့က တာဝန်ယူပေးပါတယ်။
                    </p>
                </LmsCard>
                <LmsCard className="p-5">
                    <div className="grid size-11 place-items-center rounded-xl bg-violet-600/10 text-violet-700 dark:text-violet-300">
                        <BarChart3 className="size-5" />
                    </div>
                    <h3 className={`mt-3 font-extrabold ${inkCls}`}>{tp('page.public_full_dashboard_heading')}</h3>
                    <p className={`mt-1 text-sm leading-relaxed ${mutedCls}`}>
                        ရောင်းအား၊ Rating၊ ကျောင်းသား မေးခွန်းတွေကို Instructor Dashboard ကနေ အချိန်နဲ့တပြေးညီ ကြည့်ရှု စီမံနိုင်ပါတယ်။
                    </p>
                </LmsCard>
            </div>

            <SectionCard title={tp('page.public_how_to_start_heading')}>
                <div className="grid gap-5 md:grid-cols-3">
                    {[
                        { n: '1', t: 'လျှောက်လွှာ တင်ပါ', d: 'အောက်က form မှာ သင်ကြားချင်တဲ့ နယ်ပယ်နဲ့ အတွေ့အကြုံကို ဖြည့်ပါ။ Admin အဖွဲ့က ၂ ရက်အတွင်း စစ်ဆေး အကြောင်းပြန်ပါမယ်။' },
                        { n: '2', t: 'သင်တန်း တည်ဆောက်ပါ', d: 'Curriculum Builder နဲ့ အခန်း/သင်ခန်းစာ စီပြီး video တွေ တင်ပါ။ နမူနာ သင်ခန်းစာ တစ်ခုကို အရင် စစ်ဆေးပေးပါတယ်။' },
                        { n: '3', t: 'Publish လုပ်ပြီး ဝင်ငွေ စရပါ', d: 'သင်တန်း live ဖြစ်တာနဲ့ ကျောင်းသားတွေ ဝယ်နိုင်ပါပြီ။ ဝင်ငွေကို Instructor Dashboard မှာ နေ့စဉ် ကြည့်နိုင်ပါတယ်။' },
                    ].map((s) => (
                        <div key={s.n} className="flex gap-3">
                            <span className="grid size-9 flex-none place-items-center rounded-full bg-teal-700 text-sm font-extrabold text-white dark:bg-teal-400 dark:text-teal-950">
                                {s.n}
                            </span>
                            <div>
                                <h3 className={`font-extrabold ${inkCls}`}>{s.t}</h3>
                                <p className={`mt-1 text-sm leading-relaxed ${mutedCls}`}>{s.d}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </SectionCard>

            <LmsCard className="mt-6 p-5 sm:p-6">
                <h2 className={`flex items-center gap-2 text-lg font-extrabold ${inkCls}`}>
                    <GraduationCap className="size-5" /> {tp('page.public_estimate_earnings')}
                </h2>
                <p className={`mt-1 text-sm ${mutedCls}`}>{tp('page.public_estimate_earnings_hint')}</p>
                <div className="mt-5 flex flex-wrap items-center gap-4">
                    <label htmlFor="teach-students" className="sr-only">
                        {tp('page.public_monthly_students_label')}
                    </label>
                    <input
                        id="teach-students"
                        type="range"
                        min={10}
                        max={500}
                        step={10}
                        value={students}
                        onChange={(e) => setStudents(Number(e.target.value))}
                        className="min-w-[200px] flex-1 accent-teal-700"
                    />
                    <span className={`text-sm font-bold ${inkCls}`}>{tp('page.public_students_per_month_line', { count: students })}</span>
                </div>
                <p className={`mt-4 text-xl font-extrabold ${inkCls}`}>
                    {tp('page.public_estimated_monthly_share')}{' '}
                    <span className="text-teal-700 dark:text-teal-300">
                        {estimated.toLocaleString()} {tp('page.public_kyat_suffix')}
                    </span>
                </p>
            </LmsCard>

            <div id="apply-form" className="mt-6 scroll-mt-6">
                <LmsCard className="p-5 sm:p-6">
                    <h2 className={`text-lg font-extrabold ${inkCls}`}>{tp('page.public_application_form_heading')}</h2>
                    {!user ? (
                        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
                            <p className="font-extrabold text-amber-800 dark:text-amber-200">{tp('page.public_login_required_heading')}</p>
                            <p className={`mt-1 text-sm ${mutedCls}`}>{tp('page.public_login_required_hint')}</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                                <Link href="/login" className={btnAccentCls}>
                                    {tp('page.public_login_account_action')}
                                </Link>
                                <Link href="/register" className={btnGhostCls}>
                                    {tp('page.public_create_new_account_action')}
                                </Link>
                            </div>
                        </div>
                    ) : submitted || application?.status === 'pending' ? (
                        <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50 p-4 dark:border-teal-900 dark:bg-teal-950/30">
                            <p className="font-extrabold text-teal-800 dark:text-teal-200">{tp('page.public_application_submitted_heading')}</p>
                            <p className={`mt-1 text-sm ${mutedCls}`}>
                                {tp('page.public_application_review_hint')}
                                {application?.expertise ? tp('page.public_applied_field_suffix', { field: application.expertise }) : ''}
                                {application?.created_at ? tp('page.public_applied_date_suffix', { date: application.created_at }) : ''}
                            </p>
                        </div>
                    ) : application?.status === 'approved' ? (
                        <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50 p-4 dark:border-teal-900 dark:bg-teal-950/30">
                            <p className="font-extrabold text-teal-800 dark:text-teal-200">{tp('page.public_application_approved_heading')}</p>
                            <p className={`mt-1 text-sm ${mutedCls}`}>{tp('page.public_build_course_hint')}</p>
                            <Link href="/instructor/dashboard" className={`${btnAccentCls} mt-3 inline-flex`}>
                                {tp('page.public_to_instructor_dashboard')}
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={submit} className="mt-4 grid gap-5">
                            {application?.status === 'rejected' && (
                                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-900 dark:bg-rose-950/30">
                                    <p className="font-extrabold text-rose-800 dark:text-rose-200">{tp('page.public_application_rejected_heading')}</p>
                                    {application.admin_note && (
                                        <p className={`mt-1 text-sm ${mutedCls}`}>{tp('page.public_admin_note_line', { note: application.admin_note })}</p>
                                    )}
                                </div>
                            )}
                            {errors.application && (
                                <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">
                                    {errors.application}
                                </p>
                            )}
                            <div className="grid gap-5 sm:grid-cols-2">
                                <Input label={tp('page.public_full_name_label')} value={user.name} readOnly />
                                <Input label="Email" type="email" value={user.email} readOnly />
                            </div>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <Input
                                        label={tp('page.public_field_to_teach_label')}
                                        value={field}
                                        onChange={(e) => setField(e.target.value)}
                                        placeholder={tp('page.public_field_placeholder')}
                                        required
                                    />
                                    {errors.expertise && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.expertise}</p>}
                                </div>
                                <div>
                                    <label htmlFor="teach-experience" className={labelCls}>
                                        {tp('page.public_experience_label')}
                                    </label>
                                    <select id="teach-experience" className={inputCls} value={experience} onChange={(e) => setExperience(e.target.value)}>
                                        <option value="အတွေ့အကြုံ 1–2 နှစ်">{tp('page.public_experience_1_2')}</option>
                                        <option value="အတွေ့အကြုံ 3–4 နှစ်">{tp('page.public_experience_3_4')}</option>
                                        <option value="အတွေ့အကြုံ 5 နှစ်">{tp('page.public_experience_5')}</option>
                                        <option value="အတွေ့အကြုံ 6–8 နှစ်">{tp('page.public_experience_6_8')}</option>
                                        <option value="အတွေ့အကြုံ 9 နှစ်အထက်">{tp('page.public_experience_9_plus')}</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label htmlFor="teach-about" className={labelCls}>
                                    {tp('page.public_course_to_teach_label')}
                                </label>
                                <Textarea
                                    id="teach-about"
                                    rows={4}
                                    value={about}
                                    onChange={(e) => setAbout(e.target.value)}
                                    placeholder={tp('page.public_course_to_teach_placeholder')}
                                />
                            </div>
                            <div>
                                <Input
                                    label={tp('page.public_portfolio_link_label')}
                                    value={portfolio}
                                    onChange={(e) => setPortfolio(e.target.value)}
                                    placeholder="https://…"
                                />
                                {errors.portfolio_links && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.portfolio_links}</p>}
                            </div>
                            <div>
                                <button type="submit" className={btnAccentCls} disabled={processing}>
                                    {processing ? tp('page.public_submitting_label') : tp('page.public_submit_application_action')}
                                </button>
                                <p className={`mt-2 text-[.8rem] ${mutedCls}`}>{tp('page.public_application_destination_hint')}</p>
                            </div>
                        </form>
                    )}
                </LmsCard>
            </div>
        </PublicLayout>
    );
}

import { useState, type FormEvent } from 'react';
import { Head, router } from '@inertiajs/react';
import { Download, Save } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { SectionCard } from '@/components/lms/section-card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LmsCard, PageIntro, btnAccentCls, btnGhostCls, inkCls, inputCls, labelCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/lib/i18n';

type TemplateKey = 'welcome' | 'payment' | 'certificate' | 'refund';
type EmailTemplate = { subject: string; body: string };

type SettingsProps = {
    settings: {
        platform_name: string;
        support_email: string;
        instructor_share_pct: number;
        refund_days: number;
        feature_maintenance: boolean;
        feature_signup: boolean;
        feature_live: boolean;
        feature_certificates: boolean;
        feature_community: boolean;
        gateway_kbz: boolean;
        gateway_wave: boolean;
        gateway_cb: boolean;
        gateway_bank: boolean;
    };
    emailTemplates: Record<TemplateKey, EmailTemplate>;
};

const DEFAULT_SETTINGS: SettingsProps['settings'] = {
    platform_name: 'Codexa MM',
    support_email: 'support@codexamm.com',
    instructor_share_pct: 50,
    refund_days: 7,
    feature_maintenance: false,
    feature_signup: true,
    feature_live: true,
    feature_certificates: true,
    feature_community: true,
    gateway_kbz: true,
    gateway_wave: true,
    gateway_cb: true,
    gateway_bank: true,
};

const DEFAULT_TEMPLATES: Record<TemplateKey, EmailTemplate> = {
    welcome: {
        subject: 'Codexa MM သို့ ကြိုဆိုပါတယ်, {{name}}!',
        body: 'မင်္ဂလာပါ {{name}},\n\nCodexa MM မှာ အကောင့် ဖွင့်တာ ကျေးဇူးတင်ပါတယ်။ သင်တန်း တစ်ထောင်ကျော်ထဲက သင့်အတွက် သင့်တော်တာကို စတင် လေ့လာနိုင်ပါပြီ။\n\nLearn · Code · Grow',
    },
    payment: {
        subject: 'ပေးချေမှု အောင်မြင်ပါပြီ — {{course}}',
        body: 'မင်္ဂလာပါ {{name}},\n\n{{course}} သင်တန်းအတွက် {{amount}} ပေးချေမှု အောင်မြင်ပါပြီ။ ယခု ချက်ချင်း သင်ယူလို့ ရပါပြီ။',
    },
    certificate: {
        subject: 'ဂုဏ်ယူပါတယ် — {{course}} လက်မှတ် ရရှိပါပြီ',
        body: 'မင်္ဂလာပါ {{name}},\n\n{{course}} သင်တန်းကို အောင်မြင်စွာ ပြီးဆုံးပြီး လက်မှတ် ရရှိပါပြီ။ လက်မှတ်ကို profile မှာ ဒေါင်းလုဒ် လုပ်နိုင်ပါတယ်။',
    },
    refund: {
        subject: 'Refund အတည်ပြုပါပြီ — {{course}}',
        body: 'မင်္ဂလာပါ {{name}},\n\n{{course}} အတွက် refund တောင်းခံမှု အတည်ပြုပါပြီ။ ငွေကို ၃-၅ ရက်အတွင်း ပြန်အမ်းပါမယ်။',
    },
};

export default function Index({ settings, emailTemplates }: SettingsProps) {
    const { t: tp } = useTranslation();
    const s = settings ?? DEFAULT_SETTINGS;
    const initialTemplates = emailTemplates ?? DEFAULT_TEMPLATES;
    const [notice, setNotice] = useState('');
    const [noticeError, setNoticeError] = useState(false);
    const [platformName, setPlatformName] = useState(s.platform_name);
    const [supportEmail, setSupportEmail] = useState(s.support_email);
    const [sharePct, setSharePct] = useState(s.instructor_share_pct);
    const [refundDays, setRefundDays] = useState(s.refund_days);
    const [features, setFeatures] = useState({
        maintenance: s.feature_maintenance,
        signup: s.feature_signup,
        live: s.feature_live,
        certificates: s.feature_certificates,
        community: s.feature_community,
    });
    const [gateways, setGateways] = useState({ kbz: s.gateway_kbz, wave: s.gateway_wave, cb: s.gateway_cb, bank: s.gateway_bank });
    const [templates, setTemplates] = useState<Record<TemplateKey, EmailTemplate>>(initialTemplates);
    const [template, setTemplate] = useState<TemplateKey>('welcome');

    const subject = templates[template].subject;
    const body = templates[template].body;

    const save = (e: FormEvent) => {
        e.preventDefault();
        router.put(
            '/admin/settings',
            {
                platform_name: platformName,
                support_email: supportEmail,
                instructor_share_pct: sharePct,
                refund_days: refundDays,
                feature_maintenance: features.maintenance,
                feature_signup: features.signup,
                feature_live: features.live,
                feature_certificates: features.certificates,
                feature_community: features.community,
                gateway_kbz: gateways.kbz,
                gateway_wave: gateways.wave,
                gateway_cb: gateways.cb,
                gateway_bank: gateways.bank,
                email_templates: templates,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setNoticeError(false);
                    setNotice(tp('page.settings_saved_notice'));
                },
                onError: (errors) => {
                    setNoticeError(true);
                    setNotice(Object.values(errors)[0] ?? tp('page.settings_save_error'));
                },
            },
        );
    };

    const pickTemplate = (key: TemplateKey) => setTemplate(key);
    const setSubject = (value: string) => setTemplates({ ...templates, [template]: { ...templates[template], subject: value } });
    const setBody = (value: string) => setTemplates({ ...templates, [template]: { ...templates[template], body: value } });

    const toggle = (key: keyof typeof features) => setFeatures({ ...features, [key]: !features[key] });
    const toggleGateway = (key: keyof typeof gateways) => setGateways({ ...gateways, [key]: !gateways[key] });

    const featureRows: { key: keyof typeof features; title: string; desc: string }[] = [
        { key: 'maintenance', title: 'Maintenance Mode', desc: tp('page.maintenance_feature_desc') },
        { key: 'signup', title: tp('page.new_account_signup'), desc: tp('page.signup_feature_desc') },
        { key: 'live', title: 'Live Classes', desc: tp('page.live_feature_desc') },
        { key: 'certificates', title: tp('page.auto_issue_certificates'), desc: tp('page.certificates_feature_desc') },
        { key: 'community', title: tp('page.community_posts_label'), desc: tp('page.community_feature_desc') },
    ];

    const gatewayRows: { key: keyof typeof gateways; title: string }[] = [
        { key: 'kbz', title: 'KBZPay' },
        { key: 'wave', title: 'WavePay' },
        { key: 'cb', title: 'CB Pay' },
        { key: 'bank', title: 'Bank Transfer' },
    ];

    return (
        <LmsShell title="Platform Settings" nav="admin">
            <Head title="Platform Settings" />
            <PageIntro
                eyebrow="ADMIN"
                title="Platform Settings"
                description={tp('page.admin_settings_intro')}
                actions={
                    <button
                        type="button"
                        className={btnGhostCls}
                        onClick={() => {
                            window.location.href = '/admin/settings/export';
                        }}
                    >
                        <Download className="size-4" /> {tp('page.download_settings_backup')}
                    </button>
                }
            />

            {notice && (
                <div
                    className={cn(
                        'mt-6 rounded-xl border px-4 py-3 text-sm font-medium',
                        noticeError
                            ? 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200'
                            : 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200',
                    )}
                >
                    {notice}
                </div>
            )}

            <form onSubmit={save} className="mt-6 grid items-start gap-5 xl:grid-cols-2">
                <div className="space-y-5">
                    <SectionCard title={tp('page.general_settings')}>
                        <div className="grid gap-4">
                            <Input label={tp('page.platform_name')} value={platformName} onChange={(e) => setPlatformName(e.target.value)} />
                            <Input label={tp('page.support_email')} type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} />
                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    label={tp('page.instructor_revenue_share_percent')}
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={sharePct}
                                    onChange={(e) => setSharePct(Number(e.target.value))}
                                />
                                <Input
                                    label={tp('page.refund_deadline_days')}
                                    type="number"
                                    min={0}
                                    value={refundDays}
                                    onChange={(e) => setRefundDays(Number(e.target.value))}
                                />
                            </div>
                            <div>
                                <button type="submit" className={btnAccentCls}>
                                    <Save className="size-4" /> {tp('common.save')}
                                </button>
                            </div>
                        </div>
                    </SectionCard>

                    <SectionCard title={tp('page.feature_toggles')}>
                        <div className="space-y-4">
                            {featureRows.map((f) => (
                                <label key={f.key} className="flex cursor-pointer items-center justify-between gap-4">
                                    <span>
                                        <span className={cn('block font-medium', inkCls)}>{f.title}</span>
                                        <span className={cn('text-sm', mutedCls)}>{f.desc}</span>
                                    </span>
                                    <input type="checkbox" checked={features[f.key]} onChange={() => toggle(f.key)} className="size-5 accent-teal-700" />
                                </label>
                            ))}
                        </div>
                    </SectionCard>
                </div>

                <div className="space-y-5">
                    <SectionCard title={tp('page.payment_gateways')}>
                        <p className={`text-sm ${mutedCls}`}>{tp('page.disabled_method_checkout_hint')}</p>
                        <div className="mt-4 space-y-4">
                            {gatewayRows.map((g) => (
                                <label key={g.key} className="flex cursor-pointer items-center justify-between gap-4">
                                    <span className={cn('font-medium', inkCls)}>{g.title}</span>
                                    <input type="checkbox" checked={gateways[g.key]} onChange={() => toggleGateway(g.key)} className="size-5 accent-teal-700" />
                                </label>
                            ))}
                        </div>
                    </SectionCard>

                    <LmsCard className="p-5 sm:p-6">
                        <h2 className={`text-[1.05rem] font-extrabold ${inkCls}`}>{tp('page.email_templates_label')}</h2>
                        <div className="mt-4 grid gap-4">
                            <div>
                                <label htmlFor="admin-settings-1" className={labelCls}>
                                    {tp('page.select_template')}
                                </label>
                                <select
                                    id="admin-settings-1"
                                    className={inputCls}
                                    value={template}
                                    onChange={(e) => pickTemplate(e.target.value as TemplateKey)}
                                >
                                    <option value="welcome">{tp('page.welcome_email_option')}</option>
                                    <option value="payment">{tp('page.payment_success_option')}</option>
                                    <option value="certificate">{tp('page.certificate_issued_option')}</option>
                                    <option value="refund">{tp('page.refund_approved_option')}</option>
                                </select>
                            </div>
                            <Input label={tp('page.subject_label')} value={subject} onChange={(e) => setSubject(e.target.value)} />
                            <div>
                                <label htmlFor="admin-settings-2" className={labelCls}>
                                    {tp('page.subject')}
                                </label>
                                <Textarea id="admin-settings-2" rows={6} value={body} onChange={(e) => setBody(e.target.value)} />
                                <p className={`mt-1.5 text-[.78rem] ${mutedCls}`}>
                                    {'{{name}}, {{course}}, {{amount}}'} {tp('page.template_placeholders_hint')}
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2.5">
                                <button type="submit" className={btnAccentCls}>
                                    {tp('page.save_template')}
                                </button>
                                <button type="button" className={btnGhostCls} onClick={() => setNotice(tp('page.test_email_not_connected_notice'))}>
                                    {tp('page.send_test_email')}
                                </button>
                            </div>
                        </div>
                    </LmsCard>
                </div>
            </form>
        </LmsShell>
    );
}

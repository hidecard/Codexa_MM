import { useState, type FormEvent } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Eye, RotateCcw, Save } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LmsCard, PageIntro, btnAccentCls, btnGhostCls, inkCls, labelCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/lib/i18n';

type CmsContent = { promo: string; heroTitle: string; heroIntro: string };

const DEFAULTS: CmsContent = {
    promo: '🎉 50% OFF — သင်တန်း အားလုံး · CODEXA10 code သုံးပါ',
    heroTitle: 'မြန်မာဘာသာနဲ့ Programming ကို သုညကနေ သင်ယူပါ',
    heroIntro:
        'Codexa MM မှာ Web Development, Python, React, Mobile App တွေကို မြန်မာဘာသာနဲ့ လွယ်ကူရှင်းလင်းစွာ သင်ယူနိုင်ပါတယ်။ Live class, Assignment နဲ့ Certificate တွေ အပြည့်အစုံ ပါဝင်ပါတယ်။',
};

export default function Index({ content }: { content?: CmsContent }) {
    const { t: tp } = useTranslation();
    const c = content ?? DEFAULTS;
    const [promo, setPromo] = useState(c.promo);
    const [heroTitle, setHeroTitle] = useState(c.heroTitle);
    const [heroIntro, setHeroIntro] = useState(c.heroIntro);
    const [notice, setNotice] = useState('');
    const [noticeError, setNoticeError] = useState(false);

    const save = (e: FormEvent) => {
        e.preventDefault();
        router.put(
            '/admin/academy/cms',
            { promo, heroTitle, heroIntro },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setNoticeError(false);
                    setNotice(tp('page.saved_notice'));
                },
                onError: (errors) => {
                    setNoticeError(true);
                    setNotice(Object.values(errors)[0] ?? tp('page.save_error_retry'));
                },
            },
        );
    };

    const reset = () => {
        setPromo(DEFAULTS.promo);
        setHeroTitle(DEFAULTS.heroTitle);
        setHeroIntro(DEFAULTS.heroIntro);
        setNoticeError(false);
        setNotice(tp('page.restored_default_notice'));
    };

    return (
        <LmsShell title="Landing Page CMS" nav="admin">
            <Head title="Landing Page CMS" />
            <PageIntro
                eyebrow="ADMIN"
                title="Landing Page CMS"
                description={tp('page.admin_cms_intro')}
                actions={
                    <Link href="/" className={btnGhostCls}>
                        <Eye className="size-4" /> {tp('page.view_landing_page')}
                    </Link>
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

            <div className="mt-6 grid items-start gap-5 xl:grid-cols-2">
                <LmsCard className="p-5 sm:p-6">
                    <h2 className={`text-[1.05rem] font-extrabold ${inkCls}`}>{tp('page.edit_text')}</h2>
                    <form onSubmit={save} className="mt-4 grid gap-4">
                        <Input label={tp('page.promo_strip_text')} value={promo} onChange={(e) => setPromo(e.target.value)} />
                        <Input label={tp('page.hero_title_label')} value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} />
                        <div>
                            <label htmlFor="admin-academy-cms-1" className={labelCls}>
                                {tp('page.hero_intro_label')}
                            </label>
                            <Textarea id="admin-academy-cms-1" rows={4} value={heroIntro} onChange={(e) => setHeroIntro(e.target.value)} />
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                            <button type="submit" className={btnAccentCls}>
                                <Save className="size-4" /> {tp('page.save_and_publish')}
                            </button>
                            <button type="button" className={btnGhostCls} onClick={reset}>
                                <RotateCcw className="size-4" /> {tp('page.restore_default')}
                            </button>
                        </div>
                    </form>
                </LmsCard>

                <LmsCard className="overflow-hidden">
                    <div className="border-b border-slate-100 px-5 py-3 dark:border-[#18264a]">
                        <h2 className={`text-[1.05rem] font-extrabold ${inkCls}`}>{tp('page.preview_view')}</h2>
                    </div>
                    <div className="bg-gradient-to-br from-teal-700 to-blue-800 px-5 py-3 text-center text-[.82rem] font-bold text-white">{promo}</div>
                    <div className="p-6">
                        <h3 className={`text-2xl font-extrabold leading-snug ${inkCls}`}>{heroTitle}</h3>
                        <p className={`mt-3 leading-relaxed ${mutedCls}`}>{heroIntro}</p>
                        <div className="mt-5 flex flex-wrap gap-2.5">
                            <span className={btnAccentCls}>{tp('page.view_courses')}</span>
                            <span className={btnGhostCls}>{tp('page.start_free')}</span>
                        </div>
                    </div>
                    <p className={`border-t border-slate-100 px-5 py-3 text-[.78rem] dark:border-[#18264a] ${mutedCls}`}>{tp('page.cms_preview_hint')}</p>
                </LmsCard>
            </div>
        </LmsShell>
    );
}

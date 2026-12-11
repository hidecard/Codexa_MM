import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    BookOpen,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Code2,
    GraduationCap,
    MessagesSquare,
    Play,
    Star,
    Users,
    Video,
    Wallet,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { PublicLayout } from '@/components/shared/public-layout';
import { CourseCard } from '@/components/lms/course-card';
import { useTranslation } from '@/lib/i18n';
import {
    SAMPLE_CATEGORIES,
    SAMPLE_COURSES,
    SAMPLE_FAQS,
    SAMPLE_INSTRUCTORS,
    SAMPLE_PATHS,
    SAMPLE_TESTIMONIALS,
    categoryMeta,
    formatCount,
    initials,
    instructorInfo,
    mapApiCourse,
    type ApiCourse,
    type LmsCourse,
} from './sample-data';

type ApiCategory = { id: number; name: string; slug: string; courses_count?: number };
type ApiInstructor = { id: number; name: string; courses_count?: number; profile?: { bio?: string | null } | null };
type Props = {
    courses?: ApiCourse[];
    categories?: ApiCategory[];
    instructors?: ApiInstructor[];
    stats?: { courses?: number; students?: number; instructors?: number; rating?: number | null };
    landing?: { promo?: string | null; heroTitle?: string | null; heroIntro?: string | null };
};

const features = [
    {
        icon: BookOpen,
        tint: 'bg-teal-500/10 text-teal-600 dark:text-teal-300',
        title: 'မြန်မာဘာသာ သင်ခန်းစာများ',
        text: 'Concept တိုင်းကို မြန်မာလို ရှင်းရှင်းလင်းလင်း ရှင်းပြပြီး English technical term တွေကိုပါ တွဲဖက် သင်ပေးတာမို့ အခြေခံမရှိသူလည်း လိုက်နိုင်ပါတယ်။',
    },
    {
        icon: Video,
        tint: 'bg-rose-500/10 text-rose-600 dark:text-rose-300',
        title: 'Live Class + မှတ်တမ်း',
        text: 'အပတ်စဉ် live session တွေမှာ ဆရာကို တိုက်ရိုက် မေးမြန်းနိုင်ပြီး လွတ်သွားရင်လည်း မှတ်တမ်းကို အချိန်မရွေး ပြန်ကြည့်နိုင်ပါတယ်။',
    },
    {
        icon: Code2,
        tint: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-300',
        title: 'Project-based သင်ယူမှု',
        text: 'သင်ခန်းစာတိုင်းမှာ လက်တွေ့ လေ့ကျင့်ခန်းနဲ့ assignment ပါဝင်ပြီး ဆရာက အမှတ်ပေး မှတ်ချက် ပြန်ပေးတာမို့ portfolio အတွက် project တွေ စုဆောင်းပြီးသား ဖြစ်ပါတယ်။',
    },
    {
        icon: Award,
        tint: 'bg-amber-500/10 text-amber-600 dark:text-amber-300',
        title: 'အတည်ပြုနိုင်သော လက်မှတ်',
        text: 'သင်တန်း ပြီးဆုံးရင် Certificate ID ပါတဲ့ လက်မှတ် ရရှိပြီး အလုပ်ရှင်က link ဖြင့် တိုက်ရိုက် အတည်ပြုနိုင်တာမို့ CV နဲ့ LinkedIn မှာ ယုံကြည်စိတ်ချစွာ ထည့်သုံးနိုင်ပါတယ်။',
    },
    {
        icon: Wallet,
        tint: 'bg-sky-500/10 text-sky-600 dark:text-sky-300',
        title: 'မြန်မာ ငွေပေးချေမှုများ',
        text: 'KBZPay, WavePay, CB Pay နဲ့ bank transfer — ကိုယ် အဆင်ပြေတဲ့ နည်းလမ်းနဲ့ ပေးချေနိုင်ပြီး အတည်ပြုပြီးတာနဲ့ သင်ခန်းစာတွေ ချက်ချင်း ပွင့်သွားပါမယ်။',
    },
    {
        icon: MessagesSquare,
        tint: 'bg-pink-500/10 text-pink-600 dark:text-pink-300',
        title: 'Community + ဆရာ Support',
        text: 'တစ်ယောက်တည်း မဟုတ်ပါ — မေးခွန်းတွေကို community မှာ ဆွေးနွေးနိုင်ပြီး ဆရာတွေကလည်း message ဖြင့် ကူညီ ဖြေကြားပေးပါတယ်။',
    },
];

const steps = [
    {
        n: '1',
        grad: 'linear-gradient(135deg,#0ea892,#078575)',
        title: 'အကောင့် အခမဲ့ ဖွင့်ပါ',
        text: 'ဖုန်းနံပါတ် သို့မဟုတ် အီးမေးလ်နဲ့ ၁ မိနစ်အတွင်း အကောင့် ဖွင့်ပြီး သင်တန်းတိုင်းရဲ့ အခမဲ့ preview သင်ခန်းစာတွေကို စမ်းကြည့်နိုင်ပါတယ်။',
        cta: 'အကောင့် ဖွင့်ရန်',
        href: '/register',
    },
    {
        n: '2',
        grad: 'linear-gradient(135deg,#2563eb,#0ea892)',
        title: 'သင်တန်း ရွေးပြီး စာရင်းသွင်းပါ',
        text: 'ကိုယ့်အဆင့်နဲ့ ကိုက်ညီတဲ့ သင်တန်း သို့မဟုတ် လမ်းကြောင်းကို ရွေးပြီး KBZPay, WavePay စတဲ့ နည်းလမ်းတွေနဲ့ ပေးချေ စာရင်းသွင်းပါ။',
        cta: 'သင်တန်း ရွေးရန်',
        href: '/courses',
    },
    {
        n: '3',
        grad: 'linear-gradient(135deg,#7c3aed,#2563eb)',
        title: 'သင်ယူပြီး လက်မှတ် ရယူပါ',
        text: 'Assignment တွေ ဖြေ၊ project တွေ လက်တွေ့ လုပ်ရင်း သင်ယူပါ။ ပြီးဆုံးရင် လက်မှတ်နဲ့ portfolio အဆင်သင့် ဖြစ်နေပါပြီ။',
        cta: 'လက်မှတ် နမူနာ ကြည့်ရန်',
        href: '/student/certificates',
    },
];

const plans = [
    {
        name: 'Free',
        desc: 'စတင် စမ်းသပ်ချင်သူများအတွက်',
        monthly: 0,
        yearly: 0,
        period: 'အမြဲတမ်း အခမဲ့',
        noteMonthly: '',
        noteYearly: '',
        featured: false,
        cta: 'အခမဲ့ စတင်ရန်',
        features: ['သင်တန်းတိုင်းရဲ့ အခမဲ့ preview သင်ခန်းစာများ', 'Community မှာ မေးမြန်း ဆွေးနွေးခွင့်', 'Quiz လေ့ကျင့်ခန်းများ', 'Wishlist ဖြင့် သင်တန်း သိမ်းထားခွင့်'],
    },
    {
        name: 'Pro',
        desc: 'တကယ် ကျွမ်းကျင်အောင် သင်ယူချင်သူများအတွက်',
        monthly: 25000,
        yearly: 20000,
        period: '/လ',
        noteMonthly: 'အချိန်မရွေး ရပ်တန့်နိုင်ပါတယ်',
        noteYearly: 'နှစ်စဉ် 240,000 ကျပ် တစ်ကြိမ်တည်း ပေးချေရန်',
        featured: true,
        cta: 'Pro စတင်ရန်',
        features: ['သင်တန်း ဝယ်ယူမှုတိုင်းမှာ အပို 20% လျှော့ဈေး', 'Live class အားလုံး ဝင်ရောက်ခွင့်', 'လက်မှတ် ထုတ်ပေးမှု အခမဲ့', 'Assignment ဦးစားပေး အမှတ်ပေးမှု', 'ဆရာများထံ message support'],
    },
    {
        name: 'Team',
        desc: 'အဖွဲ့လိုက် / ကုမ္ပဏီအလိုက် သင်ယူရန်',
        monthly: 99000,
        yearly: 79200,
        period: '/လ',
        noteMonthly: 'အဖွဲ့ဝင် 10 ဦး အထိ ပါဝင်ပါတယ်',
        noteYearly: 'နှစ်စဉ် 950,400 ကျပ် တစ်ကြိမ်တည်း ပေးချေရန်',
        featured: false,
        cta: 'Team စတင်ရန်',
        features: ['Pro အကျိုးခံစားခွင့် အားလုံး', 'အဖွဲ့ဝင် 10 ဦး အထိ အကောင့်', 'အဖွဲ့ တိုးတက်မှု အစီရင်ခံစာ', 'Admin dashboard ဖြင့် စီမံခွင့်', 'ဦးစားပေး support'],
    },
];

function slugify(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

export default function Home({ courses: apiCourses, categories: apiCategories, instructors: apiInstructors, stats, landing }: Props) {
    const { t: tp } = useTranslation();
    const usingSampleCourses = !apiCourses || apiCourses.length === 0;
    const courses: LmsCourse[] = useMemo(() => (usingSampleCourses ? SAMPLE_COURSES : apiCourses.map(mapApiCourse)), [apiCourses, usingSampleCourses]);
    const usingSampleInstructors = !apiInstructors || apiInstructors.length === 0;

    const categoryCards = useMemo(() => {
        if (apiCategories && apiCategories.length > 0) {
            return apiCategories.map((c) => ({
                name: c.name,
                slug: c.slug,
                count: c.courses_count ?? courses.filter((course) => course.category === c.name).length,
                students: courses.filter((course) => course.category === c.name).reduce((s, course) => s + (course.students ?? 0), 0),
            }));
        }
        return SAMPLE_CATEGORIES.map((c) => {
            const mine = courses.filter((course) => course.category === c.name);
            return { name: c.name, slug: slugify(c.name), count: mine.length, students: mine.reduce((s, course) => s + (course.students ?? 0), 0) };
        });
    }, [apiCategories, courses]);

    const sampleStats = useMemo(() => {
        const totalStudents = courses.reduce((s, c) => s + (c.students ?? 0), 0);
        const rated = courses.filter((c) => c.rating != null);
        const avg = rated.length ? rated.reduce((s, c) => s + (c.rating ?? 0), 0) / rated.length : 0;
        const instructorNames = new Set(courses.map((c) => c.instructor).filter(Boolean));
        return { courses: courses.length, students: totalStudents, instructors: instructorNames.size, rating: avg };
    }, [courses]);

    const displayStats = {
        courses: stats?.courses && stats.courses > 0 ? stats.courses : sampleStats.courses,
        students: stats?.students && stats.students > 0 ? stats.students : sampleStats.students,
        instructors: stats?.instructors && stats.instructors > 0 ? stats.instructors : sampleStats.instructors,
        rating: stats?.rating ? stats.rating : sampleStats.rating,
    };

    const [cat, setCat] = useState('All');
    const chipCats = useMemo(() => ['All', ...Array.from(new Set(courses.map((c) => c.category).filter((c): c is string => Boolean(c))))], [courses]);
    const featured = useMemo(
        () =>
            courses
                .filter((c) => cat === 'All' || c.category === cat)
                .slice()
                .sort((a, b) => (b.students ?? 0) - (a.students ?? 0))
                .slice(0, 6),
        [courses, cat],
    );

    const preview = courses.find((c) => c.slug === 'react-complete-course') ?? courses[0];
    const previewMeta = categoryMeta(preview?.category);

    const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
    const [tstIdx, setTstIdx] = useState(0);
    const [faqOpen, setFaqOpen] = useState<number | null>(0);

    useEffect(() => {
        const timer = setInterval(() => setTstIdx((i) => (i + 1) % SAMPLE_TESTIMONIALS.length), 6500);
        return () => clearInterval(timer);
    }, []);

    const testimonial = SAMPLE_TESTIMONIALS[tstIdx];

    return (
        <PublicLayout>
            <Head title={tp('page.public_home_title')} />
            <div className="mx-auto max-w-7xl px-4 pb-4 pt-6 sm:px-6 lg:px-8">
                {/* Promo strip */}
                <div
                    className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl px-4 py-3 text-white"
                    style={{ background: 'linear-gradient(120deg,#0b2a4a,#075e52)' }}
                >
                    <span className="flex-none rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-amber-950">{tp('page.promotion')}</span>
                    <p className="min-w-[220px] flex-1 text-sm font-semibold">
                        {landing?.promo ?? (
                            <>
                                {tp('page.public_home_promo_prefix')} <b className="font-mono">CODEXA10</b> {tp('page.public_home_promo_suffix')}
                            </>
                        )}
                    </p>
                    <Link href="/courses" className="flex-none rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-teal-900 transition hover:bg-teal-50">
                        {tp('page.view_courses')}
                    </Link>
                </div>

                {/* Hero */}
                <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-12">
                    <div className="min-w-0">
                        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-teal-700 ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:text-teal-300 dark:ring-[#1e2c52]">
                            <span className="size-2 animate-pulse rounded-full bg-teal-400" />
                            {tp('page.public_home_hero_badge')}
                        </span>
                        <h1 className="mt-4 text-3xl font-extrabold leading-snug tracking-tight sm:text-4xl lg:text-[2.85rem] lg:leading-[1.35]">
                            {landing?.heroTitle ?? (
                                <>
                                    {tp('page.public_home_hero_title_prefix')}
                                    <br />
                                    <span className="text-teal-600 dark:text-teal-300">Developer</span> {tp('page.public_home_hero_title_suffix')}
                                </>
                            )}
                        </h1>
                        <p className="mt-4 max-w-[540px] text-base leading-relaxed text-[#5a6a8a] dark:text-[#97a6c6]">
                            {landing?.heroIntro ??
                                'Codexa MM မှာ Web, Mobile, Backend နဲ့ Design သင်တန်းတွေကို လက်တွေ့ project တွေနဲ့ အဆင့်ဆင့် သင်ယူနိုင်ပါတယ်။ Live class, assignment အမှတ်ပေးမှုနဲ့ အတည်ပြုနိုင်တဲ့ လက်မှတ်ပါ တစ်နေရာတည်းမှာ ရရှိပါမယ်။'}
                        </p>
                        <div className="mt-6 flex flex-wrap gap-3">
                            <Link
                                href="/courses"
                                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-teal-700"
                            >
                                {tp('page.view_courses')} <ArrowRight className="size-4" />
                            </Link>
                            <Link
                                href="/register"
                                className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#0d1730] ring-1 ring-[#dce3f0] transition hover:bg-[#eef3fb] dark:bg-[#0d1730] dark:text-white dark:ring-[#1e2c52] dark:hover:bg-[#12234a]"
                            >
                                {tp('page.create_free_account')}
                            </Link>
                        </div>
                        <div className="mt-6 flex items-center gap-3">
                            <div className="flex -space-x-2">
                                {[
                                    { init: 'MT', bg: '#ec4899' },
                                    { init: 'KH', bg: '#0ea892' },
                                    { init: 'TN', bg: '#6366f1' },
                                    { init: 'ZL', bg: '#f59e0b' },
                                ].map((a) => (
                                    <span
                                        key={a.init}
                                        className="grid size-9 place-items-center rounded-full text-[0.68rem] font-extrabold text-white ring-2 ring-[#edf0f7] dark:ring-[#070d1f]"
                                        style={{ background: a.bg }}
                                    >
                                        {a.init}
                                    </span>
                                ))}
                            </div>
                            <p className="text-sm font-semibold text-[#5a6a8a] dark:text-[#97a6c6]">
                                {tp('page.student')} <b className="text-[#0d1730] dark:text-white">{formatCount(displayStats.students)}+</b>{' '}
                                {tp('page.public_students_learning_line')} {tp('page.public_average_rating_prefix')}{' '}
                                <b className="text-[#0d1730] dark:text-white">{displayStats.rating.toFixed(1)} / 5</b>
                            </p>
                        </div>
                        <div className="mt-7 grid max-w-[480px] grid-cols-2 gap-3">
                            {[
                                { value: `${displayStats.courses}+`, label: tp('page.practical_courses') },
                                { value: `${formatCount(displayStats.students)}+`, label: tp('page.students_learning') },
                                { value: `${displayStats.instructors}`, label: tp('page.experienced_instructors') },
                                { value: displayStats.rating.toFixed(1), label: tp('page.average_course_rating') },
                            ].map((s) => (
                                <div key={s.label} className="rounded-2xl bg-white p-3.5 ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:ring-[#1e2c52]">
                                    <p className="text-xl font-extrabold leading-none">{s.value}</p>
                                    <p className="mt-1.5 text-xs font-semibold text-[#5a6a8a] dark:text-[#97a6c6]">{s.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Hero visual: lesson preview card */}
                    {preview && (
                        <div className="relative min-w-0">
                            <div className="absolute -top-4 right-2 z-10 hidden max-w-[290px] items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-xl ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:ring-[#1e2c52] sm:flex">
                                <span className="size-2.5 flex-none animate-pulse rounded-full bg-red-500" />
                                <div className="min-w-0">
                                    <p className="text-xs font-extrabold leading-snug">Live Class · ယနေ့ ညနေ 7:00</p>
                                    <p className="truncate text-xs text-[#5a6a8a] dark:text-[#97a6c6]">React Hooks Deep Dive — ဆရာ Thura Aung</p>
                                </div>
                                <Link href="/student/live-classes" className="flex-none rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-bold text-white">
                                    Join
                                </Link>
                            </div>
                            <div className="rounded-2xl bg-white p-4 shadow-xl ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:ring-[#1e2c52] sm:p-5">
                                <div className="flex items-center gap-2 border-b border-[#e7ecf5] pb-3 dark:border-[#18264a]">
                                    <span className="size-2.5 rounded-full bg-red-400" />
                                    <span className="size-2.5 rounded-full bg-amber-400" />
                                    <span className="size-2.5 rounded-full bg-emerald-400" />
                                    <span className="ml-2 truncate font-mono text-xs font-bold text-[#5a6a8a] dark:text-[#8494b3]">
                                        codexamm · lesson player
                                    </span>
                                </div>
                                <div
                                    className="relative mt-4 grid aspect-video place-items-center overflow-hidden rounded-xl"
                                    style={{ background: previewMeta.grad }}
                                >
                                    <Link
                                        href={`/courses/${preview.slug}`}
                                        aria-label="Play React course preview"
                                        className="grid size-16 place-items-center rounded-full bg-teal-400 text-teal-950 transition hover:scale-105"
                                    >
                                        <Play className="size-6 fill-current" />
                                    </Link>
                                    <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2.5 py-1 text-[0.65rem] font-bold text-white backdrop-blur">
                                        PREVIEW
                                    </span>
                                    <span
                                        className="absolute bottom-3 right-3 font-mono text-2xl font-bold text-white/90"
                                        style={{ textShadow: '0 4px 18px rgba(0,0,0,.35)' }}
                                    >
                                        {previewMeta.glyph}
                                    </span>
                                </div>
                                <h3 className="mt-4 text-lg font-extrabold leading-snug">{preview.title}</h3>
                                <p className="mt-1 text-sm text-[#5a6a8a] dark:text-[#97a6c6]">သင်ခန်းစာ · Hooks in Depth — useEffect အသုံးချနည်း</p>
                                <div className="mt-3 flex items-center gap-3">
                                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#e7ecf5] dark:bg-[#18264a]">
                                        <div className="h-full w-[62%] rounded-full bg-teal-500" />
                                    </div>
                                    <span className="flex-none text-sm font-extrabold">62%</span>
                                </div>
                                <div className="mt-2 divide-y divide-[#e7ecf5] dark:divide-[#18264a]">
                                    {[
                                        { title: 'Components & JSX — အခြေခံ တည်ဆောက်ပုံ', time: '12:40', done: true },
                                        { title: 'useState ဖြင့် state စီမံခြင်း', time: '15:05', done: true },
                                        { title: 'useEffect နဲ့ data ခေါ်ယူခြင်း', time: 'ကြည့်နေဆဲ', done: false },
                                    ].map((lesson) => (
                                        <div key={lesson.title} className="flex items-center gap-2.5 py-2.5">
                                            <span
                                                className={`grid size-[22px] flex-none place-items-center rounded-full ${
                                                    lesson.done ? 'bg-teal-600 text-white' : 'bg-teal-500/10 text-teal-600 dark:text-teal-300'
                                                }`}
                                            >
                                                {lesson.done ? <Check className="size-3" strokeWidth={3} /> : <Play className="size-2.5 fill-current" />}
                                            </span>
                                            <p className="flex-1 truncate text-sm font-semibold">{lesson.title}</p>
                                            <span className="flex-none rounded-full bg-teal-500/10 px-2 py-0.5 text-xs font-bold text-teal-700 dark:text-teal-300">
                                                {lesson.time}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                <Link
                                    href={`/courses/${preview.slug}`}
                                    className="mt-2 block rounded-xl bg-teal-600 py-2.5 text-center text-sm font-bold text-white transition hover:bg-teal-700"
                                >
                                    {tp('page.continue_learning_label')}
                                </Link>
                            </div>
                            <div className="absolute -bottom-4 left-2 z-10 hidden max-w-[300px] items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-xl ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:ring-[#1e2c52] sm:flex">
                                <span className="grid size-10 flex-none place-items-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-300">
                                    <Award className="size-5" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs font-extrabold leading-snug">{tp('page.public_certificate_received')}</p>
                                    <p className="truncate text-xs text-[#5a6a8a] dark:text-[#97a6c6]">UI/UX Design with Figma · CXMM-2026-1042</p>
                                </div>
                                <Link
                                    href="/student/certificates"
                                    className="flex-none rounded-lg bg-[#eef3fb] px-3 py-1.5 text-xs font-bold dark:bg-[#12234a]"
                                >
                                    {tp('page.view')}
                                </Link>
                            </div>
                        </div>
                    )}
                </div>

                {/* Categories */}
                <section className="mt-14">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 className="text-2xl font-extrabold tracking-tight">{tp('page.courses_by_field')}</h2>
                            <p className="mt-1 text-sm text-[#5a6a8a] dark:text-[#97a6c6]">{tp('page.choose_your_path')}</p>
                        </div>
                        <Link href="/courses" className="text-sm font-bold text-teal-700 dark:text-teal-300">
                            {tp('page.view_all_courses')}
                        </Link>
                    </div>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {categoryCards.map((c) => {
                            const meta = categoryMeta(c.name);
                            return (
                                <Link
                                    key={c.name}
                                    href={`/courses?category=${c.slug}`}
                                    className="rounded-2xl bg-white p-4 text-left ring-1 ring-[#dce3f0] transition hover:-translate-y-0.5 hover:shadow-md dark:bg-[#0d1730] dark:ring-[#1e2c52]"
                                >
                                    <span
                                        className="grid size-11 place-items-center rounded-xl font-mono text-xs font-bold text-white"
                                        style={{ background: meta.grad }}
                                    >
                                        {meta.glyph}
                                    </span>
                                    <p className="mt-3 text-sm font-extrabold leading-snug">{c.name}</p>
                                    <p className="mt-1 text-xs text-[#5a6a8a] dark:text-[#97a6c6]">
                                        {tp('page.courses_count', { count: c.count })}
                                        {c.students > 0 ? ` · ${tp('page.students_count', { count: formatCount(c.students) })}` : ''}
                                    </p>
                                    <p className="mt-2.5 text-xs font-extrabold text-teal-700 dark:text-teal-300">{tp('page.view')} →</p>
                                </Link>
                            );
                        })}
                    </div>
                </section>

                {/* Featured courses */}
                <section className="mt-14">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 className="text-2xl font-extrabold tracking-tight">{tp('page.popular_courses')}</h2>
                            <p className="mt-1 text-sm text-[#5a6a8a] dark:text-[#97a6c6]">{tp('page.most_enrolled_courses')}</p>
                        </div>
                        <Link href="/courses" className="text-sm font-bold text-teal-700 dark:text-teal-300">
                            {tp('page.view_all')}
                        </Link>
                    </div>
                    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 pt-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {chipCats.map((c) => (
                            <button
                                key={c}
                                type="button"
                                onClick={() => setCat(c)}
                                className={`flex-none rounded-full px-4 py-2 text-sm font-bold transition ${
                                    cat === c
                                        ? 'bg-teal-600 text-white'
                                        : 'bg-white text-[#5a6a8a] ring-1 ring-[#dce3f0] hover:bg-[#eef3fb] dark:bg-[#0d1730] dark:text-[#97a6c6] dark:ring-[#1e2c52] dark:hover:bg-[#12234a]'
                                }`}
                            >
                                {c === 'All' ? tp('page.all') : c}
                            </button>
                        ))}
                    </div>
                    <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {featured.map((course) => (
                            <CourseCard key={course.id} course={course} />
                        ))}
                    </div>
                    {featured.length === 0 && (
                        <p className="mt-4 rounded-2xl bg-white p-8 text-center text-sm text-[#5a6a8a] ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:ring-[#1e2c52] dark:text-[#97a6c6]">
                            {tp('page.no_courses_in_category')}
                        </p>
                    )}
                </section>

                {/* Why Codexa MM */}
                <section className="mt-14">
                    <h2 className="text-2xl font-extrabold tracking-tight">{tp('page.why_codexa')}</h2>
                    <p className="mt-1 max-w-[620px] text-sm text-[#5a6a8a] dark:text-[#97a6c6]">
                        ဗီဒီယို ကြည့်ရုံတင် မဟုတ်ဘဲ — လေ့ကျင့်ခန်း၊ အမှတ်ပေးမှု၊ live ဆွေးနွေးမှုနဲ့ လက်မှတ်အထိ သင်ယူမှု ခရီးစဉ် တစ်ခုလုံးကို စီစဉ်ထားပါတယ်
                    </p>
                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                        {features.map((f) => (
                            <div key={f.title} className="flex gap-4 rounded-2xl bg-white p-5 ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:ring-[#1e2c52]">
                                <span className={`grid size-11 flex-none place-items-center rounded-xl ${f.tint}`}>
                                    <f.icon className="size-5" />
                                </span>
                                <div className="min-w-0">
                                    <h3 className="font-extrabold">{f.title}</h3>
                                    <p className="mt-1 text-sm leading-relaxed text-[#5a6a8a] dark:text-[#97a6c6]">{f.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Learning paths */}
                <section className="mt-14">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 className="text-2xl font-extrabold tracking-tight">{tp('page.career_paths')}</h2>
                            <p className="mt-1 text-sm text-[#5a6a8a] dark:text-[#97a6c6]">{tp('page.paths_step_by_step')}</p>
                        </div>
                        <Link href="/student/paths" className="text-sm font-bold text-teal-700 dark:text-teal-300">
                            {tp('page.all_paths')}
                        </Link>
                    </div>
                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                        {SAMPLE_PATHS.map((p) => (
                            <div key={p.id} className="overflow-hidden rounded-2xl bg-white ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:ring-[#1e2c52]">
                                <div className="relative overflow-hidden p-5 text-white" style={{ background: p.grad }}>
                                    <div className="absolute -right-6 -top-8 size-28 rounded-full bg-white/20 blur-xl" />
                                    <span className="relative font-mono text-3xl font-bold" style={{ textShadow: '0 4px 18px rgba(0,0,0,.35)' }}>
                                        {p.glyph}
                                    </span>
                                    <h3 className="relative mt-2 text-lg font-extrabold leading-snug">{p.title}</h3>
                                    <p className="relative mt-1 text-sm leading-relaxed text-white/85">{p.goal}</p>
                                </div>
                                <div className="p-5">
                                    <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-semibold text-[#5a6a8a] dark:text-[#97a6c6]">
                                        <span>{tp('page.path_steps_count', { count: p.steps.length })}</span>
                                        <span>{tp('page.estimated_duration', { value: p.months })}</span>
                                        <span>{p.level}</span>
                                    </div>
                                    <div className="mt-4 space-y-2">
                                        {p.outcomes.slice(0, 2).map((o) => (
                                            <p key={o} className="flex gap-2.5 text-sm leading-relaxed">
                                                <Check className="mt-0.5 size-4 flex-none text-teal-600 dark:text-teal-300" strokeWidth={2.5} />
                                                <span>{o}</span>
                                            </p>
                                        ))}
                                    </div>
                                    <div className="mt-5 flex flex-wrap gap-2.5">
                                        <Link
                                            href={`/student/paths/${p.id}`}
                                            className="rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-teal-700"
                                        >
                                            {tp('page.path_details')}
                                        </Link>
                                        <Link
                                            href="/student/paths"
                                            className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold ring-1 ring-[#dce3f0] transition hover:bg-[#eef3fb] dark:bg-[#0d1730] dark:ring-[#1e2c52] dark:hover:bg-[#12234a]"
                                        >
                                            {tp('page.view_paths')}
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* How it works */}
                <section className="mt-14">
                    <h2 className="text-2xl font-extrabold tracking-tight">{tp('page.how_to_start')}</h2>
                    <div className="mt-6 grid gap-4 md:grid-cols-3">
                        {steps.map((s) => (
                            <div key={s.n} className="rounded-2xl bg-white p-5 ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:ring-[#1e2c52] sm:p-6">
                                <span className="grid size-11 place-items-center rounded-full font-extrabold text-white" style={{ background: s.grad }}>
                                    {s.n}
                                </span>
                                <h3 className="mt-4 font-extrabold">{s.title}</h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-[#5a6a8a] dark:text-[#97a6c6]">{s.text}</p>
                                <Link
                                    href={s.href}
                                    className="mt-4 inline-block rounded-xl bg-white px-4 py-2 text-sm font-bold ring-1 ring-[#dce3f0] transition hover:bg-[#eef3fb] dark:bg-[#0d1730] dark:ring-[#1e2c52] dark:hover:bg-[#12234a]"
                                >
                                    {s.cta}
                                </Link>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Instructors */}
                <section className="mt-14">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 className="text-2xl font-extrabold tracking-tight">{tp('page.meet_instructors')}</h2>
                            <p className="mt-1 text-sm text-[#5a6a8a] dark:text-[#97a6c6]">{tp('page.learn_from_experienced')}</p>
                        </div>
                        <Link href="/instructors" className="text-sm font-bold text-teal-700 dark:text-teal-300">
                            {tp('page.view_all_instructors')}
                        </Link>
                    </div>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {usingSampleInstructors
                            ? SAMPLE_INSTRUCTORS.slice(0, 6).map((ins) => (
                                  <div key={ins.id} className="rounded-2xl bg-white p-5 ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:ring-[#1e2c52]">
                                      <div className="flex items-center gap-4">
                                          <span
                                              className="grid size-16 flex-none place-items-center rounded-2xl text-base font-extrabold text-white"
                                              style={{ background: ins.grad }}
                                          >
                                              {initials(ins.name)}
                                          </span>
                                          <div className="min-w-0">
                                              <h3 className="truncate font-extrabold">{ins.name}</h3>
                                              <p className="text-xs font-bold text-teal-700 dark:text-teal-300">{ins.role}</p>
                                              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#5a6a8a] dark:text-[#97a6c6]">
                                                  <Star className="size-3 fill-amber-400 text-amber-400" />
                                                  <b className="text-[#0d1730] dark:text-white">{ins.rating.toFixed(1)}</b> ·{' '}
                                                  {tp('page.public_students_count_line', { count: formatCount(ins.students) })}
                                              </p>
                                          </div>
                                      </div>
                                      <p className="mt-3.5 text-sm leading-relaxed text-[#5a6a8a] dark:text-[#97a6c6]">{ins.bio}</p>
                                      <div className="mt-4 flex items-center justify-between gap-2.5">
                                          <span className="text-xs font-semibold text-[#5a6a8a] dark:text-[#97a6c6]">
                                              {tp('page.courses_count', { count: ins.courses })}
                                          </span>
                                          <Link
                                              href="/instructors"
                                              className="rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-teal-700"
                                          >
                                              {tp('page.view_details')}
                                          </Link>
                                      </div>
                                  </div>
                              ))
                            : apiInstructors!.map((ins) => {
                                  const info = instructorInfo(ins.name);
                                  return (
                                      <div key={ins.id} className="rounded-2xl bg-white p-5 ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:ring-[#1e2c52]">
                                          <div className="flex items-center gap-4">
                                              <span
                                                  className="grid size-16 flex-none place-items-center rounded-2xl text-base font-extrabold text-white"
                                                  style={{ background: info.grad }}
                                              >
                                                  {initials(ins.name)}
                                              </span>
                                              <div className="min-w-0">
                                                  <h3 className="truncate font-extrabold">{ins.name}</h3>
                                                  <p className="text-xs font-bold text-teal-700 dark:text-teal-300">{info.role}</p>
                                              </div>
                                          </div>
                                          <p className="mt-3.5 line-clamp-3 text-sm leading-relaxed text-[#5a6a8a] dark:text-[#97a6c6]">
                                              {ins.profile?.bio ?? info.bio}
                                          </p>
                                          <div className="mt-4 flex items-center justify-between gap-2.5">
                                              <span className="text-xs font-semibold text-[#5a6a8a] dark:text-[#97a6c6]">
                                                  {tp('page.courses_count', { count: ins.courses_count ?? 0 })}
                                              </span>
                                              <Link
                                                  href={`/instructors/${ins.id}`}
                                                  className="rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-teal-700"
                                              >
                                                  {tp('page.view_details')}
                                              </Link>
                                          </div>
                                      </div>
                                  );
                              })}
                    </div>
                </section>

                {/* Pricing */}
                <section className="mt-14">
                    <div className="mx-auto max-w-[640px] text-center">
                        <h2 className="text-2xl font-extrabold tracking-tight">{tp('page.membership_plans')}</h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#5a6a8a] dark:text-[#97a6c6]">
                            သင်တန်းတွေကို တစ်ခန်းချင်း ဝယ်ယူနိုင်သလို Pro အဖွဲ့ဝင်အဖြစ်လည်း အကျိုးခံစားခွင့် အပိုတွေ ရယူနိုင်ပါတယ်။ အချိန်မရွေး ရပ်/ပြောင်း လုပ်နိုင်ပါတယ်။
                        </p>
                        <div className="mt-5 inline-flex gap-1.5 rounded-full bg-white p-1.5 ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:ring-[#1e2c52]">
                            <button
                                type="button"
                                onClick={() => setBilling('monthly')}
                                className={`rounded-full px-4 py-2 text-sm font-bold transition ${billing === 'monthly' ? 'bg-teal-600 text-white' : 'text-[#5a6a8a] dark:text-[#97a6c6]'}`}
                            >
                                {tp('page.monthly_billing')}
                            </button>
                            <button
                                type="button"
                                onClick={() => setBilling('yearly')}
                                className={`rounded-full px-4 py-2 text-sm font-bold transition ${billing === 'yearly' ? 'bg-teal-600 text-white' : 'text-[#5a6a8a] dark:text-[#97a6c6]'}`}
                            >
                                {tp('page.yearly_save_20')}
                            </button>
                        </div>
                    </div>
                    <div className="mt-7 grid items-start gap-4 md:grid-cols-3">
                        {plans.map((plan) => {
                            const price = billing === 'monthly' ? plan.monthly : plan.yearly;
                            const note = billing === 'monthly' ? plan.noteMonthly : plan.noteYearly;
                            if (plan.featured) {
                                return (
                                    <div
                                        key={plan.name}
                                        className="relative overflow-hidden rounded-2xl p-5 text-white shadow-xl ring-1 ring-teal-400/30 sm:p-6"
                                        style={{ background: 'linear-gradient(150deg,#0b2a4a,#07332e)' }}
                                    >
                                        <span className="absolute right-4 top-4 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-extrabold text-amber-950">
                                            {tp('page.most_popular')}
                                        </span>
                                        <h3 className="font-extrabold">{plan.name}</h3>
                                        <p className="mt-1 text-sm text-teal-100/80">{plan.desc}</p>
                                        <p className="mt-4 flex items-baseline gap-1.5">
                                            <span className="text-3xl font-extrabold leading-none">{formatCount(price)}</span>
                                            <span className="font-bold">{tp('page.kyat')}</span>
                                            <span className="text-xs font-semibold text-teal-100/75">{plan.period}</span>
                                        </p>
                                        {note && <p className="mt-1.5 text-xs text-teal-100/65">{note}</p>}
                                        <div className="mt-5 space-y-2.5 text-sm">
                                            {plan.features.map((f) => (
                                                <p key={f} className="flex gap-2.5">
                                                    <Check className="mt-0.5 size-4 flex-none text-teal-300" strokeWidth={2.5} />
                                                    {f}
                                                </p>
                                            ))}
                                        </div>
                                        <Link
                                            href="/student/membership"
                                            className="mt-6 block rounded-xl bg-white py-2.5 text-center text-sm font-bold text-teal-900 transition hover:bg-teal-50"
                                        >
                                            {plan.cta}
                                        </Link>
                                    </div>
                                );
                            }
                            return (
                                <div key={plan.name} className="rounded-2xl bg-white p-5 ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:ring-[#1e2c52] sm:p-6">
                                    <h3 className="font-extrabold">{plan.name}</h3>
                                    <p className="mt-1 text-sm text-[#5a6a8a] dark:text-[#97a6c6]">{plan.desc}</p>
                                    <p className="mt-4 flex items-baseline gap-1.5">
                                        <span className="text-3xl font-extrabold leading-none">{formatCount(price)}</span>
                                        <span className="font-bold">{tp('page.kyat')}</span>
                                        <span className="text-xs font-semibold text-[#5a6a8a] dark:text-[#97a6c6]">
                                            {plan.name === 'Free' ? tp('page.free_forever_slash') : plan.period}
                                        </span>
                                    </p>
                                    {note && <p className="mt-1.5 text-xs text-[#5a6a8a] dark:text-[#97a6c6]">{note}</p>}
                                    <div className="mt-5 space-y-2.5 text-sm">
                                        {plan.features.map((f) => (
                                            <p key={f} className="flex gap-2.5">
                                                <Check className="mt-0.5 size-4 flex-none text-teal-600 dark:text-teal-300" strokeWidth={2.5} />
                                                {f}
                                            </p>
                                        ))}
                                    </div>
                                    <Link
                                        href={plan.name === 'Free' ? '/register' : '/student/membership'}
                                        className="mt-6 block rounded-xl bg-white py-2.5 text-center text-sm font-bold ring-1 ring-[#dce3f0] transition hover:bg-[#eef3fb] dark:bg-[#0d1730] dark:ring-[#1e2c52] dark:hover:bg-[#12234a]"
                                    >
                                        {plan.cta}
                                    </Link>
                                </div>
                            );
                        })}
                    </div>
                    <p className="mt-5 text-center text-xs text-[#5a6a8a] dark:text-[#97a6c6]">{tp('page.payment_methods_line')}</p>
                </section>

                {/* Testimonials */}
                <section className="mt-14">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 className="text-2xl font-extrabold tracking-tight">{tp('page.student_experiences')}</h2>
                            <p className="mt-1 text-sm text-[#5a6a8a] dark:text-[#97a6c6]">{tp('page.real_student_voices')}</p>
                        </div>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                aria-label="Previous testimonial"
                                onClick={() => setTstIdx((tstIdx - 1 + SAMPLE_TESTIMONIALS.length) % SAMPLE_TESTIMONIALS.length)}
                                className="grid size-10 place-items-center rounded-xl bg-white ring-1 ring-[#dce3f0] transition hover:bg-[#eef3fb] dark:bg-[#0d1730] dark:ring-[#1e2c52] dark:hover:bg-[#12234a]"
                            >
                                <ChevronLeft className="size-4" />
                            </button>
                            <button
                                type="button"
                                aria-label="Next testimonial"
                                onClick={() => setTstIdx((tstIdx + 1) % SAMPLE_TESTIMONIALS.length)}
                                className="grid size-10 place-items-center rounded-xl bg-white ring-1 ring-[#dce3f0] transition hover:bg-[#eef3fb] dark:bg-[#0d1730] dark:ring-[#1e2c52] dark:hover:bg-[#12234a]"
                            >
                                <ChevronRight className="size-4" />
                            </button>
                        </div>
                    </div>
                    <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:ring-[#1e2c52] sm:p-6">
                        <div className="flex items-center gap-1 text-amber-400" aria-label="5 out of 5 stars">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <Star key={i} className="size-4 fill-current" />
                            ))}
                        </div>
                        <p className="mt-4 text-base leading-relaxed">“{testimonial.text}”</p>
                        <div className="mt-5 flex items-center gap-3">
                            <span
                                className="grid size-11 place-items-center rounded-full text-xs font-extrabold text-white"
                                style={{ background: testimonial.color }}
                            >
                                {testimonial.init}
                            </span>
                            <div>
                                <p className="font-extrabold">{testimonial.name}</p>
                                <p className="text-xs text-[#5a6a8a] dark:text-[#97a6c6]">
                                    {testimonial.city} · {testimonial.course}
                                </p>
                            </div>
                        </div>
                        <div className="mt-5 flex gap-2">
                            {SAMPLE_TESTIMONIALS.map((t, i) => (
                                <button
                                    key={t.name}
                                    type="button"
                                    aria-label={`Testimonial ${i + 1}`}
                                    onClick={() => setTstIdx(i)}
                                    className={`h-2 rounded-full transition ${i === tstIdx ? 'w-6 bg-teal-600' : 'w-2 bg-[#dce3f0] dark:bg-[#1e2c52]'}`}
                                />
                            ))}
                        </div>
                    </div>
                </section>

                {/* FAQ teaser */}
                <section className="mt-14">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 className="text-2xl font-extrabold tracking-tight">{tp('page.frequently_asked_questions')}</h2>
                            <p className="mt-1 text-sm text-[#5a6a8a] dark:text-[#97a6c6]">{tp('page.before_you_start')}</p>
                        </div>
                        <Link href="/faq" className="text-sm font-bold text-teal-700 dark:text-teal-300">
                            {tp('page.all_faq_contact')}
                        </Link>
                    </div>
                    <div className="mt-5 space-y-3.5">
                        {SAMPLE_FAQS.slice(0, 5).map((f, i) => (
                            <div key={f.q} className="overflow-hidden rounded-2xl bg-white ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:ring-[#1e2c52]">
                                <button
                                    type="button"
                                    aria-expanded={faqOpen === i}
                                    onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                                    className="flex w-full items-center gap-3 p-5 text-left"
                                >
                                    <span className="min-w-0 flex-1 font-extrabold leading-snug">{f.q}</span>
                                    <ChevronDown
                                        className={`size-4 flex-none text-[#5a6a8a] transition-transform dark:text-[#8494b3] ${faqOpen === i ? 'rotate-180' : ''}`}
                                    />
                                </button>
                                {faqOpen === i && (
                                    <div className="px-5 pb-5">
                                        <p className="text-sm leading-relaxed text-[#5a6a8a] dark:text-[#97a6c6]">{f.a}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>

                {/* Final CTA */}
                <section
                    className="relative mt-14 overflow-hidden rounded-2xl p-6 text-center text-white sm:p-10"
                    style={{ background: 'linear-gradient(150deg,#0b2a4a,#07332e)' }}
                >
                    <div
                        className="absolute -right-8 -top-16 size-72 rounded-full"
                        style={{ background: 'radial-gradient(circle,rgba(45,212,191,.4),transparent 70%)' }}
                    />
                    <div
                        className="absolute -bottom-16 -left-10 size-72 rounded-full"
                        style={{ background: 'radial-gradient(circle,rgba(37,99,235,.35),transparent 70%)' }}
                    />
                    <h2 className="relative text-2xl font-extrabold tracking-tight sm:text-3xl">{tp('page.start_learning_today')}</h2>
                    <p className="relative mx-auto mt-3 max-w-[560px] text-sm leading-relaxed text-teal-100/85">
                        အကောင့် ဖွင့်တာ အခမဲ့ပါ။ ပထမ သင်ခန်းစာတွေကို စမ်းကြည့်ပြီး ကိုယ်နဲ့ ကိုက်ညီမှ ဆက်ဝယ်ပါ — 7 ရက်အတွင်း ငွေပြန်အမ်း မူဝါဒလည်း ရှိပါတယ်။
                    </p>
                    <div className="relative mt-6 flex flex-wrap justify-center gap-3">
                        <Link href="/register" className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-teal-900 transition hover:bg-teal-50">
                            {tp('page.create_free_account')}
                        </Link>
                        <Link
                            href="/courses"
                            className="rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/15"
                        >
                            {tp('page.view_courses')}
                        </Link>
                    </div>
                    <p className="relative mt-6 flex items-center justify-center gap-2 text-xs text-teal-100/70">
                        <GraduationCap className="size-4" /> <Users className="size-4" />{' '}
                        {tp('page.public_students_joined_line', { count: formatCount(displayStats.students) })}
                    </p>
                </section>
            </div>
        </PublicLayout>
    );
}

import { useState, type JSX } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { CourseCard } from '@/components/lms/course-card';
import { Search as SearchIcon, Star, User } from 'lucide-react';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type CourseResult = {
    id: number;
    slug: string;
    title: string;
    category: string;
    instructor: string;
    price: number;
    oldPrice: number | null;
    rating: number;
    students: number;
    level: string;
};

type InstructorResult = {
    name: string;
    role: string;
    rating: number;
    students: number;
};

type PathResult = {
    id: number;
    title: string;
    desc: string;
};

type ArticleResult = {
    title: string;
    cat: string;
    href: string;
};

type Props = {
    query?: string;
    tab?: string;
    courses?: CourseResult[];
    instructors?: InstructorResult[];
    paths?: PathResult[];
    articles?: ArticleResult[];
};

const TABS: { key: string; labelKey: TranslationKey }[] = [
    { key: 'all', labelKey: 'page.all' },
    { key: 'courses', labelKey: 'page.course' },
    { key: 'instructors', labelKey: 'page.instructor' },
    { key: 'paths', labelKey: 'page.paths_tab_label' },
    { key: 'articles', labelKey: 'page.articles_tab_label' },
];

export default function Index(): JSX.Element {
    const { t: tp } = useTranslation();
    const { props: data } = usePage<Props>();
    const query = data.query ?? '';
    const tab = (data.tab ?? 'all') as (typeof TABS)[number]['key'];
    const courses = data.courses ?? [];
    const instructors = data.instructors ?? [];
    const paths = data.paths ?? [];
    const articles = data.articles ?? [];

    const [localQuery, setLocalQuery] = useState(query);
    const [localTab, setLocalTab] = useState(tab);

    const q = localQuery.trim().toLowerCase();

    const total = courses.length + instructors.length + paths.length + articles.length;

    return (
        <LmsShell title={tp('common.search')} nav="student">
            <Head title="Search" />
            <div>
                <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                    <SearchIcon className="size-7 text-teal-600 dark:text-teal-300" /> {tp('common.search')}
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tp('page.search_intro')}</p>
            </div>

            <div className="relative mt-6">
                <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
                <input
                    type="search"
                    aria-label={tp('page.search_courses_instructors_articles')}
                    value={localQuery}
                    onChange={(e) => setLocalQuery(e.target.value)}
                    placeholder={tp('page.search_example_placeholder')}
                    className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-base text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
                {TABS.map((t) => (
                    <button
                        aria-pressed={localTab === t.key}
                        key={t.key}
                        onClick={() => setLocalTab(t.key)}
                        className={`rounded-full px-4 py-2 text-sm font-bold ${localTab === t.key ? 'bg-teal-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-teal-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500`}
                    >
                        {tp(t.labelKey)}
                    </button>
                ))}
            </div>

            <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                {q ? tp('page.search_results_for', { query: localQuery.trim(), count: total }) : tp('page.search_results_total', { count: total })}
            </p>

            {(localTab === 'all' || localTab === 'courses') && courses.length > 0 && (
                <section className="mt-6">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{tp('page.courses_count_heading', { count: courses.length })}</h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {courses.map((c) => (
                            <div key={c.id}>
                                <CourseCard
                                    course={{
                                        id: c.id,
                                        slug: c.slug,
                                        title: c.title,
                                        category: c.category,
                                        instructor: c.instructor,
                                        price: c.price,
                                        oldPrice: c.oldPrice ?? undefined,
                                        rating: c.rating,
                                        students: c.students,
                                        level: c.level,
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {(localTab === 'all' || localTab === 'instructors') && instructors.length > 0 && (
                <section className="mt-8">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {tp('page.instructors_count_heading', { count: instructors.length })}
                    </h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {instructors.map((i) => (
                            <Link
                                key={i.name}
                                href="/instructors"
                                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            >
                                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-teal-600 text-sm font-extrabold text-white">
                                    <User className="size-6" />
                                </span>
                                <span>
                                    <span className="block font-extrabold text-slate-900 dark:text-white">{i.name}</span>
                                    <span className="mt-0.5 block text-xs text-teal-600 dark:text-teal-300">{i.role}</span>
                                    <span className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                                        <Star className="size-3.5 fill-amber-400 text-amber-400" /> {i.rating} · {tp('page.student')}{' '}
                                        {tp('page.students_people_count', { count: i.students.toLocaleString() })}
                                    </span>
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {(localTab === 'all' || localTab === 'paths') && paths.length > 0 && (
                <section className="mt-8">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{tp('page.paths_count_heading', { count: paths.length })}</h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        {paths.map((p) => (
                            <Link
                                key={p.id}
                                href={`/student/paths/${p.id}`}
                                className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            >
                                <span className="block font-extrabold text-slate-900 dark:text-white">{p.title}</span>
                                <span className="mt-1 block text-sm text-slate-500 dark:text-slate-400">{p.desc}</span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {(localTab === 'all' || localTab === 'articles') && articles.length > 0 && (
                <section className="mt-8">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {tp('page.community_articles_heading', { count: articles.length })}
                    </h2>
                    <div className="mt-4 flex flex-col gap-3">
                        {articles.map((a) => (
                            <Link
                                key={a.title}
                                href={a.href}
                                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            >
                                <span className="shrink-0 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">
                                    {a.cat}
                                </span>
                                <span className="font-bold text-slate-900 dark:text-white">{a.title}</span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {total === 0 && (
                <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
                    <SearchIcon className="mx-auto size-10 text-slate-300" />
                    <p className="mt-3 font-semibold text-slate-700 dark:text-slate-200">{tp('page.search_not_found')}</p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tp('page.search_not_found_hint')}</p>
                    <Link
                        href="/courses"
                        className="mt-5 inline-flex rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                        {tp('page.view_courses')}
                    </Link>
                </div>
            )}
        </LmsShell>
    );
}

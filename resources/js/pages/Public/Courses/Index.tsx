import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { PublicLayout } from '@/components/shared/public-layout';
import { CourseCard } from '@/components/lms/course-card';
import { SAMPLE_COURSES, formatCount, mapApiCourse, type ApiCourse } from '../sample-data';
import { useTranslation } from '@/lib/i18n';

type Category = { id: number; name: string; slug: string };
type Page<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
};
type Props = {
    courses?: Page<ApiCourse>;
    categories?: Category[];
    filters?: { q?: string; category?: number | null; level?: string | null; sort?: string | null };
};

const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];
const sorts = [
    { value: 'newest', labelKey: 'page.public_sort_newest' },
    { value: 'priceAsc', labelKey: 'page.public_sort_price_asc' },
    { value: 'priceDesc', labelKey: 'page.public_sort_price_desc' },
] as const;

export default function Index({ courses, categories = [], filters = {} }: Props) {
    const { t: tp } = useTranslation();
    const [q, setQ] = useState(filters.q ?? '');
    const [category, setCategory] = useState(filters.category?.toString() ?? '');
    const [level, setLevel] = useState(filters.level ?? 'All');
    const [sort, setSort] = useState(filters.sort ?? 'newest');

    const hasActiveFilter = Boolean(filters.q || filters.category || (filters.level && filters.level !== 'All'));
    // Sample-data fallback: only when the catalog is empty and no filter is active.
    const usingSample = (!courses || courses.data.length === 0) && !hasActiveFilter;
    const sampleFiltered = SAMPLE_COURSES.filter((c) => {
        if (level !== 'All' && c.level !== level) return false;
        if (category) {
            const cat = categories.find((item) => item.id.toString() === category);
            if (cat && c.category !== cat.name) return false;
        }
        if (q.trim()) {
            const needle = q.trim().toLowerCase();
            if (!`${c.title} ${c.category} ${c.instructor}`.toLowerCase().includes(needle)) return false;
        }
        return true;
    }).sort((a, b) => {
        if (sort === 'priceAsc') return (a.price ?? 0) - (b.price ?? 0);
        if (sort === 'priceDesc') return (b.price ?? 0) - (a.price ?? 0);
        return (b.students ?? 0) - (a.students ?? 0);
    });

    const go = (next: { q?: string; category?: string; level?: string; sort?: string }) => {
        router.get(
            '/courses',
            {
                q: next.q || undefined,
                category: next.category || undefined,
                level: next.level && next.level !== 'All' ? next.level : undefined,
                sort: next.sort && next.sort !== 'newest' ? next.sort : undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (usingSample) return; // sample fallback filters client-side
        go({ q, category, level, sort });
    };

    const pickCategory = (id: string) => {
        setCategory(id);
        if (!usingSample) go({ q, category: id, level, sort });
    };

    const total = usingSample ? sampleFiltered.length : (courses?.total ?? 0);

    return (
        <PublicLayout>
            <Head title={tp('page.courses')} />
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{tp('page.search_courses')}</h1>
                        <p className="mt-1 text-sm text-[#5a6a8a] dark:text-[#97a6c6]">
                            {tp('page.public_catalog_intro_prefix')} <b className="text-[#0d1730] dark:text-white">{formatCount(total)}</b>{' '}
                            {tp('page.public_catalog_intro_suffix')}
                        </p>
                    </div>
                    <Link href="/courses/categories" className="text-sm font-bold text-teal-700 dark:text-teal-300">
                        {tp('page.public_browse_by_category')}
                    </Link>
                </div>

                <div className="-mx-1 mt-6 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <button
                        type="button"
                        onClick={() => pickCategory('')}
                        className={`flex-none rounded-full px-4 py-2 text-sm font-bold transition ${
                            category === ''
                                ? 'bg-teal-600 text-white'
                                : 'bg-white text-[#5a6a8a] ring-1 ring-[#dce3f0] hover:bg-[#eef3fb] dark:bg-[#0d1730] dark:text-[#97a6c6] dark:ring-[#1e2c52] dark:hover:bg-[#12234a]'
                        }`}
                    >
                        {tp('page.all')}
                    </button>
                    {categories.map((c) => (
                        <button
                            key={c.id}
                            type="button"
                            onClick={() => pickCategory(c.id.toString())}
                            className={`flex-none rounded-full px-4 py-2 text-sm font-bold transition ${
                                category === c.id.toString()
                                    ? 'bg-teal-600 text-white'
                                    : 'bg-white text-[#5a6a8a] ring-1 ring-[#dce3f0] hover:bg-[#eef3fb] dark:bg-[#0d1730] dark:text-[#97a6c6] dark:ring-[#1e2c52] dark:hover:bg-[#12234a]'
                            }`}
                        >
                            {c.name}
                        </button>
                    ))}
                </div>

                <form onSubmit={submit} className="mt-4 flex flex-wrap gap-3">
                    <label htmlFor="course-search" className="relative min-w-[210px] flex-1">
                        <span className="sr-only">{tp('page.search_course_short')}</span>
                        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#5a6a8a] dark:text-[#8494b3]" />
                        <input
                            id="course-search"
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder={tp('page.public_search_course_placeholder')}
                            className="w-full rounded-xl bg-white py-2.5 pl-10 pr-4 text-sm ring-1 ring-[#dce3f0] outline-none placeholder:text-[#5a6a8a] focus:ring-2 focus:ring-teal-500 dark:bg-[#0d1730] dark:ring-[#1e2c52] dark:placeholder:text-[#8494b3]"
                        />
                    </label>
                    <select
                        value={level}
                        onChange={(e) => {
                            setLevel(e.target.value);
                            if (!usingSample) go({ q, category, level: e.target.value, sort });
                        }}
                        aria-label="Level"
                        className="rounded-xl bg-white px-3.5 py-2.5 text-sm font-semibold ring-1 ring-[#dce3f0] outline-none focus:ring-2 focus:ring-teal-500 dark:bg-[#0d1730] dark:ring-[#1e2c52]"
                    >
                        {levels.map((l) => (
                            <option key={l} value={l}>
                                {l === 'All' ? tp('page.public_all_levels') : l}
                            </option>
                        ))}
                    </select>
                    <select
                        value={sort}
                        onChange={(e) => {
                            setSort(e.target.value);
                            if (!usingSample) go({ q, category, level, sort: e.target.value });
                        }}
                        aria-label="Sort"
                        className="rounded-xl bg-white px-3.5 py-2.5 text-sm font-semibold ring-1 ring-[#dce3f0] outline-none focus:ring-2 focus:ring-teal-500 dark:bg-[#0d1730] dark:ring-[#1e2c52]"
                    >
                        {sorts.map((s) => (
                            <option key={s.value} value={s.value}>
                                {tp(s.labelKey)}
                            </option>
                        ))}
                    </select>
                    <button type="submit" className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-teal-700">
                        {tp('page.search_button')}
                    </button>
                </form>

                {usingSample ? (
                    sampleFiltered.length > 0 ? (
                        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {sampleFiltered.map((course) => (
                                <CourseCard key={course.id} course={course} />
                            ))}
                        </div>
                    ) : (
                        <EmptyCatalog
                            onReset={() => {
                                setQ('');
                                setCategory('');
                                setLevel('All');
                            }}
                        />
                    )
                ) : courses && courses.data.length > 0 ? (
                    <>
                        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {courses.data.map((course) => (
                                <CourseCard key={course.id} course={mapApiCourse(course)} showAddToCart />
                            ))}
                        </div>
                        {courses.links.length > 3 && (
                            <nav className="mt-10 flex flex-wrap justify-center gap-2" aria-label="Pagination">
                                {courses.links.map((link, i) =>
                                    link.url ? (
                                        <Link
                                            key={i}
                                            href={link.url}
                                            preserveScroll
                                            className={`rounded-lg px-3 py-2 text-sm font-bold ${
                                                link.active
                                                    ? 'bg-teal-600 text-white'
                                                    : 'bg-white text-[#5a6a8a] ring-1 ring-[#dce3f0] hover:bg-[#eef3fb] dark:bg-[#0d1730] dark:text-[#97a6c6] dark:ring-[#1e2c52]'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ) : (
                                        <span
                                            key={i}
                                            className="rounded-lg px-3 py-2 text-sm text-[#5a6a8a]"
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ),
                                )}
                            </nav>
                        )}
                    </>
                ) : (
                    <EmptyCatalog
                        onReset={() => {
                            setQ('');
                            setCategory('');
                            setLevel('All');
                            router.get('/courses', {}, { preserveState: true, replace: true });
                        }}
                    />
                )}
            </div>
        </PublicLayout>
    );
}

function EmptyCatalog({ onReset }: { onReset: () => void }) {
    const { t: tp } = useTranslation();
    return (
        <div className="mt-6 rounded-2xl bg-white p-10 text-center ring-1 ring-[#dce3f0] dark:bg-[#0d1730] dark:ring-[#1e2c52]">
            <p className="text-lg font-extrabold">{tp('page.public_no_matching_courses')}</p>
            <p className="mt-1.5 text-sm text-[#5a6a8a] dark:text-[#97a6c6]">{tp('page.public_try_other_keyword_category2')}</p>
            <button
                type="button"
                onClick={onReset}
                className="mt-4 rounded-xl bg-white px-4 py-2 text-sm font-bold ring-1 ring-[#dce3f0] transition hover:bg-[#eef3fb] dark:bg-[#0d1730] dark:ring-[#1e2c52] dark:hover:bg-[#12234a]"
            >
                {tp('page.public_clear_all_filters')}
            </button>
        </div>
    );
}

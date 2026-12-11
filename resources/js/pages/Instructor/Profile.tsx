import { type FormEvent } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { BadgeCheck, BookOpen, Star, Users } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, LmsCard, PageIntro, btnAccentCls, btnGhostCls, inkCls, labelCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { useTranslation } from '@/lib/i18n';

type ProfileUser = { id: number; name: string; email: string };
type ProfileData = { bio?: string | null; phone?: string | null; address?: string | null };
type Stats = { courses: number; students: number; avgRating: number; reviewCount: number };
type TaughtCourse = { id: number; title: string; students: number; rating: number | null };

type Props = {
    user?: ProfileUser;
    profile?: ProfileData;
    stats?: Stats;
    courses?: TaughtCourse[];
    flash?: { success?: string | null };
};

function initials(name: string) {
    return name
        .split(' ')
        .filter(Boolean)
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export default function Profile({ user, profile, stats, courses = [] }: Props) {
    const { t: tp } = useTranslation();
    const { flash } = usePage<Props>().props;
    const name = user?.name ?? '';
    const { data, setData, put, processing, errors } = useForm({
        name: user?.name ?? '',
        bio: profile?.bio ?? '',
        phone: profile?.phone ?? '',
        address: profile?.address ?? '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        put('/instructor/profile');
    };

    return (
        <LmsShell title="Instructor Profile" nav="instructor">
            <Head title="Instructor Profile" />
            <PageIntro
                eyebrow="INSTRUCTOR"
                title="Instructor Profile"
                description={tp('page.instructor_profile_intro')}
                actions={
                    <Link href="/instructors" className={btnGhostCls}>
                        {tp('page.instructor_view_public_page')}
                    </Link>
                }
            />

            {flash?.success && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200"
                >
                    {flash.success}
                </div>
            )}

            <LmsCard className="mt-6 p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-4">
                    <Avatar init={initials(name)} color="#0ea892" size="lg" />
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className={`text-xl font-extrabold ${inkCls}`}>{name}</h2>
                            <BadgeCheck className="size-5 text-teal-600 dark:text-teal-300" />
                        </div>
                        <p className={`mt-0.5 text-sm ${mutedCls}`}>{user?.email ?? ''}</p>
                    </div>
                </div>
                <div className="mt-6 grid gap-3.5 sm:grid-cols-3">
                    <StatCard
                        label={tp('page.course')}
                        value={String(stats?.courses ?? 0)}
                        sub={tp('page.instructor_published_courses_sub')}
                        icon={BookOpen}
                        tone="purple"
                    />
                    <StatCard
                        label={tp('page.total_students')}
                        value={(stats?.students ?? 0).toLocaleString()}
                        sub={tp('page.instructor_enrolled_sub')}
                        icon={Users}
                        tone="blue"
                    />
                    <StatCard
                        label={tp('page.average_rating')}
                        value={(stats?.avgRating ?? 0).toFixed(1)}
                        sub={tp('page.instructor_reviews_count_sub', { count: (stats?.reviewCount ?? 0).toLocaleString() })}
                        icon={Star}
                        tone="amber"
                    />
                </div>
            </LmsCard>

            <LmsCard className="mt-6 p-5 sm:p-6">
                <h2 className={`text-lg font-extrabold ${inkCls}`}>{tp('page.instructor_edit_profile')}</h2>
                <form onSubmit={submit} className="mt-4 grid gap-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <Input label={tp('page.name')} value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                            {errors.name && (
                                <p role="alert" className="mt-1 text-xs text-rose-600">
                                    {errors.name}
                                </p>
                            )}
                        </div>
                        <Input label="Email" value={user?.email ?? ''} readOnly />
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <Input label={tp('page.instructor_phone_label')} value={data.phone} onChange={(e) => setData('phone', e.target.value)} />
                            {errors.phone && (
                                <p role="alert" className="mt-1 text-xs text-rose-600">
                                    {errors.phone}
                                </p>
                            )}
                        </div>
                        <div>
                            <Input label={tp('page.instructor_address_label')} value={data.address} onChange={(e) => setData('address', e.target.value)} />
                            {errors.address && (
                                <p role="alert" className="mt-1 text-xs text-rose-600">
                                    {errors.address}
                                </p>
                            )}
                        </div>
                    </div>
                    <div>
                        <label htmlFor="instructor-profile-1" className={labelCls}>
                            {tp('page.instructor_bio_label')}
                        </label>
                        <Textarea id="instructor-profile-1" rows={4} value={data.bio} onChange={(e) => setData('bio', e.target.value)} />
                        {errors.bio && (
                            <p role="alert" className="mt-1 text-xs text-rose-600">
                                {errors.bio}
                            </p>
                        )}
                    </div>
                    <div>
                        <button type="submit" className={btnAccentCls} disabled={processing}>
                            {tp('page.instructor_save_profile')}
                        </button>
                    </div>
                </form>
            </LmsCard>

            <LmsCard className="mt-6 p-5 sm:p-6">
                <h2 className={`text-lg font-extrabold ${inkCls}`}>{tp('page.instructor_courses_you_teach')}</h2>
                {courses.length === 0 ? (
                    <p className={`mt-3 text-sm ${mutedCls}`}>{tp('page.no_courses_yet')}</p>
                ) : (
                    <ul className="mt-3 space-y-2">
                        {courses.map((c) => (
                            <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                                <Link
                                    href={`/instructor/courses/${c.id}/edit`}
                                    className={`font-bold hover:underline ${inkCls} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500`}
                                >
                                    {c.title}
                                </Link>
                                <span className={mutedCls}>
                                    {tp('page.instructor_students_count_line', { count: c.students.toLocaleString() })}
                                    {c.rating !== null ? ` · Rating ${c.rating}` : ''}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </LmsCard>
        </LmsShell>
    );
}

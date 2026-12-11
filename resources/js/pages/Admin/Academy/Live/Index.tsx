import { useState, type FormEvent } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { CalendarPlus, Pencil, Play, Square, Trash2, Users, Video, XCircle } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { SectionCard } from '@/components/lms/section-card';
import { LmsCard, PageIntro, Pill, btnAccentCls, btnGhostCls, inkCls, inputCls, labelCls, mutedCls, Pager, type Paged } from '@/pages/Admin/Academy/_shared';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type SessionRow = {
    id: number;
    course_id: number | null;
    instructor_id: number;
    title: string;
    description: string | null;
    desc: string;
    scheduled_at: string | null;
    duration_minutes: number;
    meeting_url: string | null;
    status: 'scheduled' | 'live' | 'ended' | 'cancelled';
    max_participants: number | null;
    instructor: string;
    courseTitle: string;
    day: string;
    mon: string;
    when: string;
    time: string;
    liveNow: boolean;
    joined: number;
};

type RecordingRow = {
    id: number;
    live_session_id: number;
    title: string;
    video_url: string;
    duration: string;
    dur: string;
    views: number;
    session_title: string;
    instructor: string;
    date: string;
    course: number;
};

type Props = {
    sessions?: Paged<SessionRow>;
    instructors?: { id: number; name: string }[];
    courses?: { id: number; title: string }[];
    recordings?: Paged<RecordingRow>;
    stats?: { total: number; upcoming: number; live: number; ended: number };
};

const STATUS_PILL: Record<SessionRow['status'], { tone: 'teal' | 'rose' | 'slate' | 'amber'; labelKey?: TranslationKey; label?: string }> = {
    scheduled: { tone: 'teal', labelKey: 'page.scheduled_status' },
    live: { tone: 'rose', label: 'LIVE NOW' },
    ended: { tone: 'slate', labelKey: 'page.ended_status' },
    cancelled: { tone: 'amber', labelKey: 'page.cancelled_status' },
};

function toLocalInput(iso: string | null): string {
    if (!iso) return '';
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function Index({ sessions, instructors = [], courses = [], recordings, stats = { total: 0, upcoming: 0, live: 0, ended: 0 } }: Props) {
    const { t: tp } = useTranslation();
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editingRecordingId, setEditingRecordingId] = useState<number | null>(null);
    const form = useForm({
        title: '',
        instructor_id: '',
        course_id: '',
        scheduled_at: '',
        duration_minutes: 60,
        meeting_url: '',
        max_participants: '',
        description: '',
    });
    const recForm = useForm({
        live_session_id: '',
        title: '',
        video_url: '',
        duration: '',
    });

    const sessionRows = sessions?.data ?? [];
    const recordingRows = recordings?.data ?? [];

    const startEdit = (s: SessionRow) => {
        setEditingId(s.id);
        form.setData({
            title: s.title,
            instructor_id: String(s.instructor_id),
            course_id: s.course_id ? String(s.course_id) : '',
            scheduled_at: toLocalInput(s.scheduled_at),
            duration_minutes: s.duration_minutes,
            meeting_url: s.meeting_url ?? '',
            max_participants: s.max_participants ? String(s.max_participants) : '',
            description: s.description ?? '',
        });
        setNotice('');
        setError('');
    };

    const cancelEdit = () => {
        setEditingId(null);
        form.reset();
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        setError('');
        form.transform((data) => ({
            title: data.title,
            instructor_id: Number(data.instructor_id),
            course_id: data.course_id === '' ? null : Number(data.course_id),
            scheduled_at: data.scheduled_at,
            duration_minutes: Number(data.duration_minutes),
            meeting_url: data.meeting_url === '' ? null : data.meeting_url,
            max_participants: data.max_participants === '' ? null : Number(data.max_participants),
            description: data.description === '' ? null : data.description,
        }));
        const opts = {
            preserveScroll: true,
            onSuccess: () => {
                setNotice(editingId ? tp('page.session_updated_notice') : tp('page.session_scheduled_notice'));
                setEditingId(null);
                form.reset();
            },
            onError: () => setError(tp('page.save_failed_check')),
        };
        if (editingId) {
            form.put(`/admin/academy/live-classes/${editingId}`, opts);
        } else {
            form.post('/admin/academy/live-classes', opts);
        }
    };

    const act = (s: SessionRow, action: 'start' | 'end' | 'cancel' | 'restore', label: string) => {
        router.post(
            `/admin/academy/live-classes/${s.id}/${action}`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setNotice(`"${s.title}" — ${label}`),
                onError: (errs) => setError(Object.values(errs)[0] as string),
            },
        );
    };

    const remove = (s: SessionRow) => {
        router.delete(`/admin/academy/live-classes/${s.id}`, {
            preserveScroll: true,
            onSuccess: () => setNotice(tp('page.titled_deleted_notice', { title: s.title })),
        });
    };

    const startRecordingEdit = (r: RecordingRow) => {
        setEditingRecordingId(r.id);
        recForm.setData({
            live_session_id: String(r.live_session_id),
            title: r.title,
            video_url: r.video_url,
            duration: r.duration,
        });
        setNotice('');
        setError('');
    };

    const cancelRecordingEdit = () => {
        setEditingRecordingId(null);
        recForm.reset();
    };

    const submitRecording = (e: FormEvent) => {
        e.preventDefault();
        setError('');
        const opts = {
            preserveScroll: true,
            onSuccess: () => {
                setNotice(editingRecordingId ? tp('page.recording_updated_notice') : tp('page.recording_added_notice'));
                setEditingRecordingId(null);
                recForm.reset();
            },
            onError: () => setError(tp('page.save_failed_check')),
        };
        recForm.transform((data) => ({
            live_session_id: Number(data.live_session_id),
            title: data.title,
            video_url: data.video_url,
            duration: data.duration === '' ? null : data.duration,
        }));
        if (editingRecordingId) {
            recForm.put(`/admin/academy/live-classes/recordings/${editingRecordingId}`, opts);
        } else {
            recForm.post('/admin/academy/live-classes/recordings', opts);
        }
    };

    const removeRecording = (r: RecordingRow) => {
        router.delete(`/admin/academy/live-classes/recordings/${r.id}`, {
            preserveScroll: true,
            onSuccess: () => setNotice(tp('page.titled_recording_deleted_notice', { title: r.title })),
        });
    };

    return (
        <LmsShell title={tp('page.manage_live_classes_heading')} nav="admin">
            <Head title={tp('page.manage_live_classes_heading')} />
            <PageIntro eyebrow="ADMIN" title={tp('page.manage_live_classes_heading')} description={tp('page.admin_live_intro')} />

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

            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
                <StatCard label={tp('page.total_sessions')} value={tp('page.items_count_label', { count: stats.total })} icon={Video} tone="teal" />
                <StatCard label={tp('page.upcoming_session')} value={tp('page.items_count_label', { count: stats.upcoming })} icon={CalendarPlus} tone="blue" />
                <StatCard label={tp('page.live_now_status')} value={tp('page.items_count_label', { count: stats.live })} icon={Users} tone="rose" />
                <StatCard label={tp('page.ended_sessions')} value={tp('page.items_count_label', { count: stats.ended })} icon={Video} tone="purple" />
            </div>

            <LmsCard className="mt-6 p-5 sm:p-6">
                <h2 className={`flex items-center gap-2 text-[1.05rem] font-extrabold ${inkCls}`}>
                    <CalendarPlus className="size-5" /> {editingId ? tp('page.edit_live_session') : tp('page.schedule_new_live_session')}
                </h2>
                <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-4">
                    <div className="sm:col-span-2">
                        <label htmlFor="admin-academy-live-1" className={labelCls}>
                            {tp('page.session_title')}
                        </label>
                        <input
                            id="admin-academy-live-1"
                            className={inputCls}
                            value={form.data.title}
                            onChange={(e) => form.setData('title', e.target.value)}
                            required
                        />
                        {form.errors.title && (
                            <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                                {form.errors.title}
                            </p>
                        )}
                    </div>
                    <div>
                        <label htmlFor="admin-academy-live-2" className={labelCls}>
                            {tp('page.teacher')}
                        </label>
                        <select
                            id="admin-academy-live-2"
                            className={inputCls}
                            value={form.data.instructor_id}
                            onChange={(e) => form.setData('instructor_id', e.target.value)}
                            required
                        >
                            <option value="">{tp('page.choose')}</option>
                            {instructors.map((i) => (
                                <option key={i.id} value={i.id}>
                                    {i.name}
                                </option>
                            ))}
                        </select>
                        {form.errors.instructor_id && (
                            <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                                {form.errors.instructor_id}
                            </p>
                        )}
                    </div>
                    <div>
                        <label htmlFor="admin-academy-live-3" className={labelCls}>
                            {tp('page.course_optional_select')}
                        </label>
                        <select
                            id="admin-academy-live-3"
                            className={inputCls}
                            value={form.data.course_id}
                            onChange={(e) => form.setData('course_id', e.target.value)}
                        >
                            <option value="">—</option>
                            {courses.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.title}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="admin-academy-live-4" className={labelCls}>
                            {tp('page.start_datetime')}
                        </label>
                        <input
                            id="admin-academy-live-4"
                            className={inputCls}
                            type="datetime-local"
                            value={form.data.scheduled_at}
                            onChange={(e) => form.setData('scheduled_at', e.target.value)}
                            required
                        />
                        {form.errors.scheduled_at && (
                            <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                                {form.errors.scheduled_at}
                            </p>
                        )}
                    </div>
                    <div>
                        <label htmlFor="admin-academy-live-5" className={labelCls}>
                            {tp('page.duration_minutes')}
                        </label>
                        <select
                            id="admin-academy-live-5"
                            className={inputCls}
                            value={form.data.duration_minutes}
                            onChange={(e) => form.setData('duration_minutes', Number(e.target.value))}
                        >
                            <option value={30}>{tp('page.minutes_option', { count: 30 })}</option>
                            <option value={60}>{tp('page.minutes_option', { count: 60 })}</option>
                            <option value={90}>{tp('page.minutes_option', { count: 90 })}</option>
                            <option value={120}>{tp('page.minutes_option', { count: 120 })}</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="admin-academy-live-6" className={labelCls}>
                            {tp('page.max_participants_optional')}
                        </label>
                        <input
                            id="admin-academy-live-6"
                            className={inputCls}
                            type="number"
                            min={1}
                            value={form.data.max_participants}
                            onChange={(e) => form.setData('max_participants', e.target.value)}
                            placeholder={tp('page.example_100')}
                        />
                    </div>
                    <div>
                        <label htmlFor="admin-academy-live-7" className={labelCls}>
                            Meeting Link (Zoom / Meet)
                        </label>
                        <input
                            id="admin-academy-live-7"
                            className={inputCls}
                            type="url"
                            value={form.data.meeting_url}
                            onChange={(e) => form.setData('meeting_url', e.target.value)}
                            placeholder="https://…"
                        />
                        {form.errors.meeting_url && (
                            <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                                {form.errors.meeting_url}
                            </p>
                        )}
                    </div>
                    <div className="sm:col-span-4">
                        <label htmlFor="admin-academy-live-8" className={labelCls}>
                            {tp('page.description')}
                        </label>
                        <input
                            id="admin-academy-live-8"
                            className={inputCls}
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                            placeholder={tp('page.session_summary_placeholder')}
                        />
                    </div>
                    <div className="flex flex-wrap items-end gap-2.5 sm:col-span-4">
                        <button type="submit" className={btnAccentCls} disabled={form.processing}>
                            {editingId ? tp('page.save_changes') : tp('page.schedule_session')}
                        </button>
                        {editingId && (
                            <button type="button" className={btnGhostCls} onClick={cancelEdit}>
                                {tp('page.cancel_edit')}
                            </button>
                        )}
                    </div>
                </form>
            </LmsCard>

            <SectionCard title={tp('page.sessions_count_title', { count: sessions?.total ?? sessionRows.length })}>
                {sessionRows.length === 0 ? (
                    <p className={`text-sm ${mutedCls}`}>{tp('page.no_scheduled_sessions_yet')}</p>
                ) : (
                    <div className="space-y-3.5">
                        {sessionRows.map((s) => (
                            <LmsCard
                                key={s.id}
                                className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-center ${s.status === 'cancelled' ? 'opacity-55' : ''}`}
                            >
                                <div className="grid size-16 flex-none place-items-center rounded-xl bg-teal-600/10 text-center">
                                    <div>
                                        <p className={`text-lg font-extrabold leading-none ${inkCls}`}>{s.day}</p>
                                        <p className={`text-[.7rem] font-bold ${mutedCls}`}>{s.mon}</p>
                                    </div>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className={`text-[.95rem] font-extrabold leading-snug ${inkCls}`}>{s.title}</p>
                                        <Pill tone={STATUS_PILL[s.status].tone}>
                                            {STATUS_PILL[s.status].labelKey
                                                ? tp(STATUS_PILL[s.status].labelKey as TranslationKey)
                                                : STATUS_PILL[s.status].label}
                                        </Pill>
                                    </div>
                                    <p className={`mt-1 text-[.8rem] ${mutedCls}`}>
                                        {s.instructor} · {s.when} · {s.time}
                                        {s.courseTitle ? ` · ${s.courseTitle}` : ''}
                                        {s.max_participants ? ` · ${tp('page.max_people_label', { count: s.max_participants })}` : ''}
                                    </p>
                                    {s.desc && <p className={`mt-1 text-[.84rem] leading-relaxed ${mutedCls}`}>{s.desc}</p>}
                                    {s.meeting_url && (
                                        <a
                                            href={s.meeting_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="mt-1 inline-block text-[.8rem] font-bold text-teal-700 hover:underline dark:text-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                        >
                                            {tp('page.open_meeting_link')} <span className="sr-only"> {tp('common.opens_in_new_tab')}</span>
                                        </a>
                                    )}
                                </div>
                                <div className="flex flex-none flex-wrap items-center gap-2">
                                    {s.status === 'scheduled' && (
                                        <button type="button" className={btnAccentCls} onClick={() => act(s, 'start', tp('page.started_notice'))}>
                                            <Play className="size-4" /> {tp('page.start_action')}
                                        </button>
                                    )}
                                    {s.status === 'live' && (
                                        <button type="button" className={btnAccentCls} onClick={() => act(s, 'end', tp('page.ended_notice'))}>
                                            <Square className="size-4" /> {tp('page.end_action')}
                                        </button>
                                    )}
                                    {s.status === 'cancelled' ? (
                                        <button type="button" className={btnGhostCls} onClick={() => act(s, 'restore', tp('page.reopened_notice'))}>
                                            {tp('page.reopen_action')}
                                        </button>
                                    ) : (
                                        s.status !== 'ended' && (
                                            <button type="button" className={btnGhostCls} onClick={() => act(s, 'cancel', tp('page.cancelled_notice'))}>
                                                <XCircle className="size-4" /> {tp('page.cancel_session_action')}
                                            </button>
                                        )
                                    )}
                                    <button type="button" className={btnGhostCls} onClick={() => startEdit(s)}>
                                        <Pencil className="size-4" /> {tp('page.edit')}
                                    </button>
                                    <button
                                        aria-label={tp('page.delete')}
                                        type="button"
                                        className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                        onClick={() => remove(s)}
                                        title={tp('page.delete')}
                                    >
                                        <Trash2 className="size-4" />
                                    </button>
                                </div>
                            </LmsCard>
                        ))}
                    </div>
                )}
            </SectionCard>

            {sessions && <Pager page={sessions} label="Sessions" />}
            <SectionCard title={tp('page.session_recordings_count', { count: recordings?.total ?? recordingRows.length })}>
                <form onSubmit={submitRecording} className="grid gap-3 sm:grid-cols-4">
                    <div className="sm:col-span-2">
                        <label htmlFor="admin-academy-live-9" className={labelCls}>
                            Session
                        </label>
                        <select
                            id="admin-academy-live-9"
                            className={inputCls}
                            value={recForm.data.live_session_id}
                            onChange={(e) => recForm.setData('live_session_id', e.target.value)}
                            required
                        >
                            <option value="">{tp('page.choose')}</option>
                            {sessionRows.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.title} — {s.when} {s.time}
                                </option>
                            ))}
                        </select>
                        {recForm.errors.live_session_id && (
                            <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                                {recForm.errors.live_session_id}
                            </p>
                        )}
                    </div>
                    <div className="sm:col-span-2">
                        <label htmlFor="admin-academy-live-10" className={labelCls}>
                            {tp('page.recording_title')}
                        </label>
                        <input
                            id="admin-academy-live-10"
                            className={inputCls}
                            value={recForm.data.title}
                            onChange={(e) => recForm.setData('title', e.target.value)}
                            placeholder={tp('page.recording_title_placeholder')}
                            required
                        />
                        {recForm.errors.title && (
                            <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                                {recForm.errors.title}
                            </p>
                        )}
                    </div>
                    <div className="sm:col-span-3">
                        <label htmlFor="admin-academy-live-11" className={labelCls}>
                            Video URL (YouTube / Zoom / Drive)
                        </label>
                        <input
                            id="admin-academy-live-11"
                            className={inputCls}
                            type="url"
                            value={recForm.data.video_url}
                            onChange={(e) => recForm.setData('video_url', e.target.value)}
                            placeholder="https://…"
                            required
                        />
                        {recForm.errors.video_url && (
                            <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                                {recForm.errors.video_url}
                            </p>
                        )}
                    </div>
                    <div>
                        <label htmlFor="admin-academy-live-12" className={labelCls}>
                            {tp('page.duration_example')}
                        </label>
                        <input
                            id="admin-academy-live-12"
                            className={inputCls}
                            value={recForm.data.duration}
                            onChange={(e) => recForm.setData('duration', e.target.value)}
                            placeholder="1:24:00"
                        />
                    </div>
                    <div className="flex flex-wrap items-end gap-2.5 sm:col-span-4">
                        <button type="submit" className={btnAccentCls} disabled={recForm.processing}>
                            <Video className="size-4" /> {editingRecordingId ? tp('page.save_recording_changes') : tp('page.add_recording')}
                        </button>
                        {editingRecordingId && (
                            <button type="button" className={btnGhostCls} onClick={cancelRecordingEdit}>
                                {tp('page.cancel_edit')}
                            </button>
                        )}
                    </div>
                </form>

                {recordingRows.length === 0 ? (
                    <p className={`mt-4 text-sm ${mutedCls}`}>{tp('page.no_recordings_admin_yet')}</p>
                ) : (
                    <div className="mt-4 space-y-3">
                        {recordingRows.map((r) => (
                            <div
                                key={r.id}
                                className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center dark:border-[#18264a]"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className={`text-[.92rem] font-extrabold ${inkCls}`}>{r.title}</p>
                                    <p className={`mt-0.5 text-[.8rem] ${mutedCls}`}>
                                        {r.session_title} · {r.instructor} · {r.date}
                                        {r.dur ? ` · ${r.dur}` : ''} · {tp('page.views_times_count', { count: r.views.toLocaleString() })}
                                    </p>
                                    <a
                                        href={r.video_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-1 inline-block break-all text-[.8rem] font-bold text-teal-700 hover:underline dark:text-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                    >
                                        {tp('page.open_video')} <span className="sr-only"> {tp('common.opens_in_new_tab')}</span>
                                    </a>
                                </div>
                                <div className="flex flex-none items-center gap-2">
                                    <button type="button" className={btnGhostCls} onClick={() => startRecordingEdit(r)}>
                                        <Pencil className="size-4" /> {tp('page.edit')}
                                    </button>
                                    <button
                                        aria-label={tp('page.delete')}
                                        type="button"
                                        className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                        onClick={() => removeRecording(r)}
                                        title={tp('page.delete')}
                                    >
                                        <Trash2 className="size-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </SectionCard>
            {recordings && <Pager page={recordings} label="Recordings" />}
        </LmsShell>
    );
}

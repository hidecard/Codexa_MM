import { useCallback, useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Hand, Mic, MonitorUp, Play, Radio, Send, Square, Users } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { SectionCard } from '@/components/lms/section-card';
import { Avatar, EmptyBox, LmsCard, PageIntro, Pill, btnAccentCls, btnGhostCls, inkCls, inputCls, mutedCls } from '@/pages/Admin/Academy/_shared';
import { getJson, postJson } from '@/lib/csrf';
import { useTranslation } from '@/lib/i18n';

type SessionRow = {
    id: number;
    title: string;
    desc: string;
    scheduled_at: string | null;
    status: 'scheduled' | 'live' | 'ended' | 'cancelled';
    instructor: string;
    courseTitle: string;
    when: string;
    time: string;
    liveNow: boolean;
    joined: number;
};

type Props = { sessions?: SessionRow[] };

type RoomAttendee = { user_id: number; name: string; initials: string; color: string; hand_raised: boolean; joined_at: string | null };
type RoomMessage = { id: number; user_id: number; name: string; message: string; time: string; is_host: boolean; is_mine: boolean };
type RaisedHand = { id: number; user_id: number; name: string; status: string; raised_at: string };
type RoomState = {
    attendees: RoomAttendee[];
    chat: RoomMessage[];
    raised_hands: RaisedHand[];
    attendance_count: number;
    joined: boolean;
    my_hand_raised: boolean;
};

export default function Index({ sessions = [] }: Props) {
    const { t: tp } = useTranslation();
    const defaultSession = sessions.find((s) => s.status === 'live') ?? sessions[0] ?? null;
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const session = sessions.find((s) => s.id === selectedId) ?? defaultSession;

    const [recording, setRecording] = useState(false);
    const [sharing, setSharing] = useState(false);
    const [room, setRoom] = useState<RoomState | null>(null);
    const [msg, setMsg] = useState('');
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');
    const chatBoxRef = useRef<HTMLDivElement | null>(null);

    const live = session?.status === 'live';
    const sessionId = session?.id ?? null;

    const fetchRoom = useCallback(async () => {
        if (!sessionId) return;
        try {
            const res = await getJson(`/instructor/live-host/${sessionId}/room`);
            if (!res.ok) return;
            setRoom((await res.json()) as RoomState);
        } catch {
            // Polling is best-effort; a failed refresh keeps the last state.
        }
    }, [sessionId]);

    // Poll room state while the selected session is live.
    useEffect(() => {
        setRoom(null);
        if (!live) return;
        fetchRoom();
        const timer = setInterval(fetchRoom, 5000);
        return () => clearInterval(timer);
    }, [live, fetchRoom]);

    // Keep the chat scrolled to the latest message.
    useEffect(() => {
        const el = chatBoxRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [room?.chat.length]);

    const send = async () => {
        const text = msg.trim();
        if (!text || !sessionId || !live) return;
        try {
            const res = await postJson(`/instructor/live-host/${sessionId}/chat`, { message: text });
            if (!res.ok) {
                setError(tp('page.instructor_chat_send_failed'));
                return;
            }
            setMsg('');
            fetchRoom();
        } catch {
            setError(tp('page.instructor_chat_send_failed'));
        }
    };

    const lowerHand = async (handId: number) => {
        if (!sessionId) return;
        try {
            await postJson(`/instructor/live-host/${sessionId}/raise-hands/${handId}/lower`);
            fetchRoom();
        } catch {
            setError(tp('page.instructor_lower_hand_failed'));
        }
    };

    const start = () => {
        if (!session) return;
        setError('');
        router.post(
            `/instructor/live-host/${session.id}/start`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setNotice(tp('page.instructor_class_started_notice')),
                onError: (errs) => setError(Object.values(errs)[0] as string),
            },
        );
    };

    const end = () => {
        if (!session) return;
        setError('');
        router.post(
            `/instructor/live-host/${session.id}/end`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setNotice(tp('page.instructor_class_ended_notice')),
                onError: (errs) => setError(Object.values(errs)[0] as string),
            },
        );
    };

    return (
        <LmsShell title="Live Class Host View" nav="instructor">
            <Head title="Live Class Host View" />
            <PageIntro
                eyebrow="INSTRUCTOR"
                title="Live Class Host View"
                description={
                    session
                        ? tp('page.instructor_teaches_suffix', { title: session.title, when: session.when, time: session.time, instructor: session.instructor })
                        : tp('page.instructor_live_host_intro')
                }
                actions={
                    <Link href="/student/live-classes" className={btnGhostCls}>
                        {tp('page.instructor_to_live_classes')}
                    </Link>
                }
            />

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

            {!session ? (
                <div className="mt-6">
                    <EmptyBox title={tp('page.instructor_no_live_sessions')} description={tp('page.instructor_no_live_sessions_hint')} />
                </div>
            ) : (
                <>
                    {sessions.length > 1 && (
                        <div className="mt-6 max-w-md">
                            <label htmlFor="instructor-livehost-1" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-[#97a6c6]">
                                {tp('page.instructor_session_to_host')}
                            </label>
                            <select id="instructor-livehost-1" className={inputCls} value={session.id} onChange={(e) => setSelectedId(Number(e.target.value))}>
                                {sessions.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.title} — {s.when} {s.time}
                                        {s.status === 'live' ? ' (LIVE)' : ''}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div className="mt-6 grid items-start gap-5 xl:grid-cols-3">
                        <div className="min-w-0 space-y-5 xl:col-span-2">
                            <LmsCard className="overflow-hidden">
                                <div className="flex aspect-video flex-col items-center justify-center gap-3 bg-slate-950 p-6 text-center">
                                    {live ? (
                                        <>
                                            <span className="flex items-center gap-2 rounded-full bg-rose-600 px-3 py-1 text-xs font-extrabold text-white">
                                                <Radio className="size-3.5 animate-pulse" />{' '}
                                                {tp('page.instructor_live_viewers', { count: room?.attendance_count ?? session.joined })}
                                            </span>
                                            <p className="text-lg font-extrabold text-white">{session.title}</p>
                                            <p className="text-sm text-slate-300">{tp('page.instructor_class_running')}</p>
                                            {recording && <Pill tone="rose">{tp('page.instructor_recording_now')}</Pill>}
                                            {sharing && <Pill tone="blue">{tp('page.instructor_sharing_screen_now')}</Pill>}
                                        </>
                                    ) : (
                                        <>
                                            <span className="flex items-center gap-2 rounded-full bg-slate-700 px-3 py-1 text-xs font-extrabold text-slate-200">
                                                <Users className="size-3.5" /> {tp('page.instructor_viewers_zero')}
                                            </span>
                                            <p className="text-lg font-extrabold text-white">{tp('page.instructor_class_not_started')}</p>
                                            <p className="max-w-md text-sm text-slate-300">{tp('page.instructor_class_not_started_hint')}</p>
                                        </>
                                    )}
                                </div>
                                <div className="flex flex-wrap gap-2.5 p-4">
                                    {live ? (
                                        <button
                                            type="button"
                                            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                            onClick={end}
                                        >
                                            <Square className="size-4" /> {tp('page.instructor_end_class')}
                                        </button>
                                    ) : (
                                        <button type="button" className={btnAccentCls} onClick={start}>
                                            <Play className="size-4" /> {tp('page.instructor_start_class')}
                                        </button>
                                    )}
                                    <button aria-pressed={sharing} type="button" className={btnGhostCls} onClick={() => setSharing(!sharing)} disabled={!live}>
                                        <MonitorUp className="size-4" /> {sharing ? tp('page.instructor_stop_sharing') : tp('page.instructor_share_screen')}
                                    </button>
                                    <button
                                        aria-pressed={recording}
                                        type="button"
                                        className={btnGhostCls}
                                        onClick={() => setRecording(!recording)}
                                        disabled={!live}
                                    >
                                        <Mic className="size-4" /> {recording ? tp('page.instructor_stop_recording') : tp('page.instructor_start_recording')}
                                    </button>
                                </div>
                            </LmsCard>

                            <SectionCard title={tp('page.instructor_raised_hands_title', { count: room?.raised_hands.length ?? 0 })}>
                                {!live ? (
                                    <p className={`text-sm ${mutedCls}`}>{tp('page.instructor_raise_hand_hint')}</p>
                                ) : (room?.raised_hands ?? []).length === 0 ? (
                                    <p className={`text-sm ${mutedCls}`}>{tp('page.instructor_no_raised_hands')}</p>
                                ) : (
                                    <div className="space-y-2">
                                        {room!.raised_hands.map((h) => (
                                            <div key={h.id} className="flex items-center gap-3">
                                                <Avatar init={h.name.slice(0, 2).toUpperCase()} color="#f59e0b" size="sm" />
                                                <span className={`flex-1 text-sm font-bold ${inkCls}`}>{h.name}</span>
                                                <span className={`text-[.76rem] font-semibold ${mutedCls}`}>{h.raised_at}</span>
                                                <Hand className="size-4 text-amber-500" />
                                                <button type="button" className={btnGhostCls} onClick={() => lowerHand(h.id)}>
                                                    {tp('page.instructor_lower_hand')}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </SectionCard>
                        </div>

                        <div className="min-w-0 space-y-5">
                            <SectionCard title={tp('page.instructor_attendees_title', { count: room?.attendance_count ?? 0 })}>
                                {!live ? (
                                    <p className={`text-sm ${mutedCls}`}>{tp('page.instructor_attendees_hint')}</p>
                                ) : (room?.attendees ?? []).length === 0 ? (
                                    <p className={`text-sm ${mutedCls}`}>{tp('page.instructor_no_attendees')}</p>
                                ) : (
                                    <div className="space-y-2.5">
                                        {room!.attendees.map((a) => (
                                            <div key={a.user_id} className="flex items-center gap-3">
                                                <Avatar init={a.initials} color={a.color} size="sm" />
                                                <span className={`flex-1 text-sm font-bold ${inkCls}`}>{a.name}</span>
                                                {a.hand_raised && <Hand className="size-4 text-amber-500" />}
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <p className={`mt-3 text-[.78rem] ${mutedCls}`}>{tp('page.instructor_total_participants', { count: session.joined })}</p>
                            </SectionCard>

                            <SectionCard title="Live Chat">
                                <div ref={chatBoxRef} className="max-h-64 space-y-3 overflow-y-auto">
                                    {(room?.chat ?? []).length === 0 ? (
                                        <p className={`text-sm ${mutedCls}`}>
                                            {live ? tp('page.instructor_chat_empty_live') : tp('page.instructor_chat_empty_offline')}
                                        </p>
                                    ) : (
                                        room!.chat.map((m) => (
                                            <div key={m.id}>
                                                <p className={`text-[.78rem] font-bold ${inkCls}`}>
                                                    {m.name}
                                                    {m.is_host && (
                                                        <span className="ml-1.5 rounded-full bg-teal-100 px-1.5 py-0.5 text-[10px] font-extrabold text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
                                                            HOST
                                                        </span>
                                                    )}
                                                    <span className={`ml-1.5 font-semibold ${mutedCls}`}>{m.time}</span>
                                                </p>
                                                <p className={`mt-0.5 text-[.86rem] leading-relaxed ${mutedCls}`}>{m.message}</p>
                                            </div>
                                        ))
                                    )}
                                </div>
                                <div className="mt-3 flex gap-2">
                                    <input
                                        aria-label={tp('page.instructor_write_message')}
                                        className="h-10 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-[#1e2c52] dark:bg-[#070d1f] dark:text-[#e9eefb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                        placeholder={tp('page.instructor_write_message_placeholder')}
                                        value={msg}
                                        disabled={!live}
                                        onChange={(e) => setMsg(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') send();
                                        }}
                                    />
                                    <button type="button" className={btnAccentCls} onClick={send} disabled={!live}>
                                        <Send className="size-4" /> {tp('page.send_action')}
                                    </button>
                                </div>
                            </SectionCard>
                        </div>
                    </div>
                </>
            )}
        </LmsShell>
    );
}

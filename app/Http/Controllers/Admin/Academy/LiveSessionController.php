<?php

namespace App\Http\Controllers\Admin\Academy;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\LiveAttendance;
use App\Models\LiveSession;
use App\Models\SessionRecording;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LiveSessionController extends Controller
{
    // ---- Admin ----

    public function index(): Response
    {
        $sessions = LiveSession::query()
            ->with(['course:id,title', 'instructor:id,name'])
            ->withCount('attendances')
            ->orderBy('scheduled_at')
            ->paginate(50)
            ->withQueryString()
            ->through(fn (LiveSession $s) => $s->toDisplayArray());

        return Inertia::render('Admin/Academy/Live/Index', [
            'sessions' => $sessions,
            'instructors' => User::role('instructor')->orderBy('name')->get(['id', 'name'])->values(),
            'courses' => Course::orderBy('title')->get(['id', 'title'])->values(),
            'recordings' => SessionRecording::query()
                ->with(['session:id,title,scheduled_at,course_id', 'session.instructor:id,name'])
                ->latest()
                ->paginate(50, ['*'], 'recordings_page')
                ->withQueryString()
                ->through(fn (SessionRecording $r) => $r->toDisplayArray()),
            'stats' => [
                'total' => LiveSession::count(),
                'upcoming' => LiveSession::where('status', LiveSession::STATUS_SCHEDULED)->count(),
                'live' => LiveSession::where('status', LiveSession::STATUS_LIVE)->count(),
                'ended' => LiveSession::where('status', LiveSession::STATUS_ENDED)->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate($this->rules());

        LiveSession::create($data);

        return back()->with('success', 'Live session စီစဉ်ပြီးပါပြီ။');
    }

    public function update(Request $request, LiveSession $liveSession): RedirectResponse
    {
        $data = $request->validate($this->rules());

        $liveSession->update($data);

        return back()->with('success', 'Live session ပြင်ဆင်ပြီးပါပြီ။');
    }

    public function destroy(LiveSession $liveSession): RedirectResponse
    {
        $liveSession->delete();

        return back()->with('success', 'Live session ဖျက်ပြီးပါပြီ။');
    }

    public function start(LiveSession $liveSession): RedirectResponse
    {
        if ($liveSession->status !== LiveSession::STATUS_SCHEDULED) {
            return back()->withErrors(['status' => 'စီစဉ်ထားသော session ကိုသာ စတင်နိုင်ပါတယ်။']);
        }

        $liveSession->update(['status' => LiveSession::STATUS_LIVE]);

        return back()->with('success', 'Live session စတင်ပါပြီ။');
    }

    public function end(LiveSession $liveSession): RedirectResponse
    {
        if ($liveSession->status !== LiveSession::STATUS_LIVE) {
            return back()->withErrors(['status' => 'ထုတ်လွှင့်နေသော session ကိုသာ ပြီးဆုံးနိုင်ပါတယ်။']);
        }

        $liveSession->update(['status' => LiveSession::STATUS_ENDED]);
        LiveAttendance::closeOpenForSession($liveSession->id);

        return back()->with('success', 'Live session ပြီးဆုံးပါပြီ။');
    }

    public function cancel(LiveSession $liveSession): RedirectResponse
    {
        if (! in_array($liveSession->status, [LiveSession::STATUS_SCHEDULED, LiveSession::STATUS_LIVE], true)) {
            return back()->withErrors(['status' => 'ဤ session ကို ဖျက်သိမ်း၍ မရပါ။']);
        }

        $liveSession->update(['status' => LiveSession::STATUS_CANCELLED]);
        LiveAttendance::closeOpenForSession($liveSession->id);

        return back()->with('success', 'Live session ဖျက်သိမ်းပြီးပါပြီ။');
    }

    public function restore(LiveSession $liveSession): RedirectResponse
    {
        if ($liveSession->status !== LiveSession::STATUS_CANCELLED) {
            return back()->withErrors(['status' => 'ဖျက်သိမ်းထားသော session ကိုသာ ပြန်ဖွင့်နိုင်ပါတယ်။']);
        }

        $liveSession->update(['status' => LiveSession::STATUS_SCHEDULED]);

        return back()->with('success', 'Live session ပြန်ဖွင့်ပြီးပါပြီ။');
    }

    // ---- Instructor (own sessions only) ----

    public function instructorIndex(Request $request): Response
    {
        $sessions = LiveSession::query()
            ->with(['course:id,title', 'instructor:id,name'])
            ->withCount('attendances')
            ->where('instructor_id', $request->user()->id)
            ->whereIn('status', [LiveSession::STATUS_SCHEDULED, LiveSession::STATUS_LIVE])
            ->orderBy('scheduled_at')
            ->get()
            ->map(fn (LiveSession $s) => $s->toDisplayArray())
            ->values();

        return Inertia::render('Instructor/LiveHost/Index', [
            'sessions' => $sessions,
        ]);
    }

    public function instructorStart(Request $request, LiveSession $liveSession): RedirectResponse
    {
        $this->authorizeOwnSession($request, $liveSession);

        return $this->start($liveSession);
    }

    public function instructorEnd(Request $request, LiveSession $liveSession): RedirectResponse
    {
        $this->authorizeOwnSession($request, $liveSession);

        return $this->end($liveSession);
    }

    // ---- Student (read-only) ----

    public function studentIndex(Request $request): Response
    {
        // Students only see course-less sessions plus sessions of courses
        // they are enrolled in (active/completed).
        $enrolledCourseIds = Enrollment::query()
            ->where('student_id', $request->user()->id)
            ->whereIn('status', ['active', 'completed'])
            ->pluck('course_id');
        $visible = fn ($q) => $q->whereNull('course_id')->orWhereIn('course_id', $enrolledCourseIds);

        $upcoming = LiveSession::query()
            ->where($visible)
            ->with(['course:id,title', 'instructor:id,name'])
            ->withCount('attendances')
            ->whereIn('status', [LiveSession::STATUS_SCHEDULED, LiveSession::STATUS_LIVE])
            ->orderBy('scheduled_at')
            ->paginate(50, ['*'], 'upcoming_page')
            ->withQueryString()
            ->through(fn (LiveSession $s) => $s->toDisplayArray());

        // Real recordings attached to sessions, with real view counts,
        // plus ended sessions that have no recording yet (shown without
        // a video link, so they don't vanish from the recordings tab).
        // The two sets are UNIONed in SQL so the tab paginates server-side
        // (50/page, recordings_page) instead of loading every row.
        // Ordering matches the old in-PHP merge: session date desc, then
        // recordings before unrecorded sessions on the same day, then
        // newest recording / latest session first.
        $visibleSessions = fn ($q) => $q
            ->whereNull('live_sessions.course_id')
            ->orWhereIn('live_sessions.course_id', $enrolledCourseIds);

        $recordings = DB::table('session_recordings')
            ->join('live_sessions', 'live_sessions.id', '=', 'session_recordings.live_session_id')
            ->join('users', 'users.id', '=', 'live_sessions.instructor_id')
            ->where($visibleSessions)
            ->select([
                'session_recordings.id as id',
                'session_recordings.live_session_id as live_session_id',
                'session_recordings.title as title',
                'session_recordings.video_url as video_url',
                'session_recordings.duration as duration',
                'session_recordings.views as views',
                'live_sessions.title as session_title',
                'users.name as instructor',
                DB::raw('DATE(live_sessions.scheduled_at) as date'),
                DB::raw('COALESCE(live_sessions.course_id, 0) as course'),
                'live_sessions.duration_minutes as duration_minutes',
                DB::raw('0 as is_unrecorded'),
                'session_recordings.created_at as sort_ts',
            ]);

        $unrecorded = DB::table('live_sessions')
            ->join('users', 'users.id', '=', 'live_sessions.instructor_id')
            ->where($visibleSessions)
            ->where('live_sessions.status', LiveSession::STATUS_ENDED)
            ->whereNotExists(fn ($q) => $q->select(DB::raw(1))
                ->from('session_recordings')
                ->whereColumn('session_recordings.live_session_id', 'live_sessions.id'))
            ->select([
                DB::raw('0 as id'),
                'live_sessions.id as live_session_id',
                'live_sessions.title as title',
                DB::raw('NULL as video_url'),
                DB::raw("'' as duration"),
                DB::raw('0 as views'),
                'live_sessions.title as session_title',
                'users.name as instructor',
                DB::raw('DATE(live_sessions.scheduled_at) as date'),
                DB::raw('COALESCE(live_sessions.course_id, 0) as course'),
                'live_sessions.duration_minutes as duration_minutes',
                DB::raw('1 as is_unrecorded'),
                'live_sessions.scheduled_at as sort_ts',
            ]);

        $recorded = DB::query()
            ->fromSub($recordings->unionAll($unrecorded), 'recorded_rows')
            ->orderByDesc('date')
            ->orderBy('is_unrecorded')
            ->orderByDesc('sort_ts')
            ->orderByDesc('live_session_id')
            ->orderByDesc('id')
            ->paginate(50, ['*'], 'recordings_page')
            ->withQueryString()
            ->through(fn ($row) => [
                'id' => (int) $row->id,
                'live_session_id' => (int) $row->live_session_id,
                'title' => $row->title,
                'video_url' => $row->video_url,
                'duration' => $row->duration ?? '',
                'dur' => (int) $row->id > 0
                    ? ($row->duration ?? '')
                    : $this->formatDuration($row->duration_minutes !== null ? (int) $row->duration_minutes : null),
                'views' => (int) $row->views,
                'session_title' => $row->session_title,
                'instructor' => $row->instructor ?? '',
                'date' => $row->date ?? '',
                'course' => (int) $row->course,
            ]);

        return Inertia::render('Student/LiveClasses/Index', [
            'upcoming' => $upcoming,
            'recorded' => $recorded,
        ]);
    }

    public function studentShow(Request $request, LiveSession $liveSession): Response
    {
        if ($liveSession->status === LiveSession::STATUS_CANCELLED) {
            abort(404);
        }

        if ($liveSession->course_id !== null) {
            $enrolled = Enrollment::query()
                ->where('student_id', $request->user()->id)
                ->where('course_id', $liveSession->course_id)
                ->whereIn('status', ['active', 'completed'])
                ->exists();

            abort_unless($enrolled, 403, 'You are not enrolled in this course.');
        }

        $liveSession->load(['course:id,title', 'instructor:id,name']);
        $liveSession->loadCount('attendances');

        $recordings = SessionRecording::query()
            ->with(['session:id,title,scheduled_at,course_id', 'session.instructor:id,name'])
            ->where('live_session_id', $liveSession->id)
            ->latest()
            ->get()
            ->map(fn (SessionRecording $r) => $r->toDisplayArray())
            ->values();

        return Inertia::render('Student/LiveClasses/Show', [
            'live' => $liveSession->toDisplayArray(),
            'recordings' => $recordings,
        ]);
    }

    private function formatDuration(?int $minutes): string
    {
        if (! $minutes) {
            return '0:00';
        }

        return sprintf('%d:%02d', intdiv($minutes, 60), $minutes % 60);
    }

    private function authorizeOwnSession(Request $request, LiveSession $liveSession): void
    {
        if ($liveSession->instructor_id !== $request->user()->id) {
            abort(403, 'မိမိ၏ session ကိုသာ စီမံနိုင်ပါတယ်။');
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(): array
    {
        return [
            'course_id' => ['nullable', 'exists:courses,id'],
            'instructor_id' => ['required', 'exists:users,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'scheduled_at' => ['required', 'date'],
            'duration_minutes' => ['required', 'integer', 'min:1', 'max:1440'],
            'meeting_url' => ['nullable', 'url', 'max:2048'],
            'status' => ['sometimes', Rule::in(LiveSession::STATUSES)],
            'max_participants' => ['nullable', 'integer', 'min:1'],
        ];
    }
}

<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\ProjectTask;
use App\Models\SystemLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TaskController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $client = $user->client;

        if (! $client) {
            return Inertia::render('Client/Tasks/Index', [
                'tasks' => collect(),
            ]);
        }

        $tasks = ProjectTask::query()
            ->whereHas('milestone.project', fn ($q) => $q->where('client_id', $client->id))
            ->with(['milestone:id,title,project_id', 'milestone.project:id,title', 'assignee:id,name,email'])
            ->filter($request->only(['status', 'priority', 'search']))
            ->orderBy('priority', 'desc')
            ->orderBy('due_date')
            ->paginate(20);

        return Inertia::render('Client/Tasks/Index', [
            'tasks' => $tasks,
            'filters' => $request->only(['status', 'priority', 'search']),
            'statuses' => ['todo', 'in_progress', 'review', 'completed', 'cancelled'],
            'priorities' => [1 => 'Low', 2 => 'Medium', 3 => 'High', 4 => 'Urgent'],
        ]);
    }

    public function show(Request $request, ProjectTask $task): Response
    {
        $this->authorize('view', $task->milestone->project);
        $task->load(['milestone.project:id,title,client_id', 'assignee:id,name,email', 'comments.user:id,name']);

        $activity = SystemLog::query()
            ->where('event', 'like', 'project.task%')
            ->where('context->subject_type', 'ProjectTask')
            ->where('context->id', $task->id)
            ->with('user:id,name')
            ->latest()
            ->limit(50)
            ->get(['id', 'user_id', 'event', 'message', 'created_at']);

        return Inertia::render('Client/Tasks/Show', [
            'task' => $task,
            'activity' => $activity,
        ]);
    }
}

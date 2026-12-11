<?php

namespace App\Http\Controllers\Admin\Solutions;

use App\Http\Controllers\Controller;
use App\Models\ProjectMilestone;
use App\Models\ProjectTask;
use App\Models\User;
use App\Support\ActivityLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Admin CRUD for project tasks (previously tasks could only be seeded or
 * created implicitly). Writes are authorized through the parent project,
 * matching MilestoneController.
 */
class TaskController extends Controller
{
    public const STATUSES = ['todo', 'in_progress', 'review', 'completed', 'cancelled'];

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', ProjectTask::class);

        $tasks = ProjectTask::query()
            ->with(['milestone:id,project_id,title', 'milestone.project:id,title', 'assignee:id,name,email'])
            ->filter($request->only(['status', 'priority', 'search']))
            ->when($request->filled('milestone_id'), fn ($q) => $q->where('milestone_id', $request->integer('milestone_id')))
            ->orderByDesc('priority')
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Admin/Solutions/Tasks/Index', [
            'tasks' => $tasks,
            'filters' => $request->only(['status', 'priority', 'search', 'milestone_id']),
            'statuses' => self::STATUSES,
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', ProjectTask::class);

        return Inertia::render('Admin/Solutions/Tasks/Create', $this->formOptions());
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateTask($request);
        $milestone = ProjectMilestone::query()->findOrFail($validated['milestone_id']);
        $this->authorize('update', $milestone->project);

        $task = ProjectTask::create($validated);
        ActivityLog::record('project.task_created', 'Created task '.$task->title, $task);

        return redirect()->route('admin.solutions.tasks.index')->with('success', 'Task created.');
    }

    public function edit(ProjectTask $task): Response
    {
        $this->authorize('update', $task);
        $task->load(['milestone:id,project_id,title', 'assignee:id,name,email']);

        return Inertia::render('Admin/Solutions/Tasks/Edit', [
            'task' => $task,
            ...$this->formOptions(),
        ]);
    }

    public function update(Request $request, ProjectTask $task): RedirectResponse
    {
        $this->authorize('update', $task);
        $validated = $this->validateTask($request);

        if ($validated['milestone_id'] !== $task->milestone_id) {
            $milestone = ProjectMilestone::query()->findOrFail($validated['milestone_id']);
            $this->authorize('update', $milestone->project);
        }

        $task->update($validated);
        ActivityLog::record('project.task_updated', 'Updated task '.$task->title, $task);

        return redirect()->route('admin.solutions.tasks.index')->with('success', 'Task updated.');
    }

    public function destroy(ProjectTask $task): RedirectResponse
    {
        $this->authorize('delete', $task);
        $title = $task->title;
        $task->delete();
        ActivityLog::record('project.task_deleted', 'Deleted task '.$title, level: 'warning');

        return redirect()->route('admin.solutions.tasks.index')->with('success', 'Task deleted.');
    }

    private function validateTask(Request $request): array
    {
        return $request->validate([
            'milestone_id' => ['required', 'integer', 'exists:project_milestones,id'],
            'assigned_to' => ['nullable', 'integer', 'exists:users,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'status' => ['required', 'string', 'in:'.implode(',', self::STATUSES)],
            'priority' => ['required', 'integer', 'min:0', 'max:5'],
            'due_date' => ['nullable', 'date'],
        ]);
    }

    private function formOptions(): array
    {
        return [
            'milestones' => ProjectMilestone::query()
                ->with('project:id,title')
                ->orderBy('project_id')
                ->get(['id', 'project_id', 'title']),
            'users' => User::query()
                ->whereHas('roles', fn ($q) => $q->whereIn('name', ['admin', 'staff', 'instructor']))
                ->orderBy('name')
                ->get(['id', 'name', 'email']),
            'statuses' => self::STATUSES,
        ];
    }
}

<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\ProjectTask;
use App\Models\ProjectTaskComment;
use App\Support\ActivityLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class TaskCommentController extends Controller
{
    public function store(Request $request, ProjectTask $task): RedirectResponse
    {
        $this->authorize('comment', $task);
        $validated = $request->validate([
            'body' => ['required', 'string', 'max:5000'],
        ]);

        $comment = $task->comments()->create([
            'user_id' => $request->user()->id,
            'body' => $validated['body'],
        ]);

        ActivityLog::record('project.task_commented', 'Commented on task '.$task->title, $task);

        return back()->with('success', 'Comment added.');
    }

    public function destroy(Request $request, ProjectTask $task, ProjectTaskComment $comment): RedirectResponse
    {
        abort_unless($comment->project_task_id === $task->id, 404);
        abort_unless($comment->user_id === $request->user()->id || $request->user()->hasRole('admin'), 403);

        $comment->delete();

        return back()->with('success', 'Comment deleted.');
    }
}

<?php

namespace App\Http\Controllers\Admin\Solutions;

use App\Http\Controllers\Controller;
use App\Models\MilestoneAttachment;
use App\Models\ProjectMilestone;
use App\Notifications\MilestoneAssigned;
use App\Support\ActivityLog;
use App\Support\DownloadName;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MilestoneController extends Controller
{
    public function update(Request $request, ProjectMilestone $milestone): RedirectResponse
    {
        $this->authorize('update', $milestone->project);
        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'status' => ['sometimes', 'string', 'in:pending,in_progress,completed,cancelled'],
            'completion_percentage' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'start_date' => ['nullable', 'date'],
            'due_date' => ['nullable', 'date'],
            'assigned_to' => ['nullable', 'integer', 'exists:users,id'],
        ]);

        $previousAssignee = $milestone->assigned_to;
        $milestone->update($validated);

        if ($milestone->assigned_to && $milestone->assigned_to !== $previousAssignee) {
            $milestone->assignee?->notify(new MilestoneAssigned($milestone));
        }

        ActivityLog::record('project.milestone_updated', 'Updated milestone '.$milestone->title, $milestone);

        return back()->with('success', 'Milestone updated.');
    }

    public function storeAttachment(Request $request, ProjectMilestone $milestone): RedirectResponse
    {
        $this->authorize('update', $milestone->project);
        $validated = $request->validate([
            'file' => ['required', 'file', 'max:20480', 'mimes:pdf,doc,docx,ppt,pptx,xls,xlsx,zip,txt,csv,png,jpg,jpeg'],
        ]);

        $file = $validated['file'];
        $path = $file->store('milestone-attachments/'.$milestone->id, 'local');

        $milestone->attachments()->create([
            'uploaded_by' => $request->user()->id,
            'file_path' => $path,
            'original_name' => DownloadName::sanitize($file->getClientOriginalName()),
            'file_type' => $file->getClientMimeType(),
            'file_size' => $file->getSize(),
        ]);

        return back()->with('success', 'Attachment uploaded.');
    }

    public function downloadAttachment(Request $request, ProjectMilestone $milestone, MilestoneAttachment $attachment): StreamedResponse
    {
        $this->authorize('view', $milestone->project);
        abort_unless($attachment->project_milestone_id === $milestone->id, 404);
        abort_unless(Storage::disk('local')->exists($attachment->file_path), 404);

        return Storage::disk('local')->download(
            $attachment->file_path,
            DownloadName::sanitize($attachment->original_name, basename($attachment->file_path)),
        );
    }

    public function destroyAttachment(Request $request, ProjectMilestone $milestone, MilestoneAttachment $attachment): RedirectResponse
    {
        $this->authorize('update', $milestone->project);
        abort_unless($attachment->project_milestone_id === $milestone->id, 404);

        Storage::disk('local')->delete($attachment->file_path);
        $attachment->delete();

        return back()->with('success', 'Attachment deleted.');
    }
}

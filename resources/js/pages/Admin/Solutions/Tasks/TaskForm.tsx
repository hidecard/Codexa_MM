import { useForm } from '@inertiajs/react';
import { Field, FormActions, Select, dateInputValue, inputCls, statusLabel, type UserRef } from '../_shared';

export type MilestoneRef = { id: number; project_id: number; title: string; project?: { id: number; title: string } | null };
export type TaskRow = {
    id: number;
    milestone_id: number;
    assigned_to: number | null;
    title: string;
    description: string | null;
    status: string;
    priority: number;
    due_date: string | null;
    milestone?: { id: number; title: string; project?: { id: number; title: string } | null } | null;
    assignee?: UserRef | null;
};

export default function TaskForm({ task, milestones, users, statuses }: { task?: TaskRow; milestones: MilestoneRef[]; users: UserRef[]; statuses: string[] }) {
    const form = useForm({
        milestone_id: task ? String(task.milestone_id) : '',
        assigned_to: task?.assigned_to ? String(task.assigned_to) : '',
        title: task?.title ?? '',
        description: task?.description ?? '',
        status: task?.status ?? 'todo',
        priority: task?.priority ?? 1,
        due_date: dateInputValue(task?.due_date),
    });

    const submit = () => {
        form.transform((data) => ({
            ...data,
            milestone_id: Number(data.milestone_id),
            assigned_to: data.assigned_to ? Number(data.assigned_to) : null,
            priority: Number(data.priority),
            due_date: data.due_date || null,
        }));
        if (task) {
            form.put(`/admin/solutions/tasks/${task.id}`);
        } else {
            form.post('/admin/solutions/tasks');
        }
    };

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                submit();
            }}
            className="grid gap-4 sm:grid-cols-2"
        >
            <Field label="Title" error={form.errors.title} className="sm:col-span-2">
                <input value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} className={inputCls} />
            </Field>
            <Field label="Milestone" error={form.errors.milestone_id}>
                <Select
                    value={form.data.milestone_id}
                    onChange={(v) => form.setData('milestone_id', v)}
                    placeholder="Select milestone"
                    options={milestones.map((m) => ({ value: m.id, label: `${m.project?.title ?? 'Project'} — ${m.title}` }))}
                />
            </Field>
            <Field label="Assigned to" error={form.errors.assigned_to}>
                <Select
                    value={form.data.assigned_to}
                    onChange={(v) => form.setData('assigned_to', v)}
                    placeholder="Unassigned"
                    options={users.map((u) => ({ value: u.id, label: `${u.name} (${u.email})` }))}
                />
            </Field>
            <Field label="Status" error={form.errors.status}>
                <Select
                    value={form.data.status}
                    onChange={(v) => form.setData('status', v)}
                    options={statuses.map((s) => ({ value: s, label: statusLabel(s) }))}
                />
            </Field>
            <Field label="Priority (0–5)" error={form.errors.priority}>
                <input
                    type="number"
                    min={0}
                    max={5}
                    value={form.data.priority}
                    onChange={(e) => form.setData('priority', Number(e.target.value))}
                    className={inputCls}
                />
            </Field>
            <Field label="Due date" error={form.errors.due_date}>
                <input type="date" value={form.data.due_date} onChange={(e) => form.setData('due_date', e.target.value)} className={inputCls} />
            </Field>
            <Field label="Description" error={form.errors.description} className="sm:col-span-2">
                <textarea
                    rows={4}
                    value={form.data.description}
                    onChange={(e) => form.setData('description', e.target.value)}
                    className={`${inputCls} h-auto py-2.5`}
                />
            </Field>
            <div className="sm:col-span-2">
                <FormActions processing={form.processing} submitLabel={task ? 'Save task' : 'Create task'} cancelHref="/admin/solutions/tasks" />
            </div>
        </form>
    );
}

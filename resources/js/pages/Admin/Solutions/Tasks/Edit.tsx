import { BackLink, FormCard, PageShell, type UserRef } from '../_shared';
import TaskForm, { type MilestoneRef, type TaskRow } from './TaskForm';

export default function Edit({ task, milestones, users, statuses }: { task: TaskRow; milestones: MilestoneRef[]; users: UserRef[]; statuses: string[] }) {
    return (
        <PageShell title={`Edit task — ${task.title}`} eyebrow="SOLUTIONS" actions={<BackLink href="/admin/solutions/tasks" label="Tasks" />}>
            <FormCard>
                <TaskForm task={task} milestones={milestones} users={users} statuses={statuses} />
            </FormCard>
        </PageShell>
    );
}

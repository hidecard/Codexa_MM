import { BackLink, FormCard, PageShell, type UserRef } from '../_shared';
import TaskForm, { type MilestoneRef } from './TaskForm';

export default function Create({ milestones, users, statuses }: { milestones: MilestoneRef[]; users: UserRef[]; statuses: string[] }) {
    return (
        <PageShell title="New task" eyebrow="SOLUTIONS" actions={<BackLink href="/admin/solutions/tasks" label="Tasks" />}>
            <FormCard>
                <TaskForm milestones={milestones} users={users} statuses={statuses} />
            </FormCard>
        </PageShell>
    );
}

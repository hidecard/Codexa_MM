import { formatDate } from '@/lib/format';
import { Pill, mutedCls } from '@/pages/Admin/Academy/_shared';
import { OverviewPage, OverviewTable, cellCls, rowCls, type Paginator } from '@/pages/Admin/_overview';

type Notification = {
    id: number;
    type: string;
    title: string;
    message: string | null;
    is_read: boolean;
    user: string | null;
    created_at: string | null;
};

export default function Index({
    notifications,
    unread_count,
}: {
    notifications: Paginator<Notification>;
    unread_count: number;
}) {
    return (
        <OverviewPage
            title="Notifications"
            eyebrow="Admin"
            description={`In-app notifications sent to users. ${unread_count} unread.`}
        >
            <OverviewTable
                items={notifications.data}
                paginator={notifications}
                emptyTitle="No notifications yet"
                emptyDescription="In-app notifications will appear here once sent."
                head={['Notification', 'Recipient', 'Type', 'State', 'Sent']}
                row={(n) => (
                    <tr key={n.id} className={rowCls}>
                        <td className={cellCls}>
                            <span className="font-bold">{n.title}</span>
                            {n.message && <span className={`block text-xs ${mutedCls}`}>{n.message}</span>}
                        </td>
                        <td className={cellCls}>{n.user ?? '—'}</td>
                        <td className={cellCls}>{n.type}</td>
                        <td className={cellCls}>
                            <Pill tone={n.is_read ? 'slate' : 'amber'}>{n.is_read ? 'read' : 'unread'}</Pill>
                        </td>
                        <td className={cellCls}>{n.created_at ? formatDate(n.created_at) : '—'}</td>
                    </tr>
                )}
            />
        </OverviewPage>
    );
}

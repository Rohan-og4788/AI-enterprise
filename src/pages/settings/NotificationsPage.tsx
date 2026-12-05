import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/common/FeedbackStates';
import { useAppStore } from '@/store/useAppStore';
import { AppNotification } from '@/types';
import { formatRelativeTime } from '@/utils/format';
import { toast } from 'sonner';

const CATEGORIES: ('All' | AppNotification['category'])[] = [
  'All',
  'Document Processing',
  'Team Invitations',
  'Document Sharing',
  'Security Alerts',
  'AI Activity',
];

export default function NotificationsPage() {
  const navigate = useNavigate();
  const notifications = useAppStore((s) => s.notifications);
  const markRead = useAppStore((s) => s.markNotificationRead);
  const markAllRead = useAppStore((s) => s.markAllNotificationsRead);
  const deleteNotification = useAppStore((s) => s.deleteNotification);

  const [category, setCategory] = useState<'All' | AppNotification['category']>('All');

  const filtered = useMemo(() => {
    if (category === 'All') return notifications;
    return notifications.filter((n) => n.category === category);
  }, [notifications, category]);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Stay informed about document indexing, team invites, sharing, and security events.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            markAllRead();
            toast.success('All notifications marked as read');
          }}
        >
          <CheckCheck className="h-4 w-4" />
          Mark All as Read
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <Button
            key={cat}
            size="sm"
            variant={category === cat ? 'default' : 'outline'}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="No notifications in this category"
          description="When new workspace events happen, they will appear here."
        />
      ) : (
        <Card>
          <CardContent className="p-0 divide-y divide-border/60">
            {filtered.map((n) => (
              <div
                key={n.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 ${
                  !n.read ? 'bg-primary/5' : ''
                }`}
              >
                <div
                  onClick={() => {
                    markRead(n.id);
                    if (n.link) navigate(n.link);
                  }}
                  className="space-y-1 cursor-pointer flex-1"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {!n.read && <span className="h-2 w-2 rounded-full bg-primary" />}
                    <span className="text-sm font-semibold">{n.title}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {n.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatRelativeTime(n.timestamp)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{n.description}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {!n.read && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => markRead(n.id)}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Mark Read
                    </Button>
                  )}
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => {
                      deleteNotification(n.id);
                      toast.info('Notification deleted');
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

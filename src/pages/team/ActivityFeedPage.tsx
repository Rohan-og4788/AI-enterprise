import { useMemo, useState } from 'react';
import { Activity, FileText, FolderKanban, Search, Shield, UserPlus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppStore } from '@/store/useAppStore';
import { formatRelativeTime } from '@/utils/format';

export default function ActivityFeedPage() {
  const activities = useAppStore((s) => s.activities);
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateRange, setDateRange] = useState('all');

  const filtered = useMemo(() => {
    return activities.filter((act) => {
      if (typeFilter !== 'all' && act.targetType !== typeFilter) return false;
      if (dateRange === '24h') {
        return Date.now() - new Date(act.timestamp).getTime() <= 86400000;
      }
      if (dateRange === '7d') {
        return Date.now() - new Date(act.timestamp).getTime() <= 7 * 86400000;
      }
      return true;
    });
  }, [activities, typeFilter, dateRange]);

  const iconFor = (type: string) => {
    switch (type) {
      case 'document':
        return FileText;
      case 'collection':
        return FolderKanban;
      case 'user':
        return UserPlus;
      case 'search':
        return Search;
      case 'security':
        return Shield;
      default:
        return Activity;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Organization Activity Feed</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track document uploads, team invitations, collection updates, and AI search events.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="h-9 w-40 text-xs">
              <SelectValue placeholder="Activity Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Events</SelectItem>
              <SelectItem value="document">Documents</SelectItem>
              <SelectItem value="collection">Collections</SelectItem>
              <SelectItem value="user">Team &amp; Invites</SelectItem>
              <SelectItem value="search">AI Searches</SelectItem>
            </SelectContent>
          </Select>

          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="h-9 w-36 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="24h">Last 24 Hours</SelectItem>
              <SelectItem value="7d">Last 7 Days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardContent className="p-5 divide-y divide-border/60">
          {filtered.map((act) => {
            const Icon = iconFor(act.targetType);
            return (
              <div key={act.id} className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm">
                      <strong className="text-foreground">{act.actor}</strong>{' '}
                      <span className="text-muted-foreground">{act.action}</span>{' '}
                      <span className="font-medium text-foreground">{act.target}</span>
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <Badge variant="outline" className="text-[10px]">
                        {act.department}
                      </Badge>
                      <span>{act.actorRole}</span>
                    </div>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">
                  {formatRelativeTime(act.timestamp)}
                </span>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}

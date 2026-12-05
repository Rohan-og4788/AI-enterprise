import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  Eye,
  FileText,
  FolderKanban,
  FolderPlus,
  HardDrive,
  MessageSquare,
  Search,
  Sparkles,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileTypeIcon, ProcessingStatusBadge } from '@/components/common/StatusBadge';
import { useAuthStore } from '@/store/useAuthStore';
import { useAppStore } from '@/store/useAppStore';
import { ANALYTICS_TREND_DATA, DOC_TYPE_DISTRIBUTION } from '@/mocks/data';
import { formatBytes, formatNumber, formatRelativeTime, formatShortDate, getGreeting } from '@/utils/format';

export default function DashboardOverviewPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const currentOrg = useAuthStore((s) => s.currentOrganization);

  const documents = useAppStore((s) => s.documents);
  const collections = useAppStore((s) => s.collections);
  const conversations = useAppStore((s) => s.conversations);
  const users = useAppStore((s) => s.users);
  const activities = useAppStore((s) => s.activities);
  const setActiveConversationId = useAppStore((s) => s.setActiveConversationId);

  const totalStorageUsed = useMemo(
    () => documents.reduce((sum, d) => sum + d.sizeBytes, 0) + 18.4 * 1024 * 1024 * 1024,
    [documents]
  );

  const mostAccessedDocs = useMemo(
    () => [...documents].sort((a, b) => b.views - a.views).slice(0, 5),
    [documents]
  );

  const stats = [
    {
      label: 'Total Documents',
      value: formatNumber(1088 + documents.length),
      delta: '+12.4% vs last month',
      icon: FileText,
      color: 'text-primary bg-primary/15',
    },
    {
      label: 'Knowledge Collections',
      value: String(collections.length),
      delta: 'Across 7 departments',
      icon: FolderKanban,
      color: 'text-secondary bg-secondary/15',
    },
    {
      label: 'Total Queries',
      value: '48,920',
      delta: '+18.2% sample trend',
      icon: Search,
      color: 'text-accent bg-accent/15',
    },
    {
      label: 'Active Team Members',
      value: String(users.filter((u) => u.status === 'Active').length + 135),
      delta: `${currentOrg.memberCount} licensed seats`,
      icon: Users,
      color: 'text-emerald-400 bg-emerald-500/15',
    },
    {
      label: 'Storage Used',
      value: formatBytes(totalStorageUsed),
      delta: `of ${formatBytes(currentOrg.storageLimitBytes)} quota`,
      icon: HardDrive,
      color: 'text-amber-400 bg-amber-500/15',
    },
    {
      label: 'AI Queries This Month',
      value: '6,412',
      delta: '96.4% citation rate (sample)',
      icon: Sparkles,
      color: 'text-primary bg-primary/15',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Quick Actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {getGreeting()}, {user.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Here&apos;s what&apos;s happening in your organization&apos;s knowledge workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="gradient" size="sm" onClick={() => navigate('/app/documents/upload')}>
            <Upload className="h-3.5 w-3.5" />
            Upload Document
          </Button>
          <Button variant="default" size="sm" onClick={() => navigate('/app/assistant')}>
            <Sparkles className="h-3.5 w-3.5" />
            Ask AI
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate('/app/search')}>
            <Search className="h-3.5 w-3.5" />
            Search Knowledge
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate('/app/collections')}>
            <FolderPlus className="h-3.5 w-3.5" />
            Create Collection
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate('/app/team')}>
            <UserPlus className="h-3.5 w-3.5" />
            Invite Member
          </Button>
        </div>
      </div>

      {/* 6 Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((st) => {
          const Icon = st.icon;
          return (
            <Card key={st.label} className="hover:border-primary/40 transition-colors">
              <CardContent className="p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">{st.label}</span>
                  <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${st.color}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                </div>
                <div className="text-xl font-bold tracking-tight">{st.value}</div>
                <div className="text-[11px] text-muted-foreground">{st.delta}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row 1: AI Query Activity + Document Upload Trends & Daily Search Volume */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>AI Query Activity &amp; Daily Search Volume</CardTitle>
              <CardDescription>
                7-day sample enterprise retrieval volume across Assistant &amp; Search
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-[10px]">
              Sample Metrics
            </Badge>
          </CardHeader>
          <CardContent className="h-72 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ANALYTICS_TREND_DATA}>
                <defs>
                  <linearGradient id="qGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="sGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="searches"
                  name="Search Volume"
                  stroke="#06B6D4"
                  strokeWidth={2}
                  fill="url(#sGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="queries"
                  name="AI Queries"
                  stroke="#6366F1"
                  strokeWidth={2}
                  fill="url(#qGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="pb-2">
            <CardTitle>Document Upload Trends</CardTitle>
            <CardDescription>New enterprise files ingested per day</CardDescription>
          </CardHeader>
          <CardContent className="h-72 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ANALYTICS_TREND_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="uploads" name="Uploaded Docs" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2: Document Type Distribution, Most Accessed Documents, Team Activity */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader className="pb-2">
            <CardTitle>Document Type Distribution</CardTitle>
            <CardDescription>Indexed formats across workspace</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={DOC_TYPE_DISTRIBUTION}
                    dataKey="count"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {DOC_TYPE_DISTRIBUTION.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              {DOC_TYPE_DISTRIBUTION.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <span className="font-semibold">{item.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader className="pb-3">
            <CardTitle>Most Accessed Documents</CardTitle>
            <CardDescription>Highest citation &amp; preview activity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {mostAccessedDocs.map((doc) => (
              <div
                key={doc.id}
                onClick={() => navigate(`/app/documents/${doc.id}`)}
                className="flex items-center justify-between gap-2 rounded-lg border border-border/60 p-2.5 hover:bg-muted/40 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileTypeIcon format={doc.format} className="h-8 w-8" />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold">{doc.name}</div>
                    <div className="text-[11px] text-muted-foreground">{doc.collectionName}</div>
                  </div>
                </div>
                <Badge variant="outline" className="shrink-0 text-[10px]">
                  <Eye className="h-3 w-3" />
                  {doc.views}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle>Team Activity</CardTitle>
              <CardDescription>Latest organization events</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/app/activity')}>
              View all
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {activities.slice(0, 5).map((act) => (
              <div key={act.id} className="flex items-start gap-2.5 text-xs">
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Activity className="h-3 w-3" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="leading-snug">
                    <strong className="text-foreground">{act.actor}</strong>{' '}
                    <span className="text-muted-foreground">{act.action}</span>{' '}
                    <span className="font-medium text-foreground">{act.target}</span>
                  </p>
                  <span className="text-[11px] text-muted-foreground">
                    {act.department} · {formatRelativeTime(act.timestamp)}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Recent Documents + Recent AI Conversations */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Documents</CardTitle>
              <CardDescription>Latest knowledge files uploaded to workspace</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/app/documents')}>
              All Documents
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="pb-2.5 font-medium">Document</th>
                    <th className="pb-2.5 font-medium">Type</th>
                    <th className="pb-2.5 font-medium hidden sm:table-cell">Uploaded By</th>
                    <th className="pb-2.5 font-medium hidden md:table-cell">Date</th>
                    <th className="pb-2.5 font-medium">Status</th>
                    <th className="pb-2.5 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {documents.slice(0, 6).map((doc) => (
                    <tr key={doc.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-2.5 pr-3 font-medium max-w-[210px] truncate">
                        {doc.name}
                      </td>
                      <td className="py-2.5 pr-3">
                        <Badge variant="outline" className="text-[10px]">
                          {doc.format}
                        </Badge>
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-muted-foreground hidden sm:table-cell">
                        {doc.uploadedBy}
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-muted-foreground hidden md:table-cell">
                        {formatShortDate(doc.uploadDate)}
                      </td>
                      <td className="py-2.5 pr-3">
                        <ProcessingStatusBadge status={doc.status} />
                      </td>
                      <td className="py-2.5 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/app/documents/${doc.id}`)}
                        >
                          Open
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent AI Conversations</CardTitle>
              <CardDescription>Resume recent enterprise chat threads</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/app/assistant')}>
              New Chat
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {conversations.slice(0, 5).map((conv) => (
              <div
                key={conv.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border/70 p-3 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{conv.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {conv.messages.length} messages · {formatRelativeTime(conv.updatedAt)}
                    </div>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setActiveConversationId(conv.id);
                    navigate('/app/assistant');
                  }}
                >
                  Open
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

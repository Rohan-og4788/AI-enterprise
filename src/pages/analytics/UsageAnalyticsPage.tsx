import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Clock,
  FileCheck2,
  HardDrive,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  ANALYTICS_TREND_DATA,
  DEPARTMENT_USAGE_DATA,
  POPULAR_SEARCH_QUERIES,
} from '@/mocks/data';
import { useAppStore } from '@/store/useAppStore';

export default function UsageAnalyticsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const isSearchAnalytics = location.pathname.includes('search-analytics');
  const documents = useAppStore((s) => s.documents);

  const [range, setRange] = useState('7d');
  const [customStart, setCustomStart] = useState('2026-11-29');
  const [customEnd, setCustomEnd] = useState('2026-12-05');

  const multiplier = range === 'today' ? 0.2 : range === '30d' ? 4.1 : range === '90d' ? 11.8 : 1;

  const kpis = [
    {
      label: 'Total AI Queries',
      value: Math.round(3230 * multiplier).toLocaleString(),
      icon: Sparkles,
      note: 'Sample metric',
    },
    {
      label: 'Documents Processed',
      value: Math.round(180 * multiplier + documents.length).toLocaleString(),
      icon: FileCheck2,
      note: '98.8% success',
    },
    {
      label: 'Total Active Users',
      value: range === 'today' ? '96' : '142',
      icon: Users,
      note: '96% seat utilization',
    },
    {
      label: 'Average Response Time',
      value: '745 ms',
      icon: Clock,
      note: 'Retrieval + synthesis',
    },
    {
      label: 'Storage Consumption',
      value: '18.5 GB',
      icon: HardDrive,
      note: 'of 100 GB enterprise quota',
    },
    {
      label: 'Search Success Rate',
      value: '96.4%',
      icon: Search,
      note: 'Queries with clicked citation',
    },
  ];

  const mostAccessed = [...documents].sort((a, b) => b.views - a.views).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">
              {isSearchAnalytics ? 'Search Analytics' : 'Usage Analytics'}
            </h1>
            <Badge variant="outline">Sample Workspace Data</Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Organization-wide knowledge engagement, query volume, and department adoption metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={range} onValueChange={setRange}>
            <SelectTrigger className="h-9 w-44 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="90d">Last 90 Days</SelectItem>
              <SelectItem value="custom">Custom Date Range</SelectItem>
            </SelectContent>
          </Select>

          {range === 'custom' && (
            <div className="flex items-center gap-1.5">
              <Input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="h-9 w-36 text-xs"
              />
              <span className="text-xs text-muted-foreground">to</span>
              <Input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="h-9 w-36 text-xs"
              />
            </div>
          )}
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label}>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{k.label}</span>
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <div className="text-xl font-bold">{k.value}</div>
                <div className="text-[11px] text-muted-foreground">{k.note}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-4 w-4 text-primary" />
              AI Queries Over Time &amp; User Activity
            </CardTitle>
            <CardDescription>Daily AI queries and active seats (sample metrics)</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ANALYTICS_TREND_DATA}>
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
                  dataKey="queries"
                  name="AI Queries"
                  stroke="#6366F1"
                  fill="#6366F1"
                  fillOpacity={0.2}
                />
                <Area
                  type="monotone"
                  dataKey="activeUsers"
                  name="Active Users"
                  stroke="#06B6D4"
                  fill="#06B6D4"
                  fillOpacity={0.15}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4 text-secondary" />
              Department-Wise Usage
            </CardTitle>
            <CardDescription>Queries &amp; indexed documents by department</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEPARTMENT_USAGE_DATA} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis
                  dataKey="department"
                  type="category"
                  width={110}
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="queries" name="Queries" fill="#8B5CF6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Upload Trends + Popular Queries + Most Accessed Docs */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-base">Document Upload Trends</CardTitle>
            <CardDescription>Ingestion volume across reporting window</CardDescription>
          </CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ANALYTICS_TREND_DATA}>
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
                <Line
                  type="monotone"
                  dataKey="uploads"
                  name="Uploads"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-base">Popular Search Queries</CardTitle>
            <CardDescription>Top organization search intents (sample)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {POPULAR_SEARCH_QUERIES.map((pq) => (
              <div
                key={pq.query}
                onClick={() => navigate(`/app/search?q=${encodeURIComponent(pq.query)}`)}
                className="flex items-center justify-between rounded-lg border border-border/70 p-2.5 text-xs hover:border-primary/40 cursor-pointer"
              >
                <span className="font-medium truncate pr-2">{pq.query}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-muted-foreground">{pq.count}x</span>
                  <Badge variant="success" className="text-[10px]">
                    {pq.successRate}%
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-base">Most Accessed Documents</CardTitle>
            <CardDescription>Highest workspace views &amp; citations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {mostAccessed.map((doc) => (
              <div
                key={doc.id}
                onClick={() => navigate(`/app/documents/${doc.id}`)}
                className="flex items-center justify-between rounded-lg border border-border/70 p-2.5 text-xs hover:border-primary/40 cursor-pointer"
              >
                <span className="font-medium truncate pr-2">{doc.name}</span>
                <Badge variant="outline" className="shrink-0 text-[10px]">
                  {doc.views} views
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

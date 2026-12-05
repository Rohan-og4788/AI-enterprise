import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Cpu,
  Quote,
  Sparkles,
  ThumbsUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ANALYTICS_TREND_DATA, DEPARTMENT_USAGE_DATA, MODEL_DISTRIBUTION_DATA } from '@/mocks/data';

export default function AIPerformancePage() {
  const metrics = [
    { label: 'AI Query Volume', value: '6,412', sub: 'This month (sample)', icon: Sparkles },
    { label: 'Retrieval Recall@5', value: '93.2%', sub: 'Hybrid RRF benchmark', icon: CheckCircle2 },
    { label: 'Average Response Time', value: '695 ms', sub: 'p95: 1,140 ms', icon: Clock },
    { label: 'Failed Queries', value: '1.2%', sub: '77 timeouts / no-context', icon: AlertCircle },
    { label: 'User Feedback Score', value: '94.8%', sub: 'Positive thumbs-up rate', icon: ThumbsUp },
    { label: 'Source Citation Rate', value: '98.1%', sub: 'Answers with citations', icon: Quote },
    { label: 'Token Usage', value: '26.9M', sub: 'Input + Output tokens', icon: Cpu },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">AI Performance Analytics</h1>
            <Badge variant="outline">Sample Telemetry</Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Monitor retrieval precision, response latency, token consumption, and model routing.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.label}>
              <CardContent className="p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">{m.label}</span>
                  <Icon className="h-3.5 w-3.5 text-primary" />
                </div>
                <div className="text-xl font-bold">{m.value}</div>
                <div className="text-[10px] text-muted-foreground">{m.sub}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle className="text-base">Average Response Time Trend (ms)</CardTitle>
            <CardDescription>End-to-end latency across retrieval and generation</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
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
                  dataKey="avgLatencyMs"
                  name="Avg Latency (ms)"
                  stroke="#06B6D4"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle className="text-base">Model Usage Distribution</CardTitle>
            <CardDescription>Share of enterprise queries &amp; token consumption by model</CardDescription>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-2 items-center gap-4">
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={MODEL_DISTRIBUTION_DATA}
                    dataKey="percentage"
                    nameKey="model"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {MODEL_DISTRIBUTION_DATA.map((entry) => (
                      <Cell key={entry.model} fill={entry.color} />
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
            <div className="space-y-3">
              {MODEL_DISTRIBUTION_DATA.map((m) => (
                <div key={m.model} className="rounded-lg border border-border p-3 space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center gap-1.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: m.color }}
                      />
                      {m.model}
                    </span>
                    <span>{m.percentage}%</span>
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {m.tokensMillions}M tokens processed (sample)
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">User Feedback Satisfaction by Department (%)</CardTitle>
          <CardDescription>Positive citation helpfulness score across teams</CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={DEPARTMENT_USAGE_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="department" tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <YAxis domain={[80, 100]} tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <RechartsTooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  borderColor: 'hsl(var(--border))',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="satisfaction" name="Satisfaction %" fill="#6366F1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

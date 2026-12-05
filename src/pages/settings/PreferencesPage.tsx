import { Moon, Sun } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppStore } from '@/store/useAppStore';
import { toast } from 'sonner';

export default function PreferencesPage() {
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const preferences = useAppStore((s) => s.preferences);
  const updatePreferences = useAppStore((s) => s.updatePreferences);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Preferences</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Customize workspace theme, regional settings, default landing page, and alerts.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>Choose between Dark Mode and Light Mode.</CardDescription>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
              theme === 'dark' ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted/40'
            }`}
          >
            <Moon className="h-5 w-5 text-primary" />
            <div>
              <div className="text-sm font-semibold">Dark Mode</div>
              <div className="text-xs text-muted-foreground">Deep slate &amp; indigo theme</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
              theme === 'light' ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted/40'
            }`}
          >
            <Sun className="h-5 w-5 text-amber-500" />
            <div>
              <div className="text-sm font-semibold">Light Mode</div>
              <div className="text-xs text-muted-foreground">Crisp high-contrast workspace</div>
            </div>
          </button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Regional &amp; Workspace Defaults</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Language</Label>
              <Select
                value={preferences.language}
                onValueChange={(v) => updatePreferences({ language: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="English (US)">English (US)</SelectItem>
                  <SelectItem value="English (UK)">English (UK)</SelectItem>
                  <SelectItem value="German (DE)">German (DE)</SelectItem>
                  <SelectItem value="French (FR)">French (FR)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Time Zone</Label>
              <Select
                value={preferences.timezone}
                onValueChange={(v) => updatePreferences({ timezone: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="America/Los_Angeles (UTC-08:00)">
                    America/Los_Angeles (UTC-08:00)
                  </SelectItem>
                  <SelectItem value="America/New_York (UTC-05:00)">
                    America/New_York (UTC-05:00)
                  </SelectItem>
                  <SelectItem value="Europe/London (UTC+00:00)">
                    Europe/London (UTC+00:00)
                  </SelectItem>
                  <SelectItem value="Asia/Kolkata (UTC+05:30)">
                    Asia/Kolkata (UTC+05:30)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Default Landing Page</Label>
            <Select
              value={preferences.defaultLandingPage}
              onValueChange={(v) => updatePreferences({ defaultLandingPage: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="/app">Dashboard Overview</SelectItem>
                <SelectItem value="/app/assistant">AI Assistant</SelectItem>
                <SelectItem value="/app/search">Knowledge Search</SelectItem>
                <SelectItem value="/app/documents">Documents Library</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notification Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            {
              key: 'processingAlerts' as const,
              title: 'Document Processing Updates',
              desc: 'Notify when uploads finish embedding or fail extraction',
            },
            {
              key: 'securityAlerts' as const,
              title: 'Security & Sign-in Alerts',
              desc: 'Notify on new sessions, role updates, or blocked attempts',
            },
            {
              key: 'emailDigest' as const,
              title: 'Weekly Knowledge Digest',
              desc: 'Receive a summary of top shared docs and workspace activity',
            },
            {
              key: 'aiInsights' as const,
              title: 'AI Retrieval Quality Insights',
              desc: 'Weekly breakdown of unanswered queries and knowledge gaps',
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between rounded-xl border border-border p-3.5"
            >
              <div>
                <div className="text-sm font-medium">{item.title}</div>
                <div className="text-xs text-muted-foreground">{item.desc}</div>
              </div>
              <Switch
                checked={preferences[item.key]}
                onCheckedChange={(v) => updatePreferences({ [item.key]: v })}
              />
            </div>
          ))}

          <div className="pt-2">
            <Button variant="gradient" onClick={() => toast.success('Preferences saved')}>
              Save Preferences
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

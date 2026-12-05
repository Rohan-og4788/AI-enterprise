import { useMemo, useState } from 'react';
import {
  Info,
  Key,
  Laptop,
  LogOut,
  Shield,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';
import { formatRelativeTime } from '@/utils/format';
import { toast } from 'sonner';

export default function SecurityDashboardPage() {
  const sessions = useAppStore((s) => s.sessions);
  const revokeSession = useAppStore((s) => s.revokeSession);
  const auditLogs = useAppStore((s) => s.auditLogs);
  const documents = useAppStore((s) => s.documents);
  const addAuditLog = useAppStore((s) => s.addAuditLog);

  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  const filteredLogs = useMemo(() => {
    if (categoryFilter === 'all') return auditLogs;
    return auditLogs.filter((l) => l.category === categoryFilter);
  }, [auditLogs, categoryFilter]);

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd.length < 8 || newPwd !== confirmPwd) {
      toast.error('Passwords must match and be at least 8 characters');
      return;
    }
    addAuditLog({
      event: 'Password Updated',
      category: 'Auth',
      user: user.name,
      userEmail: user.email,
      status: 'Success',
      details: 'User updated account password via Security Dashboard.',
    });
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
    toast.success('Password update request submitted');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Security &amp; Audit Logs</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Manage active sessions, two-factor authentication, access visibility, and enterprise audit trails.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary/5 p-3.5 text-xs text-muted-foreground">
        <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
        <span>
          Security policies, token validation, IP logging, and document access enforcement are
          executed server-side when connected to your enterprise backend. Frontend controls display
          and queue configuration states.
        </span>
      </div>

      <Tabs defaultValue="audit">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="audit">Audit Logs ({auditLogs.length})</TabsTrigger>
          <TabsTrigger value="sessions">Active Sessions &amp; Devices ({sessions.length})</TabsTrigger>
          <TabsTrigger value="auth">Password &amp; 2FA</TabsTrigger>
          <TabsTrigger value="access">Document Access Control</TabsTrigger>
        </TabsList>

        <TabsContent value="audit" className="space-y-4">
          <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-semibold">Workspace Audit Trail</div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-8 w-44 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Event Categories</SelectItem>
                <SelectItem value="Auth">Login Attempts / Auth</SelectItem>
                <SelectItem value="Document">Document Events</SelectItem>
                <SelectItem value="Permission">Permission Changes</SelectItem>
                <SelectItem value="Admin">Administrative Actions</SelectItem>
              </SelectContent>
            </Select>
          </Card>

          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="p-3.5 font-medium">Event</th>
                    <th className="p-3.5 font-medium">User</th>
                    <th className="p-3.5 font-medium hidden md:table-cell">Timestamp</th>
                    <th className="p-3.5 font-medium hidden lg:table-cell">IP Address</th>
                    <th className="p-3.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-muted/30">
                      <td className="p-3.5">
                        <div className="font-medium text-xs sm:text-sm">{log.event}</div>
                        <div className="text-[11px] text-muted-foreground">{log.details}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="text-xs font-medium">{log.user}</div>
                        <div className="text-[11px] text-muted-foreground">{log.userEmail}</div>
                      </td>
                      <td className="p-3.5 text-xs text-muted-foreground hidden md:table-cell">
                        {formatRelativeTime(log.timestamp)}
                      </td>
                      <td className="p-3.5 text-xs font-mono text-muted-foreground hidden lg:table-cell">
                        {log.ipAddress ?? 'Backend-supplied only'}
                      </td>
                      <td className="p-3.5">
                        <Badge
                          variant={
                            log.status === 'Success'
                              ? 'success'
                              : log.status === 'Warning'
                                ? 'warning'
                                : 'destructive'
                          }
                        >
                          {log.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Active Sessions &amp; Device Information</CardTitle>
              <CardDescription>Review signed-in devices and revoke unrecognized sessions.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {sessions.map((ses) => (
                <div
                  key={ses.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-foreground">
                      {ses.device.includes('iPhone') ? (
                        <Smartphone className="h-4 w-4" />
                      ) : (
                        <Laptop className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        {ses.device} · {ses.browser}
                        {ses.current && <Badge variant="success">Current Session</Badge>}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {ses.location} · {ses.lastActive}
                      </div>
                    </div>
                  </div>

                  {!ses.current && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        revokeSession(ses.id);
                        toast.success(`Revoked session on ${ses.device}`);
                      }}
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Revoke
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="auth" className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Key className="h-4 w-4 text-primary" />
                Password Management
              </CardTitle>
              <CardDescription>Rotate your workspace account password.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChangePassword} className="space-y-3">
                <div className="space-y-1">
                  <Label>Current Password</Label>
                  <Input
                    type="password"
                    value={currentPwd}
                    onChange={(e) => setCurrentPwd(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label>New Password</Label>
                  <Input
                    type="password"
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label>Confirm New Password</Label>
                  <Input
                    type="password"
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" variant="default">
                  Update Password
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Two-Factor Authentication (2FA)
              </CardTitle>
              <CardDescription>
                Add an authenticator TOTP verification step on sign-in.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-border p-4">
                <div>
                  <div className="text-sm font-semibold">Authenticator App (TOTP)</div>
                  <div className="text-xs text-muted-foreground">
                    Status: {user.mfaEnabled ? 'Enabled on your account' : 'Disabled'}
                  </div>
                </div>
                <Switch
                  checked={user.mfaEnabled}
                  onCheckedChange={(v) => {
                    updateProfile({ mfaEnabled: v });
                    toast.success(`2FA preference ${v ? 'enabled' : 'disabled'}`);
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Recovery codes and TOTP secret verification are provisioned by the backend auth
                service upon enrollment.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="access">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="h-4 w-4 text-primary" />
                Document Access Policies
              </CardTitle>
              <CardDescription>
                Overview of access classification labels across indexed documents.
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-border/60">
              {documents.slice(0, 8).map((doc) => (
                <div key={doc.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <div className="font-medium">{doc.name}</div>
                    <div className="text-muted-foreground">
                      {doc.collectionName} · Owner: {doc.uploadedBy}
                    </div>
                  </div>
                  <Badge variant="outline">{doc.accessLevel}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

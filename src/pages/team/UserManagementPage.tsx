import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Info, KeyRound, ShieldCheck, UserCog, UserPlus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAppStore } from '@/store/useAppStore';
import { PermissionKey, UserRole } from '@/types';
import { toast } from 'sonner';

const ROLES: UserRole[] = [
  'Super Admin',
  'Organization Admin',
  'Manager',
  'Employee',
  'Viewer',
];

const PERMISSIONS: { key: PermissionKey; label: string }[] = [
  { key: 'upload_documents', label: 'Upload Documents' },
  { key: 'view_documents', label: 'View Documents' },
  { key: 'delete_documents', label: 'Delete Documents' },
  { key: 'download_documents', label: 'Download Documents' },
  { key: 'share_documents', label: 'Share Documents' },
  { key: 'create_collections', label: 'Create Collections' },
  { key: 'manage_users', label: 'Manage Users' },
  { key: 'access_analytics', label: 'Access Analytics' },
  { key: 'manage_org_settings', label: 'Manage Organization Settings' },
];

export default function UserManagementPage() {
  const location = useLocation();
  const defaultTab = location.pathname.includes('/roles') ? 'matrix' : 'users';

  const users = useAppStore((s) => s.users);
  const updateUser = useAppStore((s) => s.updateUser);
  const inviteUser = useAppStore((s) => s.inviteUser);
  const rolePermissions = useAppStore((s) => s.rolePermissions);
  const toggleRolePermission = useAppStore((s) => s.toggleRolePermission);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('Employee');
  const [dept, setDept] = useState('Engineering');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Management &amp; Permissions</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Assign enterprise roles, department memberships, and configure the permission matrix.
          </p>
        </div>
        <Button variant="gradient" size="sm" onClick={() => setInviteOpen(true)}>
          <UserPlus className="h-4 w-4" />
          Invite User
        </Button>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
        <Info className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
        <span>
          <strong>Backend Enforcement Notice:</strong> This interface configures role definitions
          and permission metadata for your UI. Real authorization checks and document ACL
          enforcement must be validated server-side by your backend API.
        </span>
      </div>

      <Tabs defaultValue={defaultTab}>
        <TabsList>
          <TabsTrigger value="users" className="gap-1.5">
            <UserCog className="h-3.5 w-3.5" />
            Users &amp; Invitations ({users.length})
          </TabsTrigger>
          <TabsTrigger value="matrix" className="gap-1.5">
            <KeyRound className="h-3.5 w-3.5" />
            Permission Matrix
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="p-3.5 font-medium">User</th>
                    <th className="p-3.5 font-medium">Role Selector</th>
                    <th className="p-3.5 font-medium">Department Assignment</th>
                    <th className="p-3.5 font-medium">Account Status</th>
                    <th className="p-3.5 font-medium">MFA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-muted/30">
                      <td className="p-3.5">
                        <div className="font-medium">{u.name}</div>
                        <div className="text-xs text-muted-foreground">{u.email}</div>
                      </td>
                      <td className="p-3.5">
                        <Select
                          value={u.role}
                          onValueChange={(v) => {
                            updateUser(u.id, { role: v as UserRole });
                            toast.success(`Role changed to ${v}`);
                          }}
                        >
                          <SelectTrigger className="h-8 w-44 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ROLES.map((r) => (
                              <SelectItem key={r} value={r}>
                                {r}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="p-3.5">
                        <Select
                          value={u.department}
                          onValueChange={(v) => {
                            updateUser(u.id, { department: v });
                            toast.success(`Assigned ${u.name} to ${v}`);
                          }}
                        >
                          <SelectTrigger className="h-8 w-44 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {[
                              'Executive & Operations',
                              'Engineering',
                              'Human Resources',
                              'Finance',
                              'Legal',
                              'Marketing',
                              'Operations',
                            ].map((d) => (
                              <SelectItem key={d} value={d}>
                                {d}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="p-3.5">
                        <Select
                          value={u.status}
                          onValueChange={(v) =>
                            updateUser(u.id, { status: v as 'Active' | 'Invited' | 'Suspended' })
                          }
                        >
                          <SelectTrigger className="h-8 w-32 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Active">Active</SelectItem>
                            <SelectItem value="Invited">Invited</SelectItem>
                            <SelectItem value="Suspended">Suspended</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="p-3.5">
                        <Badge variant={u.mfaEnabled ? 'success' : 'outline'}>
                          {u.mfaEnabled ? 'Enabled' : 'Off'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="matrix">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Enterprise Role Permission Matrix
              </CardTitle>
              <CardDescription>
                Configure granular workspace capabilities per role.
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="p-3 font-medium">Permission</th>
                    {ROLES.map((r) => (
                      <th key={r} className="p-3 font-medium text-center">
                        {r}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {PERMISSIONS.map((perm) => (
                    <tr key={perm.key} className="hover:bg-muted/20">
                      <td className="p-3 font-medium text-xs sm:text-sm">{perm.label}</td>
                      {ROLES.map((r) => (
                        <td key={r} className="p-3 text-center">
                          <Switch
                            checked={rolePermissions[r][perm.key]}
                            disabled={r === 'Super Admin' && perm.key === 'manage_org_settings'}
                            onCheckedChange={() => {
                              toggleRolePermission(r, perm.key);
                              toast.info(`Updated "${perm.label}" for ${r}`);
                            }}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Invite User</DialogTitle>
            <DialogDescription>Provision a new seat in your organization.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Full Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Email</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Role</Label>
                <Select value={role} onValueChange={(v) => setRole(v as UserRole)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Department</Label>
                <Input value={dept} onChange={(e) => setDept(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!name.trim() || !email.includes('@')) {
                  toast.error('Enter a valid name and email');
                  return;
                }
                inviteUser({ name, email, role, department: dept });
                toast.success(`Invited ${email}`);
                setName('');
                setEmail('');
                setInviteOpen(false);
              }}
            >
              Send Invite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

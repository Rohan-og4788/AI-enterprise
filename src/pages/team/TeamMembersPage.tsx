import { useMemo, useState } from 'react';
import { Mail, MoreVertical, Search, Trash2, UserPlus } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useAppStore } from '@/store/useAppStore';
import { User, UserRole } from '@/types';
import { formatRelativeTime, getInitials } from '@/utils/format';
import { toast } from 'sonner';

const ROLES: UserRole[] = [
  'Super Admin',
  'Organization Admin',
  'Manager',
  'Employee',
  'Viewer',
];

export default function TeamMembersPage() {
  const users = useAppStore((s) => s.users);
  const inviteUser = useAppStore((s) => s.inviteUser);
  const updateUser = useAppStore((s) => s.updateUser);
  const removeUser = useAppStore((s) => s.removeUser);

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invName, setInvName] = useState('');
  const [invEmail, setInvEmail] = useState('');
  const [invRole, setInvRole] = useState<UserRole>('Employee');
  const [invDept, setInvDept] = useState('Engineering');
  const [confirmRemove, setConfirmRemove] = useState<User | null>(null);

  const departments = useMemo(() => Array.from(new Set(users.map((u) => u.department))), [users]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (deptFilter !== 'all' && u.department !== deptFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q)
      );
    });
  }, [users, search, deptFilter]);

  const handleInvite = () => {
    if (!invName.trim() || !invEmail.includes('@')) {
      toast.error('Please enter a valid name and work email');
      return;
    }
    inviteUser({
      name: invName.trim(),
      email: invEmail.trim(),
      role: invRole,
      department: invDept,
    });
    toast.success(`Invitation sent to ${invEmail.trim()}`);
    setInvName('');
    setInvEmail('');
    setInviteOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Team Members</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Collaborate with team members across departments and manage workspace invitations.
          </p>
        </div>
        <Button variant="gradient" size="sm" onClick={() => setInviteOpen(true)}>
          <UserPlus className="h-4 w-4" />
          Invite Member
        </Button>
      </div>

      <Card className="p-4 flex flex-wrap items-center gap-3 justify-between">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search team members..."
            className="pl-9 h-9"
          />
        </div>
        <Select value={deptFilter} onValueChange={setDeptFilter}>
          <SelectTrigger className="h-9 w-48 text-xs">
            <SelectValue placeholder="Filter by Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map((d) => (
              <SelectItem key={d} value={d}>
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="p-3.5 font-medium">Member</th>
                <th className="p-3.5 font-medium hidden md:table-cell">Department</th>
                <th className="p-3.5 font-medium">Role</th>
                <th className="p-3.5 font-medium">Status</th>
                <th className="p-3.5 font-medium hidden sm:table-cell">Last Active</th>
                <th className="p-3.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.map((member) => (
                <tr key={member.id} className="hover:bg-muted/30">
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="font-medium truncate">{member.name}</div>
                        <div className="text-xs text-muted-foreground truncate">{member.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 text-xs text-muted-foreground hidden md:table-cell">
                    {member.department}
                  </td>
                  <td className="p-3.5">
                    <Select
                      value={member.role}
                      onValueChange={(val) => {
                        updateUser(member.id, { role: val as UserRole });
                        toast.success(`Updated ${member.name}'s role to ${val}`);
                      }}
                    >
                      <SelectTrigger className="h-8 w-40 text-xs">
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
                    <Badge
                      variant={
                        member.status === 'Active'
                          ? 'success'
                          : member.status === 'Invited'
                            ? 'warning'
                            : 'destructive'
                      }
                    >
                      {member.status}
                    </Badge>
                  </td>
                  <td className="p-3.5 text-xs text-muted-foreground hidden sm:table-cell">
                    {formatRelativeTime(member.lastActive)}
                  </td>
                  <td className="p-3.5 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {member.status === 'Invited' && (
                          <DropdownMenuItem
                            onClick={() =>
                              toast.success(`Resent invitation email to ${member.email}`)
                            }
                          >
                            <Mail className="h-3.5 w-3.5" />
                            Resend Invitation
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-red-400"
                          onClick={() => setConfirmRemove(member)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove Member
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
            <DialogDescription>
              Send a workspace invitation with an assigned role and department.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Full Name</Label>
              <Input
                value={invName}
                onChange={(e) => setInvName(e.target.value)}
                placeholder="Jordan Taylor"
              />
            </div>
            <div className="space-y-1">
              <Label>Work Email</Label>
              <Input
                type="email"
                value={invEmail}
                onChange={(e) => setInvEmail(e.target.value)}
                placeholder="jordan.t@vanguardglobal.example"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Role</Label>
                <Select value={invRole} onValueChange={(v) => setInvRole(v as UserRole)}>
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
                <Input value={invDept} onChange={(e) => setInvDept(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleInvite}>Send Invitation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmRemove)}
        onOpenChange={(o) => !o && setConfirmRemove(null)}
        title="Remove Team Member"
        description={`Remove ${confirmRemove?.name} from this organization workspace?`}
        confirmLabel="Remove"
        destructive
        onConfirm={() => {
          if (confirmRemove) {
            removeUser(confirmRemove.id);
            toast.success(`${confirmRemove.name} removed`);
          }
        }}
      />
    </div>
  );
}

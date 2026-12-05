import { NavLink } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BookOpen,
  Building2,
  Check,
  ChevronsLeft,
  ChevronsRight,
  ChevronsUpDown,
  FileText,
  FolderKanban,
  HelpCircle,
  KeyRound,
  LayoutDashboard,
  MessageSquareText,
  Search,
  Share2,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingUp,
  UserCircle,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface NavSection {
  title: string;
  items: { label: string; to: string; icon: typeof LayoutDashboard; end?: boolean }[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: 'WORKSPACE',
    items: [
      { label: 'Overview', to: '/app', icon: LayoutDashboard, end: true },
      { label: 'AI Assistant', to: '/app/assistant', icon: MessageSquareText },
      { label: 'Knowledge Search', to: '/app/search', icon: Search },
      { label: 'Documents', to: '/app/documents', icon: FileText },
      { label: 'Collections', to: '/app/collections', icon: FolderKanban },
      { label: 'Knowledge Base', to: '/app/knowledge-base', icon: BookOpen },
    ],
  },
  {
    title: 'COLLABORATION',
    items: [
      { label: 'Team Members', to: '/app/team', icon: Users },
      { label: 'Shared Documents', to: '/app/shared', icon: Share2 },
      { label: 'Activity', to: '/app/activity', icon: Activity },
    ],
  },
  {
    title: 'ANALYTICS',
    items: [
      { label: 'Usage Analytics', to: '/app/analytics', icon: BarChart3 },
      { label: 'Search Analytics', to: '/app/search-analytics', icon: TrendingUp },
      { label: 'AI Performance', to: '/app/ai-performance', icon: Sparkles },
    ],
  },
  {
    title: 'ADMINISTRATION',
    items: [
      { label: 'User Management', to: '/app/users', icon: UserCog },
      { label: 'Roles & Permissions', to: '/app/roles', icon: KeyRound },
      { label: 'Organization Settings', to: '/app/org-settings', icon: Building2 },
      { label: 'Security & Audit Logs', to: '/app/security', icon: ShieldCheck },
    ],
  },
  {
    title: 'PERSONAL',
    items: [
      { label: 'My Profile', to: '/app/profile', icon: UserCircle },
      { label: 'Preferences', to: '/app/preferences', icon: Sliders },
      { label: 'Help & Support', to: '/app/help', icon: HelpCircle },
    ],
  },
];

export function Sidebar() {
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  const setCollapsed = useAppStore((s) => s.setSidebarCollapsed);
  const mobileOpen = useAppStore((s) => s.mobileSidebarOpen);
  const setMobileOpen = useAppStore((s) => s.setMobileSidebarOpen);

  const organizations = useAuthStore((s) => s.organizations);
  const currentOrg = useAuthStore((s) => s.currentOrganization);
  const switchOrganization = useAuthStore((s) => s.switchOrganization);

  const sidebarBody = (isMobile = false) => (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      {/* Top logo & collapse */}
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-3.5">
        <NavLink to="/app" onClick={() => isMobile && setMobileOpen(false)}>
          <BrandLogo collapsed={!isMobile && collapsed} />
        </NavLink>
        {isMobile ? (
          <Button variant="ghost" size="icon-sm" onClick={() => setMobileOpen(false)}>
            <X className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="text-muted-foreground hover:text-foreground"
          >
            {collapsed ? (
              <ChevronsRight className="h-4 w-4" />
            ) : (
              <ChevronsLeft className="h-4 w-4" />
            )}
          </Button>
        )}
      </div>

      {/* Organization Switcher */}
      <div className="p-2.5 border-b border-sidebar-border">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                'flex w-full items-center gap-2.5 rounded-lg border border-border/70 bg-background/40 p-2 text-left transition-colors hover:bg-muted/60',
                !isMobile && collapsed && 'justify-center px-1'
              )}
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/15 text-xs font-bold text-primary">
                {currentOrg.name.slice(0, 2).toUpperCase()}
              </div>
              {(isMobile || !collapsed) && (
                <>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold text-foreground">
                      {currentOrg.name}
                    </div>
                    <div className="truncate text-[10px] text-muted-foreground">
                      {currentOrg.plan} Plan · {currentOrg.memberCount} seats
                    </div>
                  </div>
                  <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                </>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-60">
            <DropdownMenuLabel>Switch Organization</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {organizations.map((org) => (
              <DropdownMenuItem
                key={org.id}
                onClick={() => {
                  switchOrganization(org.id);
                  toast.success(`Switched workspace to ${org.name}`);
                }}
              >
                <div className="flex h-6 w-6 items-center justify-center rounded bg-primary/15 text-[10px] font-bold text-primary">
                  {org.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="truncate text-xs font-medium">{org.name}</div>
                  <div className="text-[10px] text-muted-foreground">{org.industry}</div>
                </div>
                {org.id === currentOrg.id && <Check className="h-3.5 w-3.5 text-primary" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title}>
            {(isMobile || !collapsed) && (
              <div className="px-2.5 pb-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground/80">
                {section.title}
              </div>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const link = (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => isMobile && setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-all duration-150',
                        !isMobile && collapsed && 'justify-center px-2',
                        isActive
                          ? 'bg-primary/15 text-primary shadow-sm border border-primary/20'
                          : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground border border-transparent'
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {(isMobile || !collapsed) && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );

                if (!isMobile && collapsed) {
                  return (
                    <Tooltip key={item.to} delayDuration={0}>
                      <TooltipTrigger asChild>{link}</TooltipTrigger>
                      <TooltipContent side="right">{item.label}</TooltipContent>
                    </Tooltip>
                  );
                }
                return link;
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-all duration-200 h-screen sticky top-0',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        {sidebarBody(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">
            {sidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
}

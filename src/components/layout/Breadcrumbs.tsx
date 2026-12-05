import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const ROUTE_LABELS: Record<string, string> = {
  app: 'Workspace',
  assistant: 'AI Assistant',
  search: 'Knowledge Search',
  documents: 'Documents',
  upload: 'Upload Documents',
  collections: 'Collections',
  'knowledge-base': 'Knowledge Base',
  team: 'Team Members',
  shared: 'Shared Documents',
  activity: 'Activity Feed',
  analytics: 'Usage Analytics',
  'search-analytics': 'Search Analytics',
  'ai-performance': 'AI Performance',
  users: 'User Management',
  roles: 'Roles & Permissions',
  'org-settings': 'Organization Settings',
  security: 'Security & Audit Logs',
  profile: 'My Profile',
  preferences: 'Preferences',
  notifications: 'Notifications',
  help: 'Help & Support',
};

export function Breadcrumbs() {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);

  if (segments.length <= 1) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Home className="h-3.5 w-3.5" />
        <span>Workspace</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-foreground">Overview</span>
      </div>
    );
  }

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground overflow-x-auto">
      <Link to="/app" className="flex items-center gap-1 hover:text-foreground transition-colors">
        <Home className="h-3.5 w-3.5" />
      </Link>
      {segments.map((seg, idx) => {
        const path = '/' + segments.slice(0, idx + 1).join('/');
        const isLast = idx === segments.length - 1;
        const label = ROUTE_LABELS[seg] || (seg.startsWith('doc-') ? 'Document Viewer' : seg);

        return (
          <span key={path} className="flex items-center gap-1.5 whitespace-nowrap">
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            {isLast ? (
              <span className="font-medium text-foreground">{label}</span>
            ) : (
              <Link to={path} className="hover:text-foreground transition-colors">
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}

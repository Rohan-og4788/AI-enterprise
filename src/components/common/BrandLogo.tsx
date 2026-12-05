import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  collapsed?: boolean;
  className?: string;
}

export function BrandLogo({ collapsed = false, className }: BrandLogoProps) {
  return (
    <div className={cn('flex items-center gap-2.5 select-none', className)}>
      <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary via-secondary to-accent text-white shadow-md shadow-primary/25">
        <Sparkles className="h-4 w-4" />
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-none">
          <span className="text-sm font-bold tracking-tight text-foreground">Nexus AI</span>
          <span className="text-[10px] font-medium text-muted-foreground">Knowledge Intelligence</span>
        </div>
      )}
    </div>
  );
}

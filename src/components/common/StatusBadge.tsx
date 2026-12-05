import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Loader2,
  Presentation,
  FileCode,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { FileFormat, ProcessingStatus } from '@/types';
import { cn } from '@/lib/utils';

export function ProcessingStatusBadge({ status }: { status: ProcessingStatus }) {
  switch (status) {
    case 'Indexed':
      return (
        <Badge variant="success">
          <CheckCircle2 className="h-3 w-3" />
          Indexed
        </Badge>
      );
    case 'Failed':
      return (
        <Badge variant="destructive">
          <AlertCircle className="h-3 w-3" />
          Failed
        </Badge>
      );
    case 'Uploading':
    case 'Processing':
    case 'Extracting Text':
    case 'Generating Embeddings':
      return (
        <Badge variant="accent">
          <Loader2 className="h-3 w-3 animate-spin" />
          {status}
        </Badge>
      );
  }
}

export function FileTypeIcon({
  format,
  className,
}: {
  format: FileFormat;
  className?: string;
}) {
  const map: Record<FileFormat, { bg: string; icon: typeof FileText }> = {
    PDF: { bg: 'bg-rose-500/15 text-rose-400 border-rose-500/25', icon: FileText },
    DOCX: { bg: 'bg-blue-500/15 text-blue-400 border-blue-500/25', icon: FileText },
    DOC: { bg: 'bg-blue-500/15 text-blue-400 border-blue-500/25', icon: FileText },
    XLSX: { bg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25', icon: FileSpreadsheet },
    CSV: { bg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25', icon: FileSpreadsheet },
    PPTX: { bg: 'bg-amber-500/15 text-amber-400 border-amber-500/25', icon: Presentation },
    TXT: { bg: 'bg-slate-500/15 text-slate-400 border-slate-500/25', icon: FileCode },
  };
  const cfg = map[format] || map.PDF;
  const Icon = cfg.icon;

  return (
    <div
      className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border',
        cfg.bg,
        className
      )}
    >
      <Icon className="h-4 w-4" />
    </div>
  );
}

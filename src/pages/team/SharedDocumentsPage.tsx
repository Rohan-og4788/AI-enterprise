import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileTypeIcon } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/FeedbackStates';
import { useAppStore } from '@/store/useAppStore';
import { formatShortDate } from '@/utils/format';
import { toast } from 'sonner';

export default function SharedDocumentsPage() {
  const navigate = useNavigate();
  const sharedDocuments = useAppStore((s) => s.sharedDocuments);
  const revokeSharedDocument = useAppStore((s) => s.revokeSharedDocument);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Shared Documents</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Documents shared directly with you by colleagues across departments.
        </p>
      </div>

      {sharedDocuments.length === 0 ? (
        <EmptyState
          title="No shared documents"
          description="Documents shared directly with you will appear here."
          actionLabel="Browse Documents Library"
          onAction={() => navigate('/app/documents')}
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="p-3.5 font-medium">Document</th>
                  <th className="p-3.5 font-medium">Shared By</th>
                  <th className="p-3.5 font-medium hidden md:table-cell">Shared Date</th>
                  <th className="p-3.5 font-medium">Permission</th>
                  <th className="p-3.5 font-medium">Access Status</th>
                  <th className="p-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {sharedDocuments.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/30">
                    <td className="p-3.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileTypeIcon format={item.format} className="h-8 w-8" />
                        <div className="min-w-0">
                          <div className="font-medium truncate max-w-[220px]">
                            {item.documentName}
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {item.collectionName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <div className="text-xs font-medium">{item.sharedBy}</div>
                      <div className="text-[11px] text-muted-foreground">{item.sharedByEmail}</div>
                    </td>
                    <td className="p-3.5 text-xs text-muted-foreground hidden md:table-cell">
                      {formatShortDate(item.sharedDate)}
                    </td>
                    <td className="p-3.5">
                      <Badge variant="outline">{item.permissionLevel}</Badge>
                    </td>
                    <td className="p-3.5">
                      <Badge
                        variant={
                          item.accessStatus === 'Active'
                            ? 'success'
                            : item.accessStatus === 'Expiring Soon'
                              ? 'warning'
                              : 'destructive'
                        }
                      >
                        {item.accessStatus}
                      </Badge>
                    </td>
                    <td className="p-3.5 text-right space-x-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate(`/app/documents/${item.documentId}`)}
                      >
                        Open
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        title="Remove Access"
                        onClick={() => {
                          revokeSharedDocument(item.id);
                          toast.info(`Removed shared access for ${item.documentName}`);
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Download,
  Eye,
  FilePlus2,
  FolderInput,
  FolderPlus,
  LayoutGrid,
  List,
  MoreVertical,
  Pencil,
  RefreshCw,
  Search,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/FeedbackStates';
import { PaginationBar } from '@/components/common/PaginationBar';
import { FileTypeIcon, ProcessingStatusBadge } from '@/components/common/StatusBadge';
import { useAppStore } from '@/store/useAppStore';
import { EnterpriseDocument } from '@/types';
import { formatBytes, formatRelativeTime, formatShortDate } from '@/utils/format';
import { toast } from 'sonner';

export default function DocumentsLibraryPage() {
  const navigate = useNavigate();
  const documents = useAppStore((s) => s.documents);
  const collections = useAppStore((s) => s.collections);
  const updateDocument = useAppStore((s) => s.updateDocument);
  const deleteDocuments = useAppStore((s) => s.deleteDocuments);
  const moveDocuments = useAppStore((s) => s.moveDocuments);
  const addFolder = useAppStore((s) => s.addFolder);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [search, setSearch] = useState('');
  const [formatFilter, setFormatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'name' | 'size'>('newest');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const [renameDoc, setRenameDoc] = useState<EnterpriseDocument | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [moveModalIds, setMoveModalIds] = useState<string[] | null>(null);
  const [targetCollectionId, setTargetCollectionId] = useState(collections[0]?.id || '');
  const [shareDoc, setShareDoc] = useState<EnterpriseDocument | null>(null);
  const [detailsDoc, setDetailsDoc] = useState<EnterpriseDocument | null>(null);
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [confirmDeleteIds, setConfirmDeleteIds] = useState<string[] | null>(null);

  const pageSize = viewMode === 'grid' ? 9 : 8;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents
      .filter((d) => {
        if (formatFilter !== 'all' && d.format !== formatFilter) return false;
        if (statusFilter !== 'all' && d.status !== statusFilter) return false;
        if (!q) return true;
        return (
          d.name.toLowerCase().includes(q) ||
          d.collectionName.toLowerCase().includes(q) ||
          d.uploadedBy.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'size') return b.sizeBytes - a.sizeBytes;
        return new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime();
      });
  }, [documents, search, formatFilter, statusFilter, sortBy]);

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllPage = () => {
    const pageIds = paginated.map((d) => d.id);
    const allSelected = pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleDownload = (doc: EnterpriseDocument) => {
    const content = doc.pages.map((p) => `--- Page ${p.pageNumber}: ${p.title} ---\n${p.content}`).join('\n\n');
    const blob = new Blob([content || doc.summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.name}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${doc.name}`);
  };

  const handleReprocess = (doc: EnterpriseDocument) => {
    updateDocument(doc.id, { status: 'Processing' });
    toast.info(`Reprocessing ${doc.name}...`);
    setTimeout(() => updateDocument(doc.id, { status: 'Generating Embeddings' }), 700);
    setTimeout(() => {
      updateDocument(doc.id, { status: 'Indexed', lastModified: new Date().toISOString() });
      toast.success(`${doc.name} indexed successfully`);
    }, 1600);
  };

  const renderActionsMenu = (doc: EnterpriseDocument) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Document actions">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={() => navigate(`/app/documents/${doc.id}`)}>
          <Eye className="h-4 w-4" />
          Preview
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleDownload(doc)}>
          <Download className="h-4 w-4" />
          Download
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            setRenameDoc(doc);
            setRenameValue(doc.name);
          }}
        >
          <Pencil className="h-4 w-4" />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            setMoveModalIds([doc.id]);
            setTargetCollectionId(doc.collectionId);
          }}
        >
          <FolderInput className="h-4 w-4" />
          Move to Collection
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setShareDoc(doc)}>
          <Share2 className="h-4 w-4" />
          Share
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate('/app/documents/upload')}>
          <FilePlus2 className="h-4 w-4" />
          Replace File
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setDetailsDoc(doc)}>
          <Eye className="h-4 w-4" />
          View Details
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleReprocess(doc)}>
          <RefreshCw className="h-4 w-4" />
          Reprocess
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-red-400 focus:text-red-400"
          onClick={() => setConfirmDeleteIds([doc.id])}
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="space-y-5">
      {/* Top Section */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Documents Library</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage, organize, and inspect AI-indexed enterprise documents.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setFolderModalOpen(true)}>
            <FolderPlus className="h-4 w-4" />
            Create Folder
          </Button>
          <Button variant="gradient" size="sm" onClick={() => navigate('/app/documents/upload')}>
            <Upload className="h-4 w-4" />
            Upload Document
          </Button>
        </div>
      </div>

      {/* Search, Filter, Sort, View Toggle */}
      <Card className="p-3.5">
        <div className="flex flex-wrap items-center gap-2.5 justify-between">
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search documents..."
                className="pl-9 h-9"
              />
            </div>

            <Select value={formatFilter} onValueChange={setFormatFilter}>
              <SelectTrigger className="h-9 w-32 text-xs">
                <SelectValue placeholder="Format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Formats</SelectItem>
                {['PDF', 'DOCX', 'DOC', 'TXT', 'CSV', 'XLSX', 'PPTX'].map((fmt) => (
                  <SelectItem key={fmt} value={fmt}>
                    {fmt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-9 w-40 text-xs">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {[
                  'Indexed',
                  'Uploading',
                  'Processing',
                  'Extracting Text',
                  'Generating Embeddings',
                  'Failed',
                ].map((st) => (
                  <SelectItem key={st} value={st}>
                    {st}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={(v) => setSortBy(v as 'newest' | 'name' | 'size')}>
              <SelectTrigger className="h-9 w-36 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="name">Name (A-Z)</SelectItem>
                <SelectItem value="size">File Size</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center rounded-lg border border-border bg-muted/40 p-0.5">
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="icon-sm"
              onClick={() => setViewMode('list')}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="icon-sm"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Bulk Action Bar */}
        {selectedIds.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-xs">
            <span className="font-semibold text-primary">
              {selectedIds.length} document(s) selected
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setMoveModalIds(selectedIds);
                  setTargetCollectionId(collections[0]?.id || '');
                }}
              >
                <FolderInput className="h-3.5 w-3.5" />
                Add to Collection / Move
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  selectedIds.forEach((id) => {
                    const doc = documents.find((d) => d.id === id);
                    if (doc) handleDownload(doc);
                  });
                }}
              >
                <Download className="h-3.5 w-3.5" />
                Download Selected
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => setConfirmDeleteIds(selectedIds)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Selected
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Document List or Grid */}
      {paginated.length === 0 ? (
        <EmptyState
          title="No documents match your filters"
          description="Upload new files or clear your active search filters."
          actionLabel="Upload Document"
          onAction={() => navigate('/app/documents/upload')}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {paginated.map((doc) => {
            const isSelected = selectedIds.includes(doc.id);
            return (
              <Card
                key={doc.id}
                className={`transition-all hover:border-primary/40 ${
                  isSelected ? 'border-primary ring-1 ring-primary' : ''
                }`}
              >
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleSelect(doc.id)}
                      />
                      <FileTypeIcon format={doc.format} />
                    </div>
                    {renderActionsMenu(doc)}
                  </div>

                  <div
                    onClick={() => navigate(`/app/documents/${doc.id}`)}
                    className="cursor-pointer space-y-1"
                  >
                    <h3 className="text-sm font-semibold truncate hover:text-primary">
                      {doc.name}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {doc.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs text-muted-foreground">
                    <span>{formatBytes(doc.sizeBytes)}</span>
                    <ProcessingStatusBadge status={doc.status} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>By {doc.uploadedBy}</span>
                    <span>Modified {formatRelativeTime(doc.lastModified)}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="p-3.5 w-10">
                    <Checkbox
                      checked={
                        paginated.length > 0 &&
                        paginated.every((d) => selectedIds.includes(d.id))
                      }
                      onCheckedChange={toggleSelectAllPage}
                    />
                  </th>
                  <th className="p-3.5 font-medium">Name</th>
                  <th className="p-3.5 font-medium hidden md:table-cell">Collection</th>
                  <th className="p-3.5 font-medium">Size</th>
                  <th className="p-3.5 font-medium hidden lg:table-cell">Uploaded By</th>
                  <th className="p-3.5 font-medium hidden sm:table-cell">Upload Date</th>
                  <th className="p-3.5 font-medium">Status</th>
                  <th className="p-3.5 font-medium hidden xl:table-cell">Last Modified</th>
                  <th className="p-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {paginated.map((doc) => (
                  <tr key={doc.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3.5">
                      <Checkbox
                        checked={selectedIds.includes(doc.id)}
                        onCheckedChange={() => toggleSelect(doc.id)}
                      />
                    </td>
                    <td className="p-3.5">
                      <div
                        onClick={() => navigate(`/app/documents/${doc.id}`)}
                        className="flex items-center gap-2.5 cursor-pointer group min-w-0"
                      >
                        <FileTypeIcon format={doc.format} className="h-8 w-8" />
                        <span className="font-medium truncate max-w-[230px] group-hover:text-primary">
                          {doc.name}
                        </span>
                      </div>
                    </td>
                    <td className="p-3.5 hidden md:table-cell">
                      <Badge variant="outline" className="text-[11px]">
                        {doc.collectionName}
                      </Badge>
                    </td>
                    <td className="p-3.5 text-xs text-muted-foreground">
                      {formatBytes(doc.sizeBytes)}
                    </td>
                    <td className="p-3.5 text-xs text-muted-foreground hidden lg:table-cell">
                      {doc.uploadedBy}
                    </td>
                    <td className="p-3.5 text-xs text-muted-foreground hidden sm:table-cell">
                      {formatShortDate(doc.uploadDate)}
                    </td>
                    <td className="p-3.5">
                      <ProcessingStatusBadge status={doc.status} />
                    </td>
                    <td className="p-3.5 text-xs text-muted-foreground hidden xl:table-cell">
                      {formatRelativeTime(doc.lastModified)}
                    </td>
                    <td className="p-3.5 text-right">{renderActionsMenu(doc)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <PaginationBar
        page={page}
        totalPages={totalPages}
        totalItems={filtered.length}
        pageSize={pageSize}
        onPageChange={setPage}
      />

      {/* Rename Modal */}
      <Dialog open={Boolean(renameDoc)} onOpenChange={(o) => !o && setRenameDoc(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Rename Document</DialogTitle>
            <DialogDescription>Update the display filename in your library.</DialogDescription>
          </DialogHeader>
          <Input value={renameValue} onChange={(e) => setRenameValue(e.target.value)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameDoc(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (renameDoc && renameValue.trim()) {
                  updateDocument(renameDoc.id, {
                    name: renameValue.trim(),
                    lastModified: new Date().toISOString(),
                  });
                  toast.success('Document renamed');
                }
                setRenameDoc(null);
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Move / Add to Collection Modal */}
      <Dialog open={Boolean(moveModalIds)} onOpenChange={(o) => !o && setMoveModalIds(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Move to Collection</DialogTitle>
            <DialogDescription>
              Assign {moveModalIds?.length} selected document(s) to a collection.
            </DialogDescription>
          </DialogHeader>
          <Select value={targetCollectionId} onValueChange={setTargetCollectionId}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {collections.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMoveModalIds(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                const col = collections.find((c) => c.id === targetCollectionId);
                if (moveModalIds && col) {
                  moveDocuments(moveModalIds, col.id, col.name);
                  setSelectedIds([]);
                  toast.success(`Moved to ${col.name}`);
                }
                setMoveModalIds(null);
              }}
            >
              Move Documents
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Modal */}
      <Dialog open={Boolean(shareDoc)} onOpenChange={(o) => !o && setShareDoc(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Share Document</DialogTitle>
            <DialogDescription>{shareDoc?.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Select
              value={shareDoc?.accessLevel || 'Organization'}
              onValueChange={(val) => {
                if (shareDoc) {
                  updateDocument(shareDoc.id, {
                    accessLevel: val as EnterpriseDocument['accessLevel'],
                  });
                  setShareDoc({
                    ...shareDoc,
                    accessLevel: val as EnterpriseDocument['accessLevel'],
                  });
                  toast.success(`Access updated to ${val}`);
                }
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Organization">Organization-Wide</SelectItem>
                <SelectItem value="Department">Department Only</SelectItem>
                <SelectItem value="Restricted">Restricted ACL</SelectItem>
                <SelectItem value="Private">Private</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Input
                readOnly
                value={`${window.location.origin}/app/documents/${shareDoc?.id}`}
              />
              <Button
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `${window.location.origin}/app/documents/${shareDoc?.id}`
                  );
                  toast.success('Document link copied');
                }}
              >
                Copy
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Details Modal */}
      <Dialog open={Boolean(detailsDoc)} onOpenChange={(o) => !o && setDetailsDoc(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Document Details</DialogTitle>
            <DialogDescription>{detailsDoc?.name}</DialogDescription>
          </DialogHeader>
          {detailsDoc && (
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-border/60">
                <span className="text-muted-foreground">Collection</span>
                <span className="font-medium">{detailsDoc.collectionName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/60">
                <span className="text-muted-foreground">Department</span>
                <span className="font-medium">{detailsDoc.department}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/60">
                <span className="text-muted-foreground">Chunks / Pages</span>
                <span className="font-medium">
                  {detailsDoc.chunkCount} chunks · {detailsDoc.pageCount} pages
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/60">
                <span className="text-muted-foreground">Embedding Model</span>
                <span className="font-mono">{detailsDoc.embeddingModel}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Access Level</span>
                <Badge variant="outline">{detailsDoc.accessLevel}</Badge>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Folder Modal */}
      <Dialog open={folderModalOpen} onOpenChange={setFolderModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Create Folder</DialogTitle>
            <DialogDescription>Add a new folder inside your knowledge base.</DialogDescription>
          </DialogHeader>
          <Input
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            placeholder="e.g. Compliance Audits 2026"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setFolderModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (folderName.trim()) {
                  addFolder({
                    id: `fld-${Date.now()}`,
                    name: folderName.trim(),
                    collectionId: collections[0]?.id || 'col-hr',
                    department: collections[0]?.department || 'Operations',
                    documentCount: 0,
                    updatedAt: new Date().toISOString(),
                  });
                  toast.success(`Folder "${folderName.trim()}" created`);
                  setFolderName('');
                  setFolderModalOpen(false);
                }
              }}
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(confirmDeleteIds)}
        onOpenChange={(o) => !o && setConfirmDeleteIds(null)}
        title="Delete Document(s)"
        description={`Are you sure you want to delete ${confirmDeleteIds?.length} selected document(s) from the knowledge base?`}
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          if (confirmDeleteIds) {
            deleteDocuments(confirmDeleteIds);
            setSelectedIds((prev) => prev.filter((id) => !confirmDeleteIds.includes(id)));
            toast.success('Document(s) deleted');
          }
        }}
      />
    </div>
  );
}

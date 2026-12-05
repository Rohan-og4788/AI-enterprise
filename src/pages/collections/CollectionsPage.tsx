import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  FolderKanban,
  Lock,
  MessageSquare,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  Share2,
  Trash2,
  Users,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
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
import { FileTypeIcon } from '@/components/common/StatusBadge';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';
import { KnowledgeCollection } from '@/types';
import { formatRelativeTime } from '@/utils/format';
import { toast } from 'sonner';

export default function CollectionsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const collections = useAppStore((s) => s.collections);
  const documents = useAppStore((s) => s.documents);
  const addCollection = useAppStore((s) => s.addCollection);
  const updateCollection = useAppStore((s) => s.updateCollection);
  const deleteCollection = useAppStore((s) => s.deleteCollection);
  const moveDocuments = useAppStore((s) => s.moveDocuments);
  const createConversation = useAppStore((s) => s.createConversation);
  const user = useAuthStore((s) => s.user);

  const [selectedId, setSelectedId] = useState<string>(
    searchParams.get('id') || collections[0]?.id || ''
  );
  const [inCollectionSearch, setInCollectionSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingCol, setEditingCol] = useState<KnowledgeCollection | null>(null);
  const [colName, setColName] = useState('');
  const [colDesc, setColDesc] = useState('');
  const [colDept, setColDept] = useState('Engineering');
  const [colVis, setColVis] = useState<KnowledgeCollection['visibility']>('Organization');
  const [addDocOpen, setAddDocOpen] = useState(false);
  const [docToAddId, setDocToAddId] = useState('');
  const [confirmDeleteCol, setConfirmDeleteCol] = useState<KnowledgeCollection | null>(null);

  const activeCollection = useMemo(
    () => collections.find((c) => c.id === selectedId) || collections[0],
    [collections, selectedId]
  );

  const collectionDocs = useMemo(() => {
    if (!activeCollection) return [];
    const q = inCollectionSearch.trim().toLowerCase();
    return documents.filter(
      (d) =>
        d.collectionId === activeCollection.id &&
        (!q || d.name.toLowerCase().includes(q) || d.summary.toLowerCase().includes(q))
    );
  }, [documents, activeCollection, inCollectionSearch]);

  const openCreateModal = () => {
    setEditingCol(null);
    setColName('');
    setColDesc('');
    setColDept('Engineering');
    setColVis('Organization');
    setFormOpen(true);
  };

  const openEditModal = (c: KnowledgeCollection) => {
    setEditingCol(c);
    setColName(c.name);
    setColDesc(c.description);
    setColDept(c.department);
    setColVis(c.visibility);
    setFormOpen(true);
  };

  const handleSaveCollection = () => {
    if (!colName.trim()) {
      toast.error('Collection name is required');
      return;
    }
    if (editingCol) {
      updateCollection(editingCol.id, {
        name: colName.trim(),
        description: colDesc.trim(),
        department: colDept,
        visibility: colVis,
        lastUpdated: new Date().toISOString(),
      });
      toast.success('Collection updated');
    } else {
      const created: KnowledgeCollection = {
        id: `col-${Date.now()}`,
        name: colName.trim(),
        description: colDesc.trim() || 'Enterprise knowledge collection.',
        department: colDept,
        owner: user.name,
        ownerId: user.id,
        documentCount: 0,
        memberCount: 12,
        visibility: colVis,
        color: '#6366F1',
        lastUpdated: new Date().toISOString(),
        tags: [colDept],
      };
      addCollection(created);
      setSelectedId(created.id);
      toast.success(`Collection "${created.name}" created`);
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Knowledge Collections</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Group internal documents by department or initiative and scope AI conversations.
          </p>
        </div>
        <Button variant="gradient" size="sm" onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Create Collection
        </Button>
      </div>

      {/* Collection Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {collections.map((col) => {
          const isActive = col.id === activeCollection?.id;
          const liveDocCount = documents.filter((d) => d.collectionId === col.id).length;
          return (
            <Card
              key={col.id}
              onClick={() => setSelectedId(col.id)}
              className={`cursor-pointer transition-all hover:border-primary/40 ${
                isActive ? 'border-primary ring-1 ring-primary/50 bg-primary/5' : ''
              }`}
            >
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
                      style={{ backgroundColor: col.color }}
                    >
                      <FolderKanban className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold truncate">{col.name}</h3>
                      <span className="text-[11px] text-muted-foreground">{col.owner}</span>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon-sm">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenuItem onClick={() => openEditModal(col)}>
                        <Pencil className="h-3.5 w-3.5" />
                        Edit &amp; Permissions
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          createConversation(col.id);
                          navigate('/app/assistant');
                        }}
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Chat with Collection
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          navigator.clipboard?.writeText(
                            `${window.location.origin}/app/collections?id=${col.id}`
                          );
                          toast.success('Collection link copied');
                        }}
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        Share Collection
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-red-400"
                        onClick={() => setConfirmDeleteCol(col)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <p className="text-xs text-muted-foreground line-clamp-2">{col.description}</p>

                <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs text-muted-foreground">
                  <span>{liveDocCount} docs</span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" /> {col.memberCount}
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {col.visibility}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Selected Collection Details & Documents */}
      {activeCollection && (
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>{activeCollection.name}</CardTitle>
                <Badge variant="outline">
                  <Lock className="h-3 w-3" />
                  {activeCollection.visibility}
                </Badge>
              </div>
              <CardDescription className="mt-1">
                {activeCollection.description} · Owner: {activeCollection.owner} · Updated{' '}
                {formatRelativeTime(activeCollection.lastUpdated)}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setDocToAddId(
                    documents.find((d) => d.collectionId !== activeCollection.id)?.id || ''
                  );
                  setAddDocOpen(true);
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                Add Document
              </Button>
              <Button
                variant="gradient"
                size="sm"
                onClick={() => {
                  createConversation(activeCollection.id);
                  navigate('/app/assistant');
                }}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Ask AI in Collection
              </Button>
            </div>
          </CardHeader>

          <CardContent className="pt-4 space-y-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={inCollectionSearch}
                onChange={(e) => setInCollectionSearch(e.target.value)}
                placeholder={`Search within ${activeCollection.name}...`}
                className="pl-9 h-9"
              />
            </div>

            {collectionDocs.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                No documents in this collection match your search.
              </p>
            ) : (
              <div className="divide-y divide-border/60 rounded-xl border border-border">
                {collectionDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-3.5 hover:bg-muted/30"
                  >
                    <div
                      onClick={() => navigate(`/app/documents/${doc.id}`)}
                      className="flex items-center gap-3 min-w-0 cursor-pointer"
                    >
                      <FileTypeIcon format={doc.format} />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate hover:text-primary">
                          {doc.name}
                        </div>
                        <div className="text-xs text-muted-foreground truncate max-w-xl">
                          {doc.summary}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => navigate(`/app/documents/${doc.id}`)}
                      >
                        Open
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          moveDocuments([doc.id], 'col-ops', 'Operations');
                          toast.info(`Removed ${doc.name} from ${activeCollection.name}`);
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Create / Edit Modal */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingCol ? 'Edit Collection' : 'Create Collection'}</DialogTitle>
            <DialogDescription>
              Configure collection metadata and access permissions.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Collection Name</Label>
              <Input
                value={colName}
                onChange={(e) => setColName(e.target.value)}
                placeholder="e.g. Product Security"
              />
            </div>
            <div className="space-y-1">
              <Label>Department</Label>
              <Input
                value={colDept}
                onChange={(e) => setColDept(e.target.value)}
                placeholder="Engineering"
              />
            </div>
            <div className="space-y-1">
              <Label>Permissions / Visibility</Label>
              <Select
                value={colVis}
                onValueChange={(v) => setColVis(v as KnowledgeCollection['visibility'])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Organization">Organization-Wide</SelectItem>
                  <SelectItem value="Department">Department Only</SelectItem>
                  <SelectItem value="Private">Private (Invite Only)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Textarea
                rows={3}
                value={colDesc}
                onChange={(e) => setColDesc(e.target.value)}
                placeholder="Describe what documents belong in this collection..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveCollection}>
              {editingCol ? 'Save Changes' : 'Create Collection'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Document to Collection Modal */}
      <Dialog open={addDocOpen} onOpenChange={setAddDocOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Document to {activeCollection?.name}</DialogTitle>
            <DialogDescription>Select an existing library document to assign here.</DialogDescription>
          </DialogHeader>
          <Select value={docToAddId} onValueChange={setDocToAddId}>
            <SelectTrigger>
              <SelectValue placeholder="Choose document" />
            </SelectTrigger>
            <SelectContent>
              {documents
                .filter((d) => d.collectionId !== activeCollection?.id)
                .map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDocOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (docToAddId && activeCollection) {
                  moveDocuments([docToAddId], activeCollection.id, activeCollection.name);
                  toast.success(`Added document to ${activeCollection.name}`);
                }
                setAddDocOpen(false);
              }}
            >
              Add Document
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmDeleteCol)}
        onOpenChange={(o) => !o && setConfirmDeleteCol(null)}
        title="Delete Collection"
        description={`Delete "${confirmDeleteCol?.name}"? Existing documents will remain in your library.`}
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          if (confirmDeleteCol) {
            deleteCollection(confirmDeleteCol.id);
            toast.success(`Collection "${confirmDeleteCol.name}" deleted`);
          }
        }}
      />
    </div>
  );
}

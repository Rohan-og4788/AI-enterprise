import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  FileUp,
  Loader2,
  RotateCcw,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';
import { EnterpriseDocument, FileFormat } from '@/types';
import { formatBytes } from '@/utils/format';
import { toast } from 'sonner';

const ALLOWED_EXTENSIONS: FileFormat[] = ['PDF', 'DOCX', 'DOC', 'TXT', 'CSV', 'XLSX', 'PPTX'];

const PIPELINE_STEPS = [
  'File Uploaded',
  'Text Extraction',
  'Text Cleaning',
  'Chunk Generation',
  'Embedding Generation',
  'Vector Indexing',
  'Processing Completed',
];

interface QueuedFile {
  id: string;
  file: File;
  format: FileFormat;
  progress: number;
  pipelineStage: number; // 0..6
  status: 'Queued' | 'Uploading' | 'Completed' | 'Failed' | 'Cancelled';
  isDuplicate: boolean;
  error?: string;
}

export default function UploadDocumentsPage() {
  const navigate = useNavigate();
  const collections = useAppStore((s) => s.collections);
  const existingDocs = useAppStore((s) => s.documents);
  const addDocument = useAppStore((s) => s.addDocument);
  const addActivity = useAppStore((s) => s.addActivity);
  const user = useAuthStore((s) => s.user);

  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [dragging, setDragging] = useState(false);

  const [collectionId, setCollectionId] = useState(collections[0]?.id || 'col-hr');
  const [department, setDepartment] = useState('Human Resources');
  const [category, setCategory] = useState('Policy');
  const [description, setDescription] = useState('');
  const [accessLevel, setAccessLevel] = useState<EnterpriseDocument['accessLevel']>('Organization');
  const [tagsInput, setTagsInput] = useState('Internal, FY26');

  const enqueueFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList) return;
      const added: QueuedFile[] = [];

      Array.from(fileList).forEach((file) => {
        const ext = file.name.split('.').pop()?.toUpperCase() as FileFormat;
        if (!ALLOWED_EXTENSIONS.includes(ext)) {
          toast.error(`${file.name}: unsupported format. Allowed: ${ALLOWED_EXTENSIONS.join(', ')}`);
          return;
        }
        if (file.size > 250 * 1024 * 1024) {
          toast.error(`${file.name}: exceeds 250 MB limit.`);
          return;
        }
        const isDuplicate = existingDocs.some(
          (d) => d.name.toLowerCase() === file.name.toLowerCase()
        );
        added.push({
          id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          file,
          format: ext,
          progress: 0,
          pipelineStage: 0,
          status: 'Queued',
          isDuplicate,
        });
      });

      if (added.length > 0) setQueue((prev) => [...prev, ...added]);
    },
    [existingDocs]
  );

  const runUploadSimulation = (item: QueuedFile) => {
    setQueue((prev) =>
      prev.map((q) => (q.id === item.id ? { ...q, status: 'Uploading', progress: 15 } : q))
    );

    const col = collections.find((c) => c.id === collectionId) || collections[0];
    let stage = 0;

    const timer = setInterval(() => {
      setQueue((prev) => {
        const current = prev.find((q) => q.id === item.id);
        if (!current || current.status === 'Cancelled') {
          clearInterval(timer);
          return prev;
        }

        stage += 1;
        const progress = Math.min(100, Math.round((stage / (PIPELINE_STEPS.length - 1)) * 100));

        if (stage >= PIPELINE_STEPS.length - 1) {
          clearInterval(timer);
          const newDoc: EnterpriseDocument = {
            id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            name: item.file.name,
            format: item.format,
            sizeBytes: item.file.size || 450000,
            uploadedBy: user.name,
            uploadedById: user.id,
            uploadDate: new Date().toISOString(),
            lastModified: new Date().toISOString(),
            status: 'Indexed',
            collectionId: col.id,
            collectionName: col.name,
            department,
            category,
            description: description || `Uploaded to ${col.name} via enterprise ingestion pipeline.`,
            tags: tagsInput
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean),
            accessLevel,
            pageCount: 2,
            chunkCount: 18,
            embeddingModel: 'text-embedding-3-large',
            summary: `Indexed document "${item.file.name}" ready for hybrid RAG search and AI citations.`,
            keyPoints: [
              `Categorized under ${department} (${category}).`,
              `Access scoped to ${accessLevel}.`,
            ],
            pages: [
              {
                pageNumber: 1,
                title: 'Extracted Content Preview',
                content: `Document "${item.file.name}" was uploaded to ${col.name} (${department}). Connect your backend extraction service at POST /documents/upload for full binary parsing.`,
              },
            ],
            views: 1,
            relatedDocumentIds: [],
          };
          addDocument(newDoc);
          addActivity({
            actor: user.name,
            actorRole: user.role,
            action: 'uploaded and indexed',
            target: item.file.name,
            targetType: 'document',
            department,
          });
          toast.success(`${item.file.name} processed and indexed`);
          return prev.map((q) =>
            q.id === item.id
              ? { ...q, status: 'Completed', progress: 100, pipelineStage: PIPELINE_STEPS.length - 1 }
              : q
          );
        }

        return prev.map((q) =>
          q.id === item.id ? { ...q, progress, pipelineStage: stage } : q
        );
      });
    }, 350);
  };

  const handleUploadAll = () => {
    const ready = queue.filter((q) => q.status === 'Queued' || q.status === 'Failed');
    if (ready.length === 0) {
      toast.info('Add files to the upload queue first');
      return;
    }
    ready.forEach(runUploadSimulation);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Upload Documents</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Ingest enterprise files into your knowledge collections and monitor the AI indexing pipeline.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate('/app/documents')}>
          View Documents Library
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Drag & Drop + Queue + Pipeline */}
        <div className="lg:col-span-7 space-y-5">
          <Card>
            <CardContent className="p-6">
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  enqueueFiles(e.dataTransfer.files);
                }}
                className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center cursor-pointer transition-all ${
                  dragging
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-primary/50 hover:bg-muted/30'
                }`}
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold">Drag and drop enterprise files here</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Supports multiple files: PDF, DOCX, DOC, TXT, CSV, XLSX, PPTX (max 250 MB)
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-xs font-medium hover:bg-muted">
                  <FileUp className="h-3.5 w-3.5" />
                  Browse Files
                </span>
                <input
                  type="file"
                  multiple
                  className="hidden"
                  accept=".pdf,.docx,.doc,.txt,.csv,.xlsx,.pptx"
                  onChange={(e) => enqueueFiles(e.target.files)}
                />
              </label>
            </CardContent>
          </Card>

          {/* Upload Queue */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle>Upload Queue ({queue.length})</CardTitle>
                <CardDescription>
                  Review queued files, duplicate warnings, and live pipeline stages
                </CardDescription>
              </div>
              <Button
                variant="gradient"
                size="sm"
                disabled={queue.filter((q) => q.status === 'Queued' || q.status === 'Failed').length === 0}
                onClick={handleUploadAll}
              >
                Start Ingestion
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {queue.length === 0 ? (
                <p className="text-xs text-muted-foreground py-6 text-center">
                  No files queued yet. Drop files above to configure and ingest.
                </p>
              ) : (
                queue.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-border bg-background/50 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold truncate">{item.file.name}</span>
                          <Badge variant="outline" className="text-[10px]">
                            {item.format}
                          </Badge>
                          <Badge
                            variant={
                              item.status === 'Completed'
                                ? 'success'
                                : item.status === 'Failed' || item.status === 'Cancelled'
                                  ? 'destructive'
                                  : 'accent'
                            }
                            className="text-[10px]"
                          >
                            {item.status}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {formatBytes(item.file.size)}
                        </div>
                        {item.isDuplicate && (
                          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-amber-400">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Duplicate filename detected in workspace — uploading will create a new entry.
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {item.status === 'Uploading' && (
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            title="Cancel upload"
                            onClick={() =>
                              setQueue((prev) =>
                                prev.map((q) =>
                                  q.id === item.id ? { ...q, status: 'Cancelled' } : q
                                )
                              )
                            }
                          >
                            <X className="h-4 w-4 text-rose-400" />
                          </Button>
                        )}
                        {(item.status === 'Failed' || item.status === 'Cancelled') && (
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            title="Retry upload"
                            onClick={() => runUploadSimulation(item)}
                          >
                            <RotateCcw className="h-4 w-4 text-primary" />
                          </Button>
                        )}
                        {item.status === 'Queued' && (
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            title="Remove file"
                            onClick={() =>
                              setQueue((prev) => prev.filter((q) => q.id !== item.id))
                            }
                          >
                            <Trash2 className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        )}
                      </div>
                    </div>

                    <Progress value={item.progress} />

                    {/* 7-Step Processing Pipeline UI */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5 pt-1">
                      {PIPELINE_STEPS.map((label, idx) => {
                        const done =
                          item.status === 'Completed' ||
                          (item.status === 'Uploading' && idx < item.pipelineStage);
                        const active = item.status === 'Uploading' && idx === item.pipelineStage;
                        return (
                          <div
                            key={label}
                            className={`rounded-md border px-2 py-1.5 text-[10px] flex items-center gap-1 ${
                              done
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                                : active
                                  ? 'border-primary/40 bg-primary/15 text-primary font-medium'
                                  : 'border-border bg-muted/20 text-muted-foreground'
                            }`}
                          >
                            {done ? (
                              <CheckCircle2 className="h-3 w-3 shrink-0" />
                            ) : active ? (
                              <Loader2 className="h-3 w-3 shrink-0 animate-spin" />
                            ) : (
                              <span className="h-1.5 w-1.5 rounded-full bg-current shrink-0" />
                            )}
                            <span className="truncate">{label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Upload Configuration */}
        <Card className="lg:col-span-5 h-fit">
          <CardHeader>
            <CardTitle>Upload Configuration</CardTitle>
            <CardDescription>
              Metadata, collection routing, and access permissions applied to uploaded files
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Knowledge Collection</Label>
              <Select value={collectionId} onValueChange={setCollectionId}>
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
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Department</Label>
                <Select value={department} onValueChange={setDepartment}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      'Human Resources',
                      'Finance',
                      'Legal',
                      'Engineering',
                      'Marketing',
                      'Operations',
                      'Research & Development',
                    ].map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Document Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      'Policy',
                      'Financial Report',
                      'Architecture RFC',
                      'Runbook',
                      'Contract Template',
                      'Presentation',
                      'SOP',
                    ].map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Access Permissions</Label>
              <Select
                value={accessLevel}
                onValueChange={(v) => setAccessLevel(v as EnterpriseDocument['accessLevel'])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Organization">Organization-Wide</SelectItem>
                  <SelectItem value="Department">Department Only</SelectItem>
                  <SelectItem value="Restricted">Restricted ACL</SelectItem>
                  <SelectItem value="Private">Private (Uploader Only)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Tags (comma separated)</Label>
              <Input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Policy, Q4, Security"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Document Description</Label>
              <Textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief overview of what this document covers..."
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

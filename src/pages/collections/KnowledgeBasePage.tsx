import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  ChevronRight,
  Clock,
  Eye,
  FileText,
  Folder,
  FolderKanban,
  Layers,
  Tag,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileTypeIcon } from '@/components/common/StatusBadge';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';
import { formatRelativeTime } from '@/utils/format';

export default function KnowledgeBasePage() {
  const navigate = useNavigate();
  const org = useAuthStore((s) => s.currentOrganization);
  const collections = useAppStore((s) => s.collections);
  const folders = useAppStore((s) => s.folders);
  const documents = useAppStore((s) => s.documents);

  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const departments = useMemo(
    () => Array.from(new Set(collections.map((c) => c.department))),
    [collections]
  );

  const allTags = useMemo(
    () => Array.from(new Set(documents.flatMap((d) => d.tags))),
    [documents]
  );

  const filteredDocs = useMemo(
    () =>
      documents.filter((d) => {
        if (selectedDept !== 'all' && d.department !== selectedDept) return false;
        if (selectedTag && !d.tags.includes(selectedTag)) return false;
        return true;
      }),
    [documents, selectedDept, selectedTag]
  );

  const frequentlyAccessed = useMemo(
    () => [...documents].sort((a, b) => b.views - a.views).slice(0, 4),
    [documents]
  );

  const recentlyUpdated = useMemo(
    () =>
      [...documents]
        .sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime())
        .slice(0, 4),
    [documents]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Enterprise Knowledge Base</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Explore structured knowledge across departments, collections, folders, tags, and linked documents.
        </p>
      </div>

      {/* Visual Hierarchy Banner */}
      <Card className="p-4 sm:p-5 bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 border-primary/25">
        <div className="text-xs font-semibold uppercase tracking-wider text-primary mb-3">
          Knowledge Taxonomy Hierarchy
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5">
            <Building2 className="h-4 w-4 text-primary" />
            {org.name}
          </span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5">
            <Layers className="h-4 w-4 text-secondary" />
            Department ({departments.length})
          </span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5">
            <FolderKanban className="h-4 w-4 text-accent" />
            Collection ({collections.length})
          </span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5">
            <Folder className="h-4 w-4 text-amber-400" />
            Folder ({folders.length})
          </span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5">
            <FileText className="h-4 w-4 text-emerald-400" />
            Document ({documents.length})
          </span>
        </div>
      </Card>

      {/* Department Pills & Tags */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-8 p-4 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Departments
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={selectedDept === 'all' ? 'default' : 'outline'}
              onClick={() => setSelectedDept('all')}
            >
              All Departments
            </Button>
            {departments.map((dept) => (
              <Button
                key={dept}
                size="sm"
                variant={selectedDept === dept ? 'default' : 'outline'}
                onClick={() => setSelectedDept(dept)}
              >
                {dept}
              </Button>
            ))}
          </div>

          <div className="pt-2 border-t border-border/60">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5" />
              Filter by Tag
            </div>
            <div className="flex flex-wrap gap-1.5">
              {allTags.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedTag(selectedTag === t ? null : t)}
                  className={`rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                    selectedTag === t
                      ? 'border-primary bg-primary/15 text-primary font-medium'
                      : 'border-border bg-muted/40 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  #{t}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-4 space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Folders in Scope
          </div>
          <div className="space-y-2 max-h-44 overflow-y-auto">
            {folders
              .filter((f) => selectedDept === 'all' || f.department === selectedDept)
              .map((fld) => (
                <div
                  key={fld.id}
                  onClick={() => navigate(`/app/collections?id=${fld.collectionId}`)}
                  className="flex items-center justify-between rounded-lg border border-border/70 p-2 text-xs hover:border-primary/40 cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Folder className="h-4 w-4 text-amber-400 shrink-0" />
                    <span className="truncate font-medium">{fld.name}</span>
                  </div>
                  <Badge variant="muted" className="text-[10px]">
                    {fld.documentCount}
                  </Badge>
                </div>
              ))}
          </div>
        </Card>
      </div>

      {/* Frequently Accessed & Recently Updated */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              Frequently Accessed Information
            </CardTitle>
            <CardDescription>Most referenced internal knowledge files</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {frequentlyAccessed.map((doc) => (
              <div
                key={doc.id}
                onClick={() => navigate(`/app/documents/${doc.id}`)}
                className="flex items-center justify-between gap-2 rounded-lg border border-border/70 p-2.5 hover:bg-muted/40 cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileTypeIcon format={doc.format} className="h-8 w-8" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{doc.name}</div>
                    <div className="text-[11px] text-muted-foreground">{doc.department}</div>
                  </div>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  {doc.views} views
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-accent" />
              Recently Updated Knowledge
            </CardTitle>
            <CardDescription>Latest revisions across collections</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {recentlyUpdated.map((doc) => (
              <div
                key={doc.id}
                onClick={() => navigate(`/app/documents/${doc.id}`)}
                className="flex items-center justify-between gap-2 rounded-lg border border-border/70 p-2.5 hover:bg-muted/40 cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileTypeIcon format={doc.format} className="h-8 w-8" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{doc.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      Updated by {doc.uploadedBy}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] text-muted-foreground shrink-0">
                  {formatRelativeTime(doc.lastModified)}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Document Relationships & Repository Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Knowledge Repository &amp; Document Relationships ({filteredDocs.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              onClick={() => navigate(`/app/documents/${doc.id}`)}
              className="rounded-xl border border-border p-3.5 space-y-2 hover:border-primary/40 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <FileTypeIcon format={doc.format} className="h-8 w-8" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{doc.name}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {doc.collectionName} · {doc.category}
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">{doc.summary}</p>
              <div className="flex items-center justify-between pt-1 text-[11px] text-muted-foreground">
                <span>{doc.relatedDocumentIds.length} related doc(s)</span>
                <span className="text-primary font-medium">Open →</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

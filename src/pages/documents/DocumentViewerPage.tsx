import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Highlighter,
  Maximize2,
  Minimize2,
  Search,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EmptyState } from '@/components/common/FeedbackStates';
import { ProcessingStatusBadge } from '@/components/common/StatusBadge';
import { useAppStore } from '@/store/useAppStore';
import { formatBytes, formatShortDate } from '@/utils/format';
import { toast } from 'sonner';

export default function DocumentViewerPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const documents = useAppStore((s) => s.documents);
  const incrementViews = useAppStore((s) => s.incrementDocumentViews);
  const createConversation = useAppStore((s) => s.createConversation);

  const doc = documents.find((d) => d.id === id);

  const initialPage = Number(searchParams.get('page')) || 1;
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [zoom, setZoom] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);
  const [docSearch, setDocSearch] = useState('');
  const [highlightTerm, setHighlightTerm] = useState('');
  const [sectionSummary, setSectionSummary] = useState<string | null>(null);
  const [generatedKeyPoints, setGeneratedKeyPoints] = useState<string[] | null>(null);

  useEffect(() => {
    if (doc) {
      incrementViews(doc.id);
      const p = Number(searchParams.get('page')) || 1;
      setCurrentPage(Math.min(Math.max(1, p), doc.pages.length || 1));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!doc) {
    return (
      <EmptyState
        title="Document not found"
        description="The requested document may have been moved or deleted."
        actionLabel="Back to Documents"
        onAction={() => navigate('/app/documents')}
      />
    );
  }

  const activePageData =
    doc.pages.find((p) => p.pageNumber === currentPage) || doc.pages[0];

  const relatedDocs = documents.filter((d) => doc.relatedDocumentIds.includes(d.id));

  const renderHighlighted = (text: string) => {
    const term = (highlightTerm || docSearch).trim();
    if (!term) return text;
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === term.toLowerCase() ? (
        <mark key={i} className="rounded bg-amber-400/35 px-0.5 text-foreground font-semibold">
          {part}
        </mark>
      ) : (
        <span key={i}>{part}</span>
      )
    );
  };

  const handleDownload = () => {
    const blob = new Blob(
      [doc.pages.map((p) => `Page ${p.pageNumber}: ${p.title}\n${p.content}`).join('\n\n')],
      { type: 'text/plain;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.name}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${doc.name}`);
  };

  return (
    <div className={`space-y-4 ${fullscreen ? 'fixed inset-0 z-50 bg-background p-4 overflow-y-auto' : ''}`}>
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="outline" size="sm" onClick={() => navigate('/app/documents')}>
            <ArrowLeft className="h-4 w-4" />
            Library
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold truncate">{doc.name}</h1>
              <ProcessingStatusBadge status={doc.status} />
            </div>
            <p className="text-xs text-muted-foreground">
              {doc.collectionName} · {doc.department} · {formatBytes(doc.sizeBytes)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="gradient"
            size="sm"
            onClick={() => {
              createConversation(doc.collectionId);
              navigate('/app/assistant');
              toast.info(`Opened AI Assistant scoped to ${doc.collectionName}`);
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask AI About Document
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="h-3.5 w-3.5" />
            Download
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => setFullscreen(!fullscreen)}
            title={fullscreen ? 'Exit Full Screen' : 'Full Screen'}
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* 3-Panel Viewer */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left Panel: Info, TOC, Page Nav, Related Docs */}
        <div className="lg:col-span-3 space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Table of Contents &amp; Pages</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {doc.pages.map((p) => (
                <button
                  key={p.pageNumber}
                  type="button"
                  onClick={() => setCurrentPage(p.pageNumber)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                    currentPage === p.pageNumber
                      ? 'bg-primary/15 text-primary font-semibold'
                      : 'hover:bg-muted text-muted-foreground'
                  }`}
                >
                  <span className="truncate">{p.title}</span>
                  <span className="shrink-0 text-[10px]">p.{p.pageNumber}</span>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Related Documents</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {relatedDocs.length === 0 ? (
                <p className="text-xs text-muted-foreground">No linked documents yet.</p>
              ) : (
                relatedDocs.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => navigate(`/app/documents/${rel.id}`)}
                    className="flex w-full items-center gap-2 rounded-lg border border-border/60 p-2 text-left text-xs hover:border-primary/40"
                  >
                    <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate">{rel.name}</span>
                  </button>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Main Panel: PDF / Document Preview */}
        <Card className="lg:col-span-6 flex flex-col overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5 bg-muted/30">
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="icon-sm"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="px-2 text-xs font-medium">
                Page {currentPage} / {doc.pages.length || 1}
              </span>
              <Button
                variant="outline"
                size="icon-sm"
                disabled={currentPage >= (doc.pages.length || 1)}
                onClick={() => setCurrentPage((p) => Math.min(doc.pages.length || 1, p + 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="relative w-36 sm:w-44">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  placeholder="Find in doc..."
                  className="h-7 pl-7 text-xs"
                />
              </div>
              <Button
                variant="outline"
                size="icon-sm"
                title="Highlight selected keyword"
                onClick={() => {
                  const sel = window.getSelection()?.toString().trim();
                  if (sel) {
                    setHighlightTerm(sel);
                    toast.success(`Highlighted "${sel}"`);
                  } else if (docSearch.trim()) {
                    setHighlightTerm(docSearch.trim());
                    toast.success(`Highlighted "${docSearch.trim()}"`);
                  } else {
                    toast.info('Select text or type in Find to highlight');
                  }
                }}
              >
                <Highlighter className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => setZoom((z) => Math.max(70, z - 10))}
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </Button>
              <span className="text-xs w-10 text-center">{zoom}%</span>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => setZoom((z) => Math.min(150, z + 10))}
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="flex-1 bg-muted/20 p-6 overflow-y-auto min-h-[480px]">
            <div
              className="mx-auto max-w-2xl rounded-xl border border-border bg-card p-8 shadow-lg space-y-4 transition-transform origin-top"
              style={{ fontSize: `${(zoom / 100) * 14}px` }}
            >
              <div className="flex items-center justify-between border-b border-border pb-3 text-xs text-muted-foreground">
                <span className="font-mono">{doc.name}</span>
                <span>Page {activePageData?.pageNumber || 1}</span>
              </div>
              <h2 className="text-lg font-bold text-foreground">{activePageData?.title}</h2>
              <div className="whitespace-pre-line leading-relaxed text-foreground/90">
                {renderHighlighted(activePageData?.content || doc.summary)}
              </div>
            </div>
          </div>
        </Card>

        {/* Right Panel: AI Summary, Extracted Text, Metadata, Related Questions */}
        <Card className="lg:col-span-3">
          <CardContent className="p-4">
            <Tabs defaultValue="ai">
              <TabsList className="w-full grid grid-cols-3">
                <TabsTrigger value="ai" className="text-xs">AI Insights</TabsTrigger>
                <TabsTrigger value="text" className="text-xs">Text</TabsTrigger>
                <TabsTrigger value="meta" className="text-xs">Metadata</TabsTrigger>
              </TabsList>

              <TabsContent value="ai" className="space-y-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    AI Summary
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {sectionSummary || doc.summary}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs h-7"
                    onClick={() => {
                      setSectionSummary(
                        `Section Summary (Page ${currentPage}): ${activePageData?.content.slice(0, 170)}...`
                      );
                      toast.success(`Summarized page ${currentPage}`);
                    }}
                  >
                    Summarize Page {currentPage}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs h-7"
                    onClick={() => {
                      setGeneratedKeyPoints(doc.keyPoints);
                      toast.success('Key points extracted');
                    }}
                  >
                    Generate Key Points
                  </Button>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold">Key Points</div>
                  <ul className="space-y-1.5 text-xs text-muted-foreground list-disc pl-4">
                    {(generatedKeyPoints || doc.keyPoints).map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-border">
                  <div className="text-xs font-semibold">Related AI Questions</div>
                  <div className="space-y-1.5">
                    {[
                      `What are the key rules in ${doc.name.split('_')[0]}?`,
                      `Who approves exceptions in ${doc.department}?`,
                    ].map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => navigate('/app/assistant')}
                        className="w-full rounded-lg border border-border bg-muted/30 p-2 text-left text-[11px] hover:border-primary/40 transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="text" className="space-y-2">
                <div className="text-xs font-semibold">Extracted Text (Page {currentPage})</div>
                <pre className="max-h-96 overflow-y-auto rounded-lg border border-border bg-muted/30 p-3 text-[11px] font-mono whitespace-pre-wrap text-muted-foreground">
                  {activePageData?.content}
                </pre>
              </TabsContent>

              <TabsContent value="meta" className="space-y-3 text-xs">
                <div className="space-y-2">
                  <div className="flex justify-between py-1 border-b border-border/60">
                    <span className="text-muted-foreground">Uploaded By</span>
                    <span className="font-medium">{doc.uploadedBy}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/60">
                    <span className="text-muted-foreground">Upload Date</span>
                    <span>{formatShortDate(doc.uploadDate)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/60">
                    <span className="text-muted-foreground">Access Level</span>
                    <Badge variant="outline" className="text-[10px]">
                      {doc.accessLevel}
                    </Badge>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/60">
                    <span className="text-muted-foreground">Indexed Chunks</span>
                    <span>{doc.chunkCount}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/60">
                    <span className="text-muted-foreground">Embedding Model</span>
                    <span className="font-mono text-[11px]">{doc.embeddingModel}</span>
                  </div>
                  <div className="pt-1">
                    <span className="text-muted-foreground block mb-1.5">Tags</span>
                    <div className="flex flex-wrap gap-1">
                      {doc.tags.map((t) => (
                        <Badge key={t} variant="muted" className="text-[10px]">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

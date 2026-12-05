import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight,
  Bookmark,
  Clock,
  Filter,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileTypeIcon } from '@/components/common/StatusBadge';
import { EmptyState, SkeletonCard } from '@/components/common/FeedbackStates';
import { PaginationBar } from '@/components/common/PaginationBar';
import { searchService } from '@/services/searchService';
import { useAppStore } from '@/store/useAppStore';
import { SearchMode, SearchResult } from '@/types';
import { formatShortDate } from '@/utils/format';

function HighlightText({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>;
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  if (!escaped) return <>{text}</>;
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        terms.some((t) => part.toLowerCase() === t.toLowerCase()) ? (
          <mark
            key={i}
            className="rounded bg-primary/25 px-0.5 text-foreground font-medium"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export default function KnowledgeSearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const collections = useAppStore((s) => s.collections);
  const users = useAppStore((s) => s.users);
  const recentSearches = useAppStore((s) => s.recentSearches);
  const savedSearches = useAppStore((s) => s.savedSearches);
  const addRecentSearch = useAppStore((s) => s.addRecentSearch);
  const toggleSavedSearch = useAppStore((s) => s.toggleSavedSearch);

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [mode, setMode] = useState<SearchMode>('hybrid');
  const [department, setDepartment] = useState('all');
  const [collectionId, setCollectionId] = useState('all');
  const [format, setFormat] = useState('all');
  const [owner, setOwner] = useState('all');
  const [docCategory, setDocCategory] = useState('all');
  const [dateRange, setDateRange] = useState('all');
  const [minRelevance, setMinRelevance] = useState('0');
  const [sortBy, setSortBy] = useState<'relevance' | 'newest'>('relevance');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);

  const pageSize = 5;

  const runSearch = async (overrideQuery?: string) => {
    const q = overrideQuery ?? query;
    setLoading(true);
    setPage(1);
    if (q.trim()) addRecentSearch(q.trim());
    const data = await searchService.search({
      query: q,
      mode,
      department,
      collectionId,
      format,
      owner,
      sortBy,
    });
    const minScore = Number(minRelevance);
    const filtered = data.filter((r) => {
      if (r.relevance < minScore) return false;
      if (docCategory !== 'all' && r.category !== docCategory) return false;
      if (dateRange === '7d') {
        return Date.now() - new Date(r.uploadDate).getTime() <= 7 * 86400000;
      }
      if (dateRange === '30d') {
        return Date.now() - new Date(r.uploadDate).getTime() <= 30 * 86400000;
      }
      return true;
    });
    setResults(filtered);
    setLoading(false);
  };

  useEffect(() => {
    runSearch(query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, department, collectionId, format, owner, docCategory, dateRange, minRelevance, sortBy]);

  const totalPages = Math.ceil(results.length / pageSize);
  const paginated = results.slice((page - 1) * pageSize, page * pageSize);

  const departments = Array.from(new Set(collections.map((c) => c.department)));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI-Powered Knowledge Search</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Search across documents using Semantic, Keyword, or Hybrid RRF retrieval.
        </p>
      </div>

      {/* Search Bar & Mode Switcher */}
      <Card className="p-4 sm:p-5 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch();
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything about your organization's knowledge..."
              className="h-10 pl-10 pr-4"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="gradient" className="h-10 px-5">
              Search
            </Button>
            {query.trim() && (
              <Button
                type="button"
                variant="outline"
                className="h-10"
                onClick={() => toggleSavedSearch(query.trim())}
                title="Save search"
              >
                <Bookmark
                  className={`h-4 w-4 ${
                    savedSearches.includes(query.trim()) ? 'fill-primary text-primary' : ''
                  }`}
                />
              </Button>
            )}
          </div>
        </form>

        {/* Search Modes */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-1">
            {(
              [
                { id: 'semantic', label: 'Semantic Search', icon: Sparkles },
                { id: 'keyword', label: 'Keyword Search', icon: Search },
                { id: 'hybrid', label: 'Hybrid Search', icon: Zap },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    mode === m.id
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 text-primary" />
                  {m.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Sort by:</span>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as 'relevance' | 'newest')}>
              <SelectTrigger className="h-8 w-36 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevance">Relevance</SelectItem>
                <SelectItem value="newest">Newest First</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 pt-2 border-t border-border/70">
          <Select value={docCategory} onValueChange={setDocCategory}>
            <SelectTrigger className="h-8 text-xs">
              <Filter className="h-3 w-3 mr-1 text-muted-foreground" />
              <SelectValue placeholder="Doc Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Doc Types</SelectItem>
              <SelectItem value="Policy">Policy</SelectItem>
              <SelectItem value="Financial Report">Financial Report</SelectItem>
              <SelectItem value="Architecture RFC">Architecture RFC</SelectItem>
              <SelectItem value="Runbook">Runbook</SelectItem>
              <SelectItem value="Contract Template">Contract Template</SelectItem>
            </SelectContent>
          </Select>

          <Select value={department} onValueChange={setDepartment}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {departments.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={collectionId} onValueChange={setCollectionId}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Collection" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Collections</SelectItem>
              {collections.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={format} onValueChange={setFormat}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="File Format" />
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

          <Select value={owner} onValueChange={setOwner}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Owner" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Owners</SelectItem>
              {users.map((u) => (
                <SelectItem key={u.id} value={u.name}>
                  {u.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Uploaded Date" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any Time</SelectItem>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
            </SelectContent>
          </Select>

          <Select value={minRelevance} onValueChange={setMinRelevance}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Min Relevance" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Any Relevance</SelectItem>
              <SelectItem value="50">50%+ Match</SelectItem>
              <SelectItem value="80">80%+ High Match</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Main Content Grid: Results + Recent/Saved Searches */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-9 space-y-3">
          {loading ? (
            <div className="space-y-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : paginated.length === 0 ? (
            <EmptyState
              title="No matching knowledge results"
              description="Try switching to Hybrid Search, broadening your filters, or searching another keyword."
              actionLabel="Reset Search"
              onAction={() => {
                setQuery('');
                setDepartment('all');
                setCollectionId('all');
                setFormat('all');
                setOwner('all');
                setDocCategory('all');
                setDateRange('all');
                setMinRelevance('0');
              }}
            />
          ) : (
            <>
              <div className="text-xs text-muted-foreground">
                Found <strong className="text-foreground">{results.length}</strong> results using{' '}
                <strong className="text-primary capitalize">{mode}</strong> retrieval
              </div>
              {paginated.map((res) => (
                <Card key={res.id} className="hover:border-primary/40 transition-colors">
                  <CardContent className="p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileTypeIcon format={res.format} />
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold truncate">{res.documentName}</h3>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-0.5">
                            <span>{res.collectionName}</span>
                            <span>·</span>
                            <span>{res.category}</span>
                            <span>·</span>
                            <span>Page {res.pageNumber}</span>
                            <span>·</span>
                            <span>Uploaded {formatShortDate(res.uploadDate)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge variant={res.relevance >= 80 ? 'success' : 'accent'}>
                          {res.relevance}% match
                        </Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            navigate(`/app/documents/${res.documentId}?page=${res.pageNumber}`)
                          }
                        >
                          Open Document
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed rounded-lg bg-muted/30 p-3 border border-border/50">
                      <HighlightText
                        text={res.snippet.slice(0, 280) + (res.snippet.length > 280 ? '...' : '')}
                        terms={res.matchedTerms}
                      />
                    </p>
                  </CardContent>
                </Card>
              ))}

              <PaginationBar
                page={page}
                totalPages={totalPages}
                totalItems={results.length}
                pageSize={pageSize}
                onPageChange={setPage}
              />
            </>
          )}
        </div>

        {/* Side Column: Recent & Saved Searches */}
        <div className="lg:col-span-3 space-y-4">
          <Card className="p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              Recent Searches
            </div>
            <div className="space-y-1.5">
              {recentSearches.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setQuery(item);
                    runSearch(item);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-muted transition-colors"
                >
                  <span className="truncate">{item}</span>
                  <Search className="h-3 w-3 text-muted-foreground shrink-0" />
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Bookmark className="h-3.5 w-3.5 text-primary" />
              Saved Searches
            </div>
            <div className="space-y-1.5">
              {savedSearches.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Bookmark any search query for quick access.
                </p>
              ) : (
                savedSearches.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setQuery(item);
                      runSearch(item);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-muted transition-colors"
                  >
                    <span className="truncate font-medium">{item}</span>
                    <Bookmark className="h-3 w-3 fill-primary text-primary shrink-0" />
                  </button>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

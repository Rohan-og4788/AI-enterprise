import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  FileText,
  FolderKanban,
  MessageSquare,
  Search,
  Users,
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/store/useAppStore';

export function GlobalSearchModal() {
  const open = useAppStore((s) => s.globalSearchOpen);
  const setOpen = useAppStore((s) => s.setGlobalSearchOpen);
  const documents = useAppStore((s) => s.documents);
  const collections = useAppStore((s) => s.collections);
  const conversations = useAppStore((s) => s.conversations);
  const users = useAppStore((s) => s.users);
  const folders = useAppStore((s) => s.folders);
  const setActiveConversationId = useAppStore((s) => s.setActiveConversationId);

  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  const q = query.trim().toLowerCase();

  const matches = useMemo(() => {
    const docMatches = documents
      .filter(
        (d) =>
          !q ||
          d.name.toLowerCase().includes(q) ||
          d.department.toLowerCase().includes(q) ||
          d.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 4);

    const colMatches = collections
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      )
      .slice(0, 3);

    const convMatches = conversations
      .filter((c) => !q || c.title.toLowerCase().includes(q))
      .slice(0, 3);

    const userMatches = users
      .filter(
        (u) =>
          !q ||
          u.name.toLowerCase().includes(q) ||
          u.department.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
      )
      .slice(0, 3);

    const kbMatches = folders
      .filter(
        (f) =>
          !q ||
          f.name.toLowerCase().includes(q) ||
          f.department.toLowerCase().includes(q)
      )
      .slice(0, 3);

    return { docMatches, colMatches, convMatches, userMatches, kbMatches };
  }, [q, documents, collections, conversations, users, folders]);

  const go = (path: string) => {
    setOpen(false);
    setQuery('');
    navigate(path);
  };

  const totalCount =
    matches.docMatches.length +
    matches.colMatches.length +
    matches.convMatches.length +
    matches.userMatches.length +
    matches.kbMatches.length;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden gap-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Global Knowledge Search</DialogTitle>
        </DialogHeader>
        <div className="flex items-center border-b border-border px-4 py-3 gap-2.5">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search documents, collections, conversations, team members, knowledge base..."
            className="border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
          />
          <kbd className="hidden sm:inline-flex items-center rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
            ESC
          </kbd>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-3 space-y-4">
          {totalCount === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No matching records found for "{query}".{' '}
              <button
                type="button"
                className="text-primary hover:underline font-medium"
                onClick={() => go(`/app/search?q=${encodeURIComponent(query)}`)}
              >
                Run AI Semantic Search →
              </button>
            </div>
          ) : (
            <>
              {matches.docMatches.length > 0 && (
                <div>
                  <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Documents
                  </div>
                  <div className="space-y-1">
                    {matches.docMatches.map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => go(`/app/documents/${doc.id}`)}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-muted transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="h-4 w-4 text-primary shrink-0" />
                          <span className="truncate font-medium">{doc.name}</span>
                        </div>
                        <Badge variant="outline" className="shrink-0 text-[10px]">
                          {doc.collectionName}
                        </Badge>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matches.colMatches.length > 0 && (
                <div>
                  <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Collections
                  </div>
                  <div className="space-y-1">
                    {matches.colMatches.map((col) => (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => go(`/app/collections?id=${col.id}`)}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-muted transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FolderKanban className="h-4 w-4 text-secondary shrink-0" />
                          <span className="truncate font-medium">{col.name}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {col.documentCount} docs
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matches.convMatches.length > 0 && (
                <div>
                  <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    AI Conversations
                  </div>
                  <div className="space-y-1">
                    {matches.convMatches.map((conv) => (
                      <button
                        key={conv.id}
                        type="button"
                        onClick={() => {
                          setActiveConversationId(conv.id);
                          go('/app/assistant');
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-muted transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <MessageSquare className="h-4 w-4 text-accent shrink-0" />
                          <span className="truncate font-medium">{conv.title}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {conv.messages.length} msgs
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matches.userMatches.length > 0 && (
                <div>
                  <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Team Members
                  </div>
                  <div className="space-y-1">
                    {matches.userMatches.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => go('/app/team')}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-muted transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Users className="h-4 w-4 text-emerald-400 shrink-0" />
                          <span className="truncate font-medium">{user.name}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">{user.department}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matches.kbMatches.length > 0 && (
                <div>
                  <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Knowledge Base
                  </div>
                  <div className="space-y-1">
                    {matches.kbMatches.map((folder) => (
                      <button
                        key={folder.id}
                        type="button"
                        onClick={() => go('/app/knowledge-base')}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-muted transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <BookOpen className="h-4 w-4 text-amber-400 shrink-0" />
                          <span className="truncate font-medium">{folder.name}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">{folder.department}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
          <span>Press Ctrl+K anywhere to search</span>
          <button
            type="button"
            onClick={() => go(`/app/search${q ? `?q=${encodeURIComponent(query)}` : ''}`)}
            className="text-primary hover:underline font-medium"
          >
            Open Full Knowledge Search →
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

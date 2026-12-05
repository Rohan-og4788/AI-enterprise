import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Archive,
  BookOpen,
  Bot,
  Check,
  Copy,
  Download,
  Edit3,
  Eraser,
  FileText,
  Filter,
  Loader2,
  MessageSquarePlus,
  MoreVertical,
  Paperclip,
  Pencil,
  Pin,
  RefreshCw,
  Search,
  Send,
  Share2,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { chatService } from '@/services/chatService';
import { useAppStore } from '@/store/useAppStore';
import { ChatMessage, ChatResponseLength } from '@/types';
import { formatRelativeTime } from '@/utils/format';
import { toast } from 'sonner';

const SUGGESTED_PROMPTS = [
  'Summarize the uploaded company documents.',
  "Find the company's leave policy.",
  'What are the major points in the latest financial report?',
  'Compare two uploaded documents.',
  'Find information related to Engineering RAG architecture.',
];

const AI_MODELS = [
  'Nexus Pro-4 (Enterprise RAG)',
  'Nexus Fast-3.5',
  'Nexus Deep-Analyst',
];

const LOADING_PHASES = [
  'Understanding your question...',
  'Searching enterprise knowledge...',
  'Retrieving relevant documents...',
  'Generating response...',
];

export default function AIAssistantPage() {
  const navigate = useNavigate();
  const conversations = useAppStore((s) => s.conversations);
  const activeId = useAppStore((s) => s.activeConversationId);
  const collections = useAppStore((s) => s.collections);
  const documents = useAppStore((s) => s.documents);
  const aiConfig = useAppStore((s) => s.aiConfig);

  const setActiveId = useAppStore((s) => s.setActiveConversationId);
  const createConversation = useAppStore((s) => s.createConversation);
  const updateConversation = useAppStore((s) => s.updateConversation);
  const deleteConversation = useAppStore((s) => s.deleteConversation);
  const clearConversationMessages = useAppStore((s) => s.clearConversationMessages);
  const appendChatMessage = useAppStore((s) => s.appendChatMessage);
  const updateChatMessage = useAppStore((s) => s.updateChatMessage);
  const replaceAfter = useAppStore((s) => s.replaceConversationMessagesAfter);

  const [convSearch, setConvSearch] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [promptInput, setPromptInput] = useState('');
  const [responseLength, setResponseLength] = useState<ChatResponseLength>(aiConfig.responseLength);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [loadingPhaseIdx, setLoadingPhaseIdx] = useState<number | null>(null);
  const [streamingText, setStreamingText] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [renameDialogId, setRenameDialogId] = useState<string | null>(null);
  const [renameTitle, setRenameTitle] = useState('');
  const [shareOpen, setShareOpen] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === activeId) || conversations[0],
    [conversations, activeId]
  );

  useEffect(() => {
    if (!activeId && conversations[0]) {
      setActiveId(conversations[0].id);
    }
  }, [activeId, conversations, setActiveId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, streamingText, loadingPhaseIdx]);

  const filteredConvs = useMemo(() => {
    const q = convSearch.trim().toLowerCase();
    return conversations.filter((c) => {
      if (showArchived ? !c.archived : c.archived) return false;
      if (!q) return true;
      return c.title.toLowerCase().includes(q);
    });
  }, [conversations, convSearch, showArchived]);

  const pinnedConvs = filteredConvs.filter((c) => c.pinned);
  const recentConvs = filteredConvs.filter((c) => !c.pinned);

  const runAssistantTurn = async (convId: string, questionText: string) => {
    const conv = useAppStore.getState().conversations.find((c) => c.id === convId);
    if (!conv) return;

    setLoadingPhaseIdx(0);
    setStreamingText('');

    const phaseTimer1 = setTimeout(() => setLoadingPhaseIdx(1), 350);
    const phaseTimer2 = setTimeout(() => setLoadingPhaseIdx(2), 700);
    const phaseTimer3 = setTimeout(() => setLoadingPhaseIdx(3), 1050);

    try {
      const result = await chatService.sendMessage({
        conversationId: convId,
        prompt: questionText,
        collectionId: conv.collectionId,
        selectedDocumentIds: selectedDocIds.length > 0 ? selectedDocIds : undefined,
        model: conv.model,
        responseLength,
      });

      await new Promise((r) => setTimeout(r, 1250));
      clearTimeout(phaseTimer1);
      clearTimeout(phaseTimer2);
      clearTimeout(phaseTimer3);

      // Stream tokens smoothly
      setLoadingPhaseIdx(null);
      const words = result.fullText.split(' ');
      let acc = '';
      for (let i = 0; i < words.length; i += 4) {
        acc = words.slice(0, i + 4).join(' ');
        setStreamingText(acc);
        await new Promise((r) => setTimeout(r, 18));
      }
      setStreamingText('');

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        role: 'assistant',
        content: result.fullText,
        timestamp: new Date().toISOString(),
        model: conv.model,
        citations: result.citations,
        feedback: null,
        followUpSuggestions: result.followUpSuggestions,
      };
      appendChatMessage(convId, aiMsg);
    } catch {
      clearTimeout(phaseTimer1);
      clearTimeout(phaseTimer2);
      clearTimeout(phaseTimer3);
      setLoadingPhaseIdx(null);
      setStreamingText('');
      toast.error('Unable to generate response');
    }
  };

  const handleSend = async (overridePrompt?: string) => {
    const text = (overridePrompt ?? promptInput).trim();
    if (!text || loadingPhaseIdx !== null || streamingText) return;

    let targetId = activeConv?.id;
    if (!targetId) {
      targetId = createConversation(aiConfig.defaultCollectionId, aiConfig.defaultModel);
    }

    if (!overridePrompt) setPromptInput('');

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    appendChatMessage(targetId, userMsg);
    await runAssistantTurn(targetId, text);
  };

  const handleRegenerate = async (assistantMessageId: string) => {
    if (!activeConv) return;
    const idx = activeConv.messages.findIndex((m) => m.id === assistantMessageId);
    if (idx <= 0) return;
    const prevUser = [...activeConv.messages.slice(0, idx)]
      .reverse()
      .find((m) => m.role === 'user');
    if (!prevUser) return;

    replaceAfter(activeConv.id, assistantMessageId, []);
    await runAssistantTurn(activeConv.id, prevUser.content);
  };

  const handleSaveEditedQuestion = async (msgId: string) => {
    if (!activeConv || !editingText.trim()) return;
    const updatedUserMsg: ChatMessage = {
      id: msgId,
      role: 'user',
      content: editingText.trim(),
      timestamp: new Date().toISOString(),
    };
    replaceAfter(activeConv.id, msgId, [updatedUserMsg]);
    setEditingMsgId(null);
    await runAssistantTurn(activeConv.id, updatedUserMsg.content);
  };

  const handleExportPdf = () => {
    toast.info('Opening browser print dialog to export conversation as PDF');
    window.print();
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    toast.success('Copied response to clipboard');
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="grid lg:grid-cols-12 gap-4 h-[calc(100vh-8.5rem)] min-h-[580px]">
      {/* Left Panel: Conversation Sidebar */}
      <div className="lg:col-span-3 flex flex-col rounded-xl border border-border bg-card overflow-hidden">
        <div className="p-3 border-b border-border space-y-2.5">
          <Button
            variant="gradient"
            className="w-full"
            size="sm"
            onClick={() => createConversation(aiConfig.defaultCollectionId, aiConfig.defaultModel)}
          >
            <MessageSquarePlus className="h-4 w-4" />
            New Chat
          </Button>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={convSearch}
              onChange={(e) => setConvSearch(e.target.value)}
              placeholder="Search conversations..."
              className="pl-8 h-8 text-xs"
            />
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={() => setShowArchived(false)}
              className={`font-medium ${!showArchived ? 'text-primary' : 'text-muted-foreground'}`}
            >
              Active ({conversations.filter((c) => !c.archived).length})
            </button>
            <button
              type="button"
              onClick={() => setShowArchived(true)}
              className={`font-medium ${showArchived ? 'text-primary' : 'text-muted-foreground'}`}
            >
              Archived ({conversations.filter((c) => c.archived).length})
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-4">
          {pinnedConvs.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Pinned Conversations
              </div>
              {pinnedConvs.map((c) => (
                <ConversationListItem
                  key={c.id}
                  conv={c}
                  active={c.id === activeConv?.id}
                  onSelect={() => setActiveId(c.id)}
                  onPin={() => updateConversation(c.id, { pinned: !c.pinned })}
                  onArchive={() => updateConversation(c.id, { archived: !c.archived })}
                  onRename={() => {
                    setRenameDialogId(c.id);
                    setRenameTitle(c.title);
                  }}
                  onDelete={() => deleteConversation(c.id)}
                />
              ))}
            </div>
          )}

          <div className="space-y-1">
            <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {showArchived ? 'Archived Conversations' : 'Recent Conversations'}
            </div>
            {recentConvs.length === 0 ? (
              <p className="px-2 py-4 text-xs text-muted-foreground text-center">
                No conversations found.
              </p>
            ) : (
              recentConvs.map((c) => (
                <ConversationListItem
                  key={c.id}
                  conv={c}
                  active={c.id === activeConv?.id}
                  onSelect={() => setActiveId(c.id)}
                  onPin={() => updateConversation(c.id, { pinned: !c.pinned })}
                  onArchive={() => updateConversation(c.id, { archived: !c.archived })}
                  onRename={() => {
                    setRenameDialogId(c.id);
                    setRenameTitle(c.title);
                  }}
                  onDelete={() => deleteConversation(c.id)}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="lg:col-span-9 flex flex-col rounded-xl border border-border bg-card overflow-hidden">
        {/* Top Toolbar: Collection, Model, Document Scope, Response Length, Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5 bg-background/40">
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={activeConv?.collectionId || 'all'}
              onValueChange={(val) =>
                activeConv && updateConversation(activeConv.id, { collectionId: val })
              }
            >
              <SelectTrigger className="h-8 w-44 text-xs">
                <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" />
                <SelectValue placeholder="Knowledge Collection" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Collections</SelectItem>
                {collections.map((col) => (
                  <SelectItem key={col.id} value={col.id}>
                    {col.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={activeConv?.model || AI_MODELS[0]}
              onValueChange={(val) =>
                activeConv && updateConversation(activeConv.id, { model: val })
              }
            >
              <SelectTrigger className="h-8 w-48 text-xs">
                <Sparkles className="h-3.5 w-3.5 text-secondary shrink-0" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AI_MODELS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Search only selected documents */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 text-xs">
                  <Filter className="h-3.5 w-3.5" />
                  Docs ({selectedDocIds.length || 'All'})
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-80">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold">Search Selected Documents Only</span>
                  {selectedDocIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedDocIds([])}
                      className="text-[11px] text-primary hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="max-h-56 overflow-y-auto space-y-2">
                  {documents
                    .filter((d) => d.status === 'Indexed')
                    .map((doc) => {
                      const checked = selectedDocIds.includes(doc.id);
                      return (
                        <label
                          key={doc.id}
                          className="flex items-center gap-2 text-xs cursor-pointer rounded p-1 hover:bg-muted/50"
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(v) =>
                              setSelectedDocIds((prev) =>
                                v ? [...prev, doc.id] : prev.filter((id) => id !== doc.id)
                              )
                            }
                          />
                          <span className="truncate">{doc.name}</span>
                        </label>
                      );
                    })}
                </div>
              </PopoverContent>
            </Popover>

            <Select
              value={responseLength}
              onValueChange={(v) => setResponseLength(v as ChatResponseLength)}
            >
              <SelectTrigger className="h-8 w-32 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Concise">Concise</SelectItem>
                <SelectItem value="Balanced">Balanced</SelectItem>
                <SelectItem value="Detailed">Detailed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => setShareOpen(true)} title="Share">
              <Share2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={handleExportPdf} title="Export as PDF">
              <Download className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => {
                if (activeConv) {
                  clearConversationMessages(activeConv.id);
                  toast.info('Conversation cleared');
                }
              }}
              title="Clear conversation"
            >
              <Eraser className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {!activeConv || activeConv.messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center max-w-2xl mx-auto py-8">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent text-white shadow-lg shadow-primary/20">
                <Bot className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-bold">Enterprise Knowledge Assistant</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Ask questions across your internal policies, financial reports, legal contracts, and
                engineering specs with verified page-level citations.
              </p>
              <Badge variant="outline" className="mt-3 text-[11px]">
                Frontend RAG Simulation Mode — Ready for backend POST /chat/message
              </Badge>

              <div className="mt-7 grid gap-2.5 sm:grid-cols-2 w-full text-left">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="flex items-start gap-2.5 rounded-xl border border-border bg-background/50 p-3.5 text-xs font-medium hover:border-primary/50 hover:bg-primary/5 transition-all"
                  >
                    <Sparkles className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {activeConv.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary border border-primary/25 mt-0.5">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-3xl space-y-3 ${
                      msg.role === 'user'
                        ? 'rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-primary-foreground'
                        : 'flex-1 rounded-2xl border border-border bg-background/60 p-4 sm:p-5'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      editingMsgId === msg.id ? (
                        <div className="space-y-2 min-w-[260px]">
                          <Textarea
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            className="bg-background text-foreground text-sm"
                          />
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingMsgId(null)}
                            >
                              Cancel
                            </Button>
                            <Button size="sm" onClick={() => handleSaveEditedQuestion(msg.id)}>
                              Save &amp; Resend
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="group flex items-start gap-2">
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMsgId(msg.id);
                              setEditingText(msg.content);
                            }}
                            className="opacity-60 hover:opacity-100 p-0.5 shrink-0"
                            title="Edit question"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )
                    ) : (
                      <>
                        <div className="nexus-prose">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                        </div>

                        {/* Citations Panel */}
                        {msg.citations && msg.citations.length > 0 && (
                          <div className="mt-4 pt-3 border-t border-border/70 space-y-2">
                            <div className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                              <FileText className="h-3.5 w-3.5 text-accent" />
                              Sources Used ({msg.citations.length})
                            </div>
                            <div className="grid gap-2 sm:grid-cols-2">
                              {msg.citations.map((cit) => (
                                <div
                                  key={cit.id}
                                  className="rounded-lg border border-border bg-card p-3 space-y-1.5"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold truncate">
                                      {cit.documentName}
                                    </span>
                                    <Badge variant="outline" className="text-[10px] shrink-0">
                                      Page {cit.pageNumber}
                                    </Badge>
                                  </div>
                                  <p className="text-[11px] text-muted-foreground line-clamp-2">
                                    {cit.snippet}
                                  </p>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 px-2 text-[11px] text-primary"
                                    onClick={() =>
                                      navigate(
                                        `/app/documents/${cit.documentId}?page=${cit.pageNumber}`
                                      )
                                    }
                                  >
                                    View Document →
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Action Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/50 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs"
                              onClick={() => handleCopy(msg.id, msg.content)}
                            >
                              {copiedId === msg.id ? (
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              Copy
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs"
                              onClick={() => handleRegenerate(msg.id)}
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                              Regenerate
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className={`h-7 w-7 ${
                                msg.feedback === 'up' ? 'text-emerald-400' : ''
                              }`}
                              onClick={() => {
                                updateChatMessage(activeConv.id, msg.id, {
                                  feedback: msg.feedback === 'up' ? null : 'up',
                                });
                                toast.success('Feedback recorded');
                              }}
                              aria-label="Helpful"
                            >
                              <ThumbsUp className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className={`h-7 w-7 ${
                                msg.feedback === 'down' ? 'text-rose-400' : ''
                              }`}
                              onClick={() => {
                                updateChatMessage(activeConv.id, msg.id, {
                                  feedback: msg.feedback === 'down' ? null : 'down',
                                });
                                toast.info('Feedback recorded');
                              }}
                              aria-label="Not helpful"
                            >
                              <ThumbsDown className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                          <span className="text-[10px]">
                            {msg.model || activeConv.model}
                          </span>
                        </div>

                        {/* Follow-up suggestions */}
                        {msg.followUpSuggestions && msg.followUpSuggestions.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {msg.followUpSuggestions.map((fq) => (
                              <button
                                key={fq}
                                type="button"
                                onClick={() => handleSend(fq)}
                                className="rounded-full border border-border bg-muted/40 px-3 py-1 text-[11px] text-muted-foreground hover:border-primary/40 hover:text-foreground transition-colors"
                              >
                                + {fq}
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {msg.role === 'user' && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground mt-0.5">
                      <UserIcon className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))}

              {/* Loading Simulation Phases */}
              {loadingPhaseIdx !== null && (
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary border border-primary/25">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                  <div className="rounded-2xl border border-border bg-background/60 px-4 py-3 space-y-2 max-w-md">
                    <div className="flex items-center gap-2 text-xs font-medium text-primary">
                      <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                      {LOADING_PHASES[loadingPhaseIdx]}
                    </div>
                    <div className="space-y-1.5">
                      <div className="h-2.5 w-56 rounded skeleton-shimmer" />
                      <div className="h-2.5 w-40 rounded skeleton-shimmer" />
                    </div>
                  </div>
                </div>
              )}

              {/* Streaming Response UI */}
              {streamingText && (
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary border border-primary/25">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="flex-1 max-w-3xl rounded-2xl border border-border bg-background/60 p-4 sm:p-5">
                    <div className="nexus-prose">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{streamingText}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </>
          )}
        </div>

        {/* Chat Input Bar */}
        <div className="border-t border-border p-3 sm:p-4 bg-background/50">
          <div className="flex items-end gap-2 rounded-xl border border-border bg-card p-2 focus-within:border-primary/50 transition-colors">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => navigate('/app/documents/upload')}
              title="Upload document to workspace"
            >
              <Paperclip className="h-4 w-4 text-muted-foreground" />
            </Button>
            <Textarea
              rows={1}
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask anything across your enterprise documents... (Enter to send)"
              className="min-h-[38px] max-h-32 resize-none border-0 bg-transparent p-1.5 shadow-none focus-visible:ring-0"
            />
            <Button
              variant="gradient"
              size="sm"
              disabled={!promptInput.trim() || loadingPhaseIdx !== null || Boolean(streamingText)}
              onClick={() => handleSend()}
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Rename Conversation Dialog */}
      <Dialog open={Boolean(renameDialogId)} onOpenChange={(o) => !o && setRenameDialogId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Rename Conversation</DialogTitle>
            <DialogDescription>Give this knowledge thread a descriptive title.</DialogDescription>
          </DialogHeader>
          <Input value={renameTitle} onChange={(e) => setRenameTitle(e.target.value)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameDialogId(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (renameDialogId && renameTitle.trim()) {
                  updateConversation(renameDialogId, { title: renameTitle.trim() });
                  toast.success('Conversation renamed');
                }
                setRenameDialogId(null);
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Conversation Dialog */}
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Share Conversation</DialogTitle>
            <DialogDescription>
              Share a read-only link with authenticated members of your organization.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <Input
              readOnly
              value={`${window.location.origin}/app/assistant?thread=${activeConv?.id || ''}`}
            />
            <Button
              onClick={() => {
                navigator.clipboard?.writeText(
                  `${window.location.origin}/app/assistant?thread=${activeConv?.id || ''}`
                );
                toast.success('Workspace thread link copied');
              }}
            >
              Copy
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ConversationListItem({
  conv,
  active,
  onSelect,
  onPin,
  onArchive,
  onRename,
  onDelete,
}: {
  conv: { id: string; title: string; updatedAt: string; pinned: boolean; archived: boolean };
  active: boolean;
  onSelect: () => void;
  onPin: () => void;
  onArchive: () => void;
  onRename: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      className={`group flex items-center justify-between gap-1 rounded-lg px-2.5 py-2 text-xs transition-colors cursor-pointer ${
        active
          ? 'bg-primary/15 text-primary border border-primary/25'
          : 'hover:bg-muted/60 text-foreground border border-transparent'
      }`}
      onClick={onSelect}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {conv.pinned && <Pin className="h-3 w-3 shrink-0 text-primary" />}
          <span className="truncate font-medium">{conv.title}</span>
        </div>
        <div className="text-[10px] text-muted-foreground mt-0.5">
          {formatRelativeTime(conv.updatedAt)}
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-muted text-muted-foreground"
            aria-label="Conversation options"
          >
            <MoreVertical className="h-3.5 w-3.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
          <DropdownMenuItem onClick={onPin}>
            <Pin className="h-3.5 w-3.5" />
            {conv.pinned ? 'Unpin' : 'Pin conversation'}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onRename}>
            <Pencil className="h-3.5 w-3.5" />
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onArchive}>
            <Archive className="h-3.5 w-3.5" />
            {conv.archived ? 'Unarchive' : 'Archive'}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-red-400" onClick={onDelete}>
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

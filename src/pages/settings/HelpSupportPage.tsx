import { useState } from 'react';
import {
  BookOpen,
  Bot,
  FileUp,
  HelpCircle,
  LifeBuoy,
  Paperclip,
  Search,
  Send,
  Shield,
  UserCog,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';
import { formatShortDate } from '@/utils/format';
import { toast } from 'sonner';

const GUIDES = [
  {
    icon: BookOpen,
    title: 'Getting Started',
    desc: 'Create your organization workspace, configure departments, and invite team members.',
    steps: [
      'Switch or configure your Organization under Administration → Organization Settings.',
      'Create department collections such as HR, Finance, Engineering, and Legal.',
      'Invite colleagues and assign roles (Super Admin, Org Admin, Manager, Employee, Viewer).',
    ],
  },
  {
    icon: FileUp,
    title: 'Document Upload Guide',
    desc: 'Supported formats, batch uploads, metadata tagging, and the 7-stage indexing pipeline.',
    steps: [
      'Upload PDF, DOCX, DOC, TXT, CSV, XLSX, or PPTX files up to 250 MB.',
      'Assign each batch to a Knowledge Collection and set Access Permissions.',
      'Monitor Text Extraction, Chunk Generation, and Vector Indexing in real time.',
    ],
  },
  {
    icon: Bot,
    title: 'AI Assistant Guide',
    desc: 'Get cited answers, scope conversations to collections, and verify source pages.',
    steps: [
      'Select a specific Knowledge Collection or individual documents before asking a question.',
      'Adjust Response Length (Concise, Balanced, Detailed) and model selection.',
      'Click any Source Citation card to open the Document Viewer directly at the cited page.',
    ],
  },
  {
    icon: Search,
    title: 'Knowledge Search Guide',
    desc: 'Choose between Semantic, Keyword, and Hybrid RRF search modes with filters.',
    steps: [
      'Use Semantic Search for natural language concepts and Hybrid Search for policy codes + meaning.',
      'Narrow results by department, file format, owner, upload date, or relevance score.',
      'Bookmark frequent queries to your Saved Searches sidebar.',
    ],
  },
  {
    icon: UserCog,
    title: 'Account Management',
    desc: 'Update your profile, theme mode, time zone, and personal notification preferences.',
    steps: [
      'Navigate to Personal → My Profile to edit your bio, department, or password.',
      'Use Preferences to switch between Dark Mode and Light Mode or set your default landing page.',
    ],
  },
  {
    icon: Shield,
    title: 'Security Information',
    desc: 'Understand active session controls, 2FA settings, audit logs, and backend ACL enforcement.',
    steps: [
      'Review active devices and revoke unrecognized sessions under Security & Audit Logs.',
      'Role permissions and document access policies must be enforced by your connected backend.',
    ],
  },
];

export default function HelpSupportPage() {
  const user = useAuthStore((s) => s.user);
  const tickets = useAppStore((s) => s.supportTickets);
  const addTicket = useAppStore((s) => s.addSupportTicket);

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Document Ingestion');
  const [description, setDescription] = useState('');
  const [screenshotName, setScreenshotName] = useState<string | null>(null);

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      toast.error('Please enter a subject and issue description');
      return;
    }
    addTicket({
      id: `TKT-${Math.floor(4100 + Math.random() * 899)}`,
      subject: subject.trim(),
      category,
      status: 'Open',
      createdAt: new Date().toISOString(),
      lastReply: new Date().toISOString(),
    });
    setSubject('');
    setDescription('');
    setScreenshotName(null);
    toast.success('Support ticket submitted');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Help Center &amp; Support</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Browse platform documentation guides, FAQs, or submit a support ticket.
        </p>
      </div>

      <Tabs defaultValue="guides">
        <TabsList>
          <TabsTrigger value="guides" className="gap-1.5">
            <HelpCircle className="h-3.5 w-3.5" />
            Help Center &amp; Guides
          </TabsTrigger>
          <TabsTrigger value="contact" className="gap-1.5">
            <LifeBuoy className="h-3.5 w-3.5" />
            Contact Support ({tickets.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="guides" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {GUIDES.map((g) => {
              const Icon = g.icon;
              return (
                <Card key={g.title} className="p-5 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">{g.title}</h3>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">{g.desc}</p>
                  <ul className="space-y-1.5 text-xs text-foreground/90 list-disc pl-4">
                    {g.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </Card>
              );
            })}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Frequently Asked Questions</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 text-xs">
              <div className="rounded-lg border border-border p-3.5 space-y-1">
                <div className="font-semibold text-sm">Why did a PDF show "Failed" status?</div>
                <p className="text-muted-foreground">
                  Encrypted or password-protected PDFs cannot be extracted automatically. Upload an
                  unlocked copy and click Reprocess in the Documents Library.
                </p>
              </div>
              <div className="rounded-lg border border-border p-3.5 space-y-1">
                <div className="font-semibold text-sm">How do I connect a live AI backend?</div>
                <p className="text-muted-foreground">
                  Set <code>VITE_API_BASE_URL</code> and <code>VITE_USE_MOCK_API=false</code> in
                  your environment variables to route service calls to your backend API.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact" className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle className="text-base">Submit a Support Ticket</CardTitle>
              <CardDescription>
                Reach our enterprise support engineering team.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitTicket} className="space-y-3.5">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Name</Label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label>Email</Label>
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Subject</Label>
                    <Input
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Brief summary of the issue"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Issue Category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Document Ingestion">Document Ingestion</SelectItem>
                        <SelectItem value="AI Assistant & Citations">
                          AI Assistant &amp; Citations
                        </SelectItem>
                        <SelectItem value="Security & Compliance">
                          Security &amp; Compliance
                        </SelectItem>
                        <SelectItem value="Integrations & Sync">Integrations &amp; Sync</SelectItem>
                        <SelectItem value="Billing & Seats">Billing &amp; Seats</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label>Description</Label>
                  <Textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe steps to reproduce or questions for our team..."
                  />
                </div>

                <div className="space-y-1">
                  <Label>Attach Screenshot (Optional)</Label>
                  <label className="flex items-center gap-2 rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground cursor-pointer hover:border-primary/40">
                    <Paperclip className="h-4 w-4 text-primary" />
                    <span>{screenshotName || 'Click to attach PNG, JPG, or PDF'}</span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={(e) => setScreenshotName(e.target.files?.[0]?.name || null)}
                    />
                  </label>
                </div>

                <Button type="submit" variant="gradient" className="w-full">
                  <Send className="h-4 w-4" />
                  Submit Support Request
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-6 h-fit">
            <CardHeader>
              <CardTitle className="text-base">Support Ticket History</CardTitle>
              <CardDescription>Track recent enterprise support requests.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-border p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-primary font-semibold">{t.id}</span>
                    <Badge
                      variant={
                        t.status === 'Resolved'
                          ? 'success'
                          : t.status === 'In Progress'
                            ? 'accent'
                            : 'warning'
                      }
                    >
                      {t.status}
                    </Badge>
                  </div>
                  <div className="text-sm font-medium">{t.subject}</div>
                  <div className="text-xs text-muted-foreground">
                    {t.category} · Created {formatShortDate(t.createdAt)}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  ChevronDown,
  Database,
  FileSearch,
  FileText,
  FolderOpen,
  Lock,
  Search,
  Shield,
  Sparkles,
  UploadCloud,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const FEATURES = [
  {
    icon: Search,
    title: 'AI-Powered Knowledge Search',
    desc: 'Retrieve exact clauses, policies, and project specs across thousands of files in milliseconds.',
  },
  {
    icon: FolderOpen,
    title: 'Intelligent Document Management',
    desc: 'Organize PDFs, DOCX, XLSX, PPTX, and CSVs into structured collections with automated indexing status.',
  },
  {
    icon: Bot,
    title: 'Context-Aware AI Assistant',
    desc: 'Ask complex questions in natural language and receive grounded answers with page-level citations.',
  },
  {
    icon: FileSearch,
    title: 'Semantic Search',
    desc: 'Combine meaning-based vector search with keyword precision using hybrid retrieval modes.',
  },
  {
    icon: Shield,
    title: 'Enterprise Security',
    desc: 'Designed for strict tenant isolation, role-based access control, and comprehensive audit logging.',
  },
  {
    icon: Sparkles,
    title: 'Automated Document Summarization',
    desc: 'Instantly extract executive summaries, key takeaways, and section outlines from long reports.',
  },
  {
    icon: BarChart3,
    title: 'Knowledge Analytics',
    desc: 'Track query trends, search success rates, document coverage, and department adoption.',
  },
  {
    icon: Users,
    title: 'Team Collaboration',
    desc: 'Share curated collections, manage team permissions, and monitor workspace activity in real time.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: UploadCloud,
    title: 'Upload Documents',
    desc: 'Drag and drop PDFs, Word docs, spreadsheets, or slide decks into organized collections.',
  },
  {
    step: '02',
    icon: Database,
    title: 'AI Processes Information',
    desc: 'Text extraction, semantic chunking, and vector indexing prepare your knowledge for retrieval.',
  },
  {
    step: '03',
    icon: Search,
    title: 'Ask Natural Language Questions',
    desc: 'Query your organization knowledge base using conversational prompts or hybrid search.',
  },
  {
    step: '04',
    icon: FileText,
    title: 'Receive Intelligent Answers',
    desc: 'Get synthesized responses with verifiable citations linking directly to source pages.',
  },
];

const SECURITY_PILLARS = [
  {
    title: 'Private Enterprise Knowledge',
    desc: 'Internal documents remain scoped strictly to your organization workspace and are never shared publicly.',
  },
  {
    title: 'Secure Authentication',
    desc: 'Supports session-based authentication, password policies, and two-factor authentication workflows.',
  },
  {
    title: 'Role-Based Access',
    desc: 'Five configurable enterprise roles from Super Admin to Viewer govern workspace capabilities.',
  },
  {
    title: 'Document Permissions',
    desc: 'Assign organization-wide, department-only, or restricted access levels per document and collection.',
  },
  {
    title: 'Data Isolation',
    desc: 'Architected for per-organization logical isolation so queries only retrieve authorized tenant records.',
  },
  {
    title: 'Secure Document Handling',
    desc: 'Audit trails record uploads, downloads, permission edits, and administrative actions for oversight.',
  },
];

const PRICING_TIERS = [
  {
    name: 'Starter',
    price: '$29',
    unit: '/ user / month (placeholder)',
    desc: 'For growing teams centralizing internal playbooks and policies.',
    features: [
      'Up to 2,500 documents',
      '25 GB workspace storage',
      'Semantic & keyword search',
      'AI Assistant with citations',
      'Standard email support',
    ],
    cta: 'Start Free Trial',
    popular: false,
  },
  {
    name: 'Professional',
    price: '$59',
    unit: '/ user / month (placeholder)',
    desc: 'For cross-functional organizations scaling AI knowledge workflows.',
    features: [
      'Up to 25,000 documents',
      '250 GB workspace storage',
      'Hybrid RAG + multi-model selector',
      'Usage & AI performance analytics',
      'Role-based permissions matrix',
      'Drive, Notion & Slack connectors',
    ],
    cta: 'Get Started Free',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    unit: 'Annual enterprise agreement',
    desc: 'For large organizations requiring custom governance and deployment.',
    features: [
      'Unlimited documents & collections',
      'Custom storage & retention policies',
      'Dedicated backend RAG deployment',
      'Full audit logs & custom roles',
      'Priority onboarding & SLA',
    ],
    cta: 'Contact Sales',
    popular: false,
  },
];

const SAMPLE_TESTIMONIALS = [
  {
    quote:
      'Sample Quote: "Finding regional HR policies and contract clauses used to take 30 minutes of Slack messages. Now our teams get cited answers in seconds."',
    author: 'Sarah Jenkins (Sample)',
    role: 'VP of Operations, Sample Enterprise Co.',
  },
  {
    quote:
      'Sample Quote: "Combining Notion-style collections with Perplexity-grade citations transformed how new engineers onboard onto our architecture RFCs."',
    author: 'Daniel Park (Sample)',
    role: 'Head of Platform Engineering, Sample Tech',
  },
  {
    quote:
      'Sample Quote: "The role-based permissions and audit visibility gave our Legal and Finance leaders the confidence to centralize sensitive reports."',
    author: 'Elena Rostova (Sample)',
    role: 'General Counsel, Sample Global Group',
  },
];

const FAQS = [
  {
    q: 'How does the Nexus AI platform work?',
    a: 'You upload internal documents into department collections. When connected to your backend RAG pipeline, documents are extracted, chunked, and indexed so employees can search semantically or chat with an AI assistant that cites exact source pages.',
  },
  {
    q: 'Which document formats are supported?',
    a: 'Nexus AI supports PDF, DOCX, DOC, TXT, CSV, XLSX, and PPTX files with dedicated preview, metadata extraction, and AI summarization.',
  },
  {
    q: 'What AI technology powers the assistant?',
    a: 'The frontend is architected for hybrid retrieval-augmented generation (combining dense vector embeddings and keyword search) with configurable model selection and response length controls.',
  },
  {
    q: 'How is our organization’s data privacy handled?',
    a: 'Workspace data is designed around strict organization-level isolation and role-based permissions. Real security enforcement and encryption keys are handled by the connected enterprise backend.',
  },
  {
    q: 'Can Nexus AI be deployed for enterprise environments?',
    a: 'Yes. The frontend communicates with a centralized API configuration (VITE_API_BASE_URL), allowing seamless integration with self-hosted, VPC, or managed enterprise backends.',
  },
  {
    q: 'How do subscription plans work?',
    a: 'Starter, Professional, and Enterprise plans scale by seat count, document volume, storage limits, and governance capabilities. Placeholder pricing is shown for evaluation.',
  },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div id="top" className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-0 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-primary/15 blur-[130px]" />
          <div className="absolute right-10 top-40 h-[280px] w-[360px] rounded-full bg-accent/10 blur-[120px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-medium text-primary mb-6"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Enterprise Knowledge Intelligence Platform
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="mx-auto max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl leading-[1.1]"
          >
            Your Organization&apos;s Knowledge.{' '}
            <span className="text-gradient">One Intelligent Platform.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed"
          >
            Transform scattered company documents into an intelligent knowledge ecosystem. Search,
            understand, and interact with your enterprise information using AI.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
          >
            <Button variant="gradient" size="lg" asChild>
              <Link to="/register">
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/app">Explore Platform</Link>
            </Button>
          </motion.div>

          {/* Animated Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.2 }}
            className="mt-14 mx-auto max-w-5xl rounded-2xl border border-border bg-card/80 p-2 sm:p-3 shadow-2xl shadow-primary/10 backdrop-blur-xl"
          >
            <div className="rounded-xl border border-border bg-background overflow-hidden">
              {/* Mock browser chrome */}
              <div className="flex items-center justify-between border-b border-border bg-sidebar px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
                </div>
                <div className="rounded-md border border-border bg-background/60 px-3 py-0.5 text-[11px] font-mono text-muted-foreground">
                  app.nexus-ai.enterprise / assistant
                </div>
                <Badge variant="accent" className="text-[10px]">
                  Live Interactive Demo
                </Badge>
              </div>

              {/* Preview split UI */}
              <div className="grid md:grid-cols-12 text-left">
                <div className="hidden md:block md:col-span-3 border-r border-border bg-sidebar/70 p-4 space-y-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Knowledge Collections
                  </div>
                  {['Human Resources', 'Finance & FP&A', 'Engineering RFCs', 'Legal & MSA'].map(
                    (c, idx) => (
                      <div
                        key={c}
                        className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs ${
                          idx === 0
                            ? 'bg-primary/15 text-primary font-medium'
                            : 'text-muted-foreground'
                        }`}
                      >
                        <span className="truncate">{c}</span>
                        <span className="text-[10px] opacity-75">{12 - idx * 2}</span>
                      </div>
                    )
                  )}
                </div>

                <div className="md:col-span-9 p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Bot className="h-4 w-4 text-primary" />
                      <span>Nexus Pro-4 · Verified Enterprise Citations</span>
                    </div>
                    <Badge variant="success" className="text-[10px]">
                      98% Citation Match
                    </Badge>
                  </div>

                  <div className="rounded-lg border border-border bg-card p-3.5 text-xs sm:text-sm font-medium">
                    &ldquo;Summarize our 2026 parental leave entitlement and PTO carryover limit.&rdquo;
                  </div>

                  <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 space-y-2.5 text-xs sm:text-sm">
                    <p className="text-foreground leading-relaxed">
                      Full-time employees receive <strong>22 days of annual PTO</strong> (up to{' '}
                      <strong>5 days</strong> roll over to Q1) and{' '}
                      <strong>16 weeks of 100% paid Parental Leave</strong> after 90 days of
                      service.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[11px] text-muted-foreground">
                        <FileText className="h-3 w-3 text-primary" />
                        Global_Employee_Leave_Policy_2026.pdf · p.1
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[11px] text-muted-foreground">
                        <FileText className="h-3 w-3 text-accent" />
                        Global_Employee_Leave_Policy_2026.pdf · p.2
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 border-t border-border/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="default" className="mb-3">
              Platform Capabilities
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything your enterprise needs to master internal knowledge
            </h2>
            <p className="mt-3 text-muted-foreground">
              Built to unify conversational AI, document organization, semantic search, and governance.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: i * 0.04 }}
                >
                  <Card className="h-full hover:border-primary/40 transition-all hover:-translate-y-0.5">
                    <CardHeader className="pb-2">
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <CardTitle className="text-base">{f.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="solutions" className="py-20 border-t border-border/60 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="secondary" className="mb-3">
              How It Works
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              From raw files to cited intelligence in four steps
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-xl border border-border bg-card p-6 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-primary">STEP {item.step}</span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-foreground">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="text-base font-semibold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="py-20 border-t border-border/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-4 space-y-4">
              <Badge variant="accent">Security Architecture</Badge>
              <h2 className="text-3xl font-bold tracking-tight">
                Engineered for private enterprise knowledge
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Nexus AI separates organizational workspaces, applies role-based permissions, and
                maintains structured audit logs. Connect your production backend to enforce policy
                controls server-side.
              </p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
                <Lock className="h-4 w-4 text-accent" />
                <span>Backend-enforced ACLs &amp; tenant isolation ready</span>
              </div>
            </div>

            <div className="lg:col-span-8 grid gap-4 sm:grid-cols-2">
              {SECURITY_PILLARS.map((p) => (
                <div key={p.title} className="rounded-xl border border-border bg-card p-5 space-y-1.5">
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <Shield className="h-4 w-4 text-primary" />
                    {p.title}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 border-t border-border/60 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="default" className="mb-3">
              Pricing Plans
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Flexible plans for every enterprise stage
            </h2>
            <p className="mt-2 text-xs text-muted-foreground">
              Placeholder SaaS pricing shown for demonstration purposes.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {PRICING_TIERS.map((tier) => (
              <Card
                key={tier.name}
                className={`flex flex-col justify-between p-6 ${
                  tier.popular ? 'border-primary shadow-lg shadow-primary/10 relative' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{tier.name}</h3>
                    {tier.popular && <Badge variant="default">Most Popular</Badge>}
                  </div>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-3xl font-bold">{tier.price}</span>
                    <span className="text-xs text-muted-foreground">{tier.unit}</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{tier.desc}</p>

                  <ul className="mt-6 space-y-2.5 text-sm">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-primary shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  variant={tier.popular ? 'gradient' : 'outline'}
                  className="mt-8 w-full"
                  asChild
                >
                  <Link to="/register">{tier.cta}</Link>
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Testimonials */}
      <section className="py-20 border-t border-border/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="outline" className="mb-3">
              Sample Testimonials
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight">
              Built for high-velocity enterprise teams
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {SAMPLE_TESTIMONIALS.map((t) => (
              <Card key={t.author} className="p-6 flex flex-col justify-between space-y-4">
                <p className="text-sm text-muted-foreground leading-relaxed">{t.quote}</p>
                <div className="border-t border-border pt-4">
                  <div className="text-sm font-semibold">{t.author}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 border-t border-border/60 bg-card/30">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center mb-10">
            <Badge variant="secondary" className="mb-3">
              FAQ &amp; Documentation
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="rounded-xl border border-border bg-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold hover:bg-muted/40 transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-muted-foreground transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed border-t border-border/60 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

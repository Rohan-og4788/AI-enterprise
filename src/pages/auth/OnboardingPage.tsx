import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileUp,
  Plus,
  Rocket,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuthStore } from '@/store/useAuthStore';
import { useAppStore } from '@/store/useAppStore';
import { toast } from 'sonner';

const STEPS = [
  'Create Organization',
  'Organization Name',
  'Select Industry',
  'Invite Team Members',
  'Upload First Documents',
  'Complete Setup',
];

const INDUSTRIES = [
  'Enterprise Software & Cloud',
  'Financial Services & FinTech',
  'Healthcare & Life Sciences',
  'Legal & Professional Services',
  'Manufacturing & Supply Chain',
  'Media, Retail & E-Commerce',
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const currentOrg = useAuthStore((s) => s.currentOrganization);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const inviteUser = useAppStore((s) => s.inviteUser);
  const addDocument = useAppStore((s) => s.addDocument);

  const [step, setStep] = useState(1);
  const [orgName, setOrgName] = useState(currentOrg.name);
  const [industry, setIndustry] = useState(currentOrg.industry || INDUSTRIES[0]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [invites, setInvites] = useState<string[]>(['alex.morgan@company.com']);
  const [starterFiles, setStarterFiles] = useState<string[]>([
    'Company_Handbook_Starter.pdf',
  ]);

  const progress = Math.round((step / STEPS.length) * 100);

  const handleAddInvite = () => {
    if (!inviteEmail.includes('@')) {
      toast.error('Enter a valid email address');
      return;
    }
    setInvites([...invites, inviteEmail.trim()]);
    setInviteEmail('');
  };

  const handleFinish = () => {
    completeOnboarding({ orgName, industry });
    invites.forEach((email) => {
      inviteUser({
        name: email.split('@')[0].replace(/[._]/g, ' '),
        email,
        role: 'Employee',
        department: 'Operations',
      });
    });
    if (starterFiles.length > 0 && !useAppStore.getState().documents.some((d) => d.name === starterFiles[0])) {
      addDocument({
        id: `doc-onboard-${Date.now()}`,
        name: starterFiles[0],
        format: 'PDF',
        sizeBytes: 1024000,
        uploadedBy: useAuthStore.getState().user.name,
        uploadedById: useAuthStore.getState().user.id,
        uploadDate: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        status: 'Indexed',
        collectionId: 'col-hr',
        collectionName: 'Human Resources',
        department: 'Operations',
        category: 'Starter Document',
        description: 'Uploaded during initial organization onboarding.',
        tags: ['Onboarding'],
        accessLevel: 'Organization',
        pageCount: 1,
        chunkCount: 8,
        embeddingModel: 'text-embedding-3-large',
        summary: 'Starter workspace document added during onboarding.',
        keyPoints: ['Initial workspace knowledge seed document.'],
        pages: [
          {
            pageNumber: 1,
            title: 'Welcome to Nexus AI',
            content: `Workspace initialized for ${orgName} (${industry}).`,
          },
        ],
        views: 1,
        relatedDocumentIds: [],
      });
    }
    toast.success('Workspace setup complete!');
    navigate('/app');
  };

  return (
    <div className="min-h-screen bg-background px-4 py-10 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <span className="text-xs font-medium text-muted-foreground">
            Step {step} of {STEPS.length} · {STEPS[step - 1]}
          </span>
        </div>

        <div className="space-y-2">
          <Progress value={progress} />
          <div className="grid grid-cols-6 gap-1 text-[10px] text-muted-foreground">
            {STEPS.map((label, idx) => (
              <div
                key={label}
                className={`truncate ${
                  idx + 1 <= step ? 'text-primary font-semibold' : ''
                }`}
              >
                {idx + 1}. {label}
              </div>
            ))}
          </div>
        </div>

        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              {step === 1 && <Building2 className="h-5 w-5 text-primary" />}
              {step === 2 && <Building2 className="h-5 w-5 text-primary" />}
              {step === 3 && <Sparkles className="h-5 w-5 text-secondary" />}
              {step === 4 && <Users className="h-5 w-5 text-accent" />}
              {step === 5 && <FileUp className="h-5 w-5 text-primary" />}
              {step === 6 && <Rocket className="h-5 w-5 text-emerald-400" />}
              {STEPS[step - 1]}
            </CardTitle>
            <CardDescription>
              Configure your private enterprise AI knowledge environment.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {step === 1 && (
              <div className="rounded-xl border border-primary/25 bg-primary/5 p-5 space-y-2">
                <h3 className="text-base font-semibold">Initialize Your Private Tenant</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We&apos;ll configure an isolated knowledge workspace with department collections,
                  role-based access controls, and AI assistant indexing pipelines.
                </p>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-2">
                <Label htmlFor="orgName">Organization Name</Label>
                <Input
                  id="orgName"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="e.g. Vanguard Global Systems"
                />
                <p className="text-xs text-muted-foreground">
                  This name appears in the workspace switcher and shared links.
                </p>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-2">
                <Label>Primary Industry</Label>
                <Select value={industry} onValueChange={setIndustry}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INDUSTRIES.map((ind) => (
                      <SelectItem key={ind} value={ind}>
                        {ind}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-3">
                <Label>Invite Team Members (Optional)</Label>
                <div className="flex gap-2">
                  <Input
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="colleague@company.com"
                  />
                  <Button type="button" variant="outline" onClick={handleAddInvite}>
                    <Plus className="h-4 w-4" />
                    Add
                  </Button>
                </div>
                <div className="space-y-1.5">
                  {invites.map((em) => (
                    <div
                      key={em}
                      className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs"
                    >
                      <span>{em}</span>
                      <button
                        type="button"
                        onClick={() => setInvites(invites.filter((i) => i !== em))}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-3">
                <Label>Upload First Documents</Label>
                <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 p-6 cursor-pointer hover:border-primary/50 transition-colors">
                  <FileUp className="h-7 w-7 text-primary mb-2" />
                  <span className="text-sm font-medium">Click to select starter documents</span>
                  <span className="text-xs text-muted-foreground">PDF, DOCX, XLSX, PPTX, TXT</span>
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []).map((f) => f.name);
                      if (files.length) setStarterFiles((prev) => [...prev, ...files]);
                    }}
                  />
                </label>
                <div className="space-y-1.5">
                  {starterFiles.map((f) => (
                    <div
                      key={f}
                      className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs"
                    >
                      <span>{f}</span>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                  <CheckCircle2 className="h-5 w-5" />
                  Ready to launch {orgName}
                </div>
                <p className="text-sm text-muted-foreground">
                  Industry: <strong>{industry}</strong> · {invites.length} team invite(s) ·{' '}
                  {starterFiles.length} starter file(s).
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-border">
              <Button
                type="button"
                variant="outline"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>

              {step < STEPS.length ? (
                <Button
                  type="button"
                  variant="gradient"
                  onClick={() => setStep((s) => Math.min(STEPS.length, s + 1))}
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="button" variant="gradient" onClick={handleFinish}>
                  Launch Workspace
                  <Rocket className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { useState } from 'react';
import {
  Bot,
  Building2,
  HardDrive,
  Link2,
  Shield,
  Users,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuthStore } from '@/store/useAuthStore';
import { useAppStore } from '@/store/useAppStore';
import { ChatResponseLength } from '@/types';
import { formatBytes } from '@/utils/format';
import { toast } from 'sonner';

const MODELS_SUPPORTING_TEMPERATURE = ['Nexus Pro-4 (Enterprise RAG)', 'Nexus Fast-3.5'];

export default function OrganizationSettingsPage() {
  const org = useAuthStore((s) => s.currentOrganization);
  const updateOrganization = useAuthStore((s) => s.updateOrganization);

  const users = useAppStore((s) => s.users);
  const collections = useAppStore((s) => s.collections);
  const aiConfig = useAppStore((s) => s.aiConfig);
  const updateAIConfig = useAppStore((s) => s.updateAIConfig);
  const integrations = useAppStore((s) => s.integrations);
  const toggleIntegration = useAppStore((s) => s.toggleIntegration);

  const [orgName, setOrgName] = useState(org.name);
  const [industry, setIndustry] = useState(org.industry);
  const [description, setDescription] = useState(org.description);
  const [contactEmail, setContactEmail] = useState(org.contactEmail);
  const [sessionTimeout, setSessionTimeout] = useState('8 hours');
  const [requireMfa, setRequireMfa] = useState(true);
  const [ssoOnly, setSsoOnly] = useState(false);

  const supportsTemp = MODELS_SUPPORTING_TEMPERATURE.includes(aiConfig.defaultModel);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Organization Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Configure workspace identity, AI defaults, storage quotas, security policies, and connectors.
        </p>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="general" className="gap-1.5">
            <Building2 className="h-3.5 w-3.5" />
            General
          </TabsTrigger>
          <TabsTrigger value="members" className="gap-1.5">
            <Users className="h-3.5 w-3.5" />
            Members
          </TabsTrigger>
          <TabsTrigger value="ai" className="gap-1.5">
            <Bot className="h-3.5 w-3.5" />
            AI Configuration
          </TabsTrigger>
          <TabsTrigger value="storage" className="gap-1.5">
            <HardDrive className="h-3.5 w-3.5" />
            Storage
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-1.5">
            <Shield className="h-3.5 w-3.5" />
            Security
          </TabsTrigger>
          <TabsTrigger value="integrations" className="gap-1.5">
            <Link2 className="h-3.5 w-3.5" />
            Integrations
          </TabsTrigger>
        </TabsList>

        {/* General */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">General Organization Details</CardTitle>
              <CardDescription>Public workspace metadata visible across your tenant.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-w-xl">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/15 text-lg font-bold text-primary border border-primary/25">
                  {orgName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-medium">Organization Logo</div>
                  <p className="text-xs text-muted-foreground">Auto-generated monogram avatar</p>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Organization Name</Label>
                <Input value={orgName} onChange={(e) => setOrgName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Industry</Label>
                <Input value={industry} onChange={(e) => setIndustry(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Contact Email</Label>
                <Input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Organization Description</Label>
                <Textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <Button
                variant="gradient"
                onClick={() => {
                  updateOrganization({
                    name: orgName,
                    industry,
                    description,
                    contactEmail,
                  });
                  toast.success('Organization settings saved');
                }}
              >
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Members */}
        <TabsContent value="members">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Members &amp; Seat Summary</CardTitle>
              <CardDescription>
                {users.length} active directory entries · {org.memberCount} licensed seats
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-border/60">
              {users.map((u) => (
                <div key={u.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <div className="font-medium">{u.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {u.email} · {u.department}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{u.role}</Badge>
                    <Badge variant={u.status === 'Active' ? 'success' : 'warning'}>
                      {u.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Configuration */}
        <TabsContent value="ai">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">AI &amp; Retrieval Configuration</CardTitle>
              <CardDescription>
                Set workspace defaults for conversational RAG responses.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-w-xl">
              <div className="space-y-1.5">
                <Label>Default AI Model</Label>
                <Select
                  value={aiConfig.defaultModel}
                  onValueChange={(v) => updateAIConfig({ defaultModel: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Nexus Pro-4 (Enterprise RAG)">
                      Nexus Pro-4 (Enterprise RAG)
                    </SelectItem>
                    <SelectItem value="Nexus Fast-3.5">Nexus Fast-3.5</SelectItem>
                    <SelectItem value="Nexus Deep-Analyst">
                      Nexus Deep-Analyst (Fixed Reasoning)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Response Length</Label>
                  <Select
                    value={aiConfig.responseLength}
                    onValueChange={(v) =>
                      updateAIConfig({ responseLength: v as ChatResponseLength })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Concise">Concise</SelectItem>
                      <SelectItem value="Balanced">Balanced</SelectItem>
                      <SelectItem value="Detailed">Detailed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Default Knowledge Collection</Label>
                  <Select
                    value={aiConfig.defaultCollectionId}
                    onValueChange={(v) => updateAIConfig({ defaultCollectionId: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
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
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Retrieval Top-K Chunks ({aiConfig.retrievalTopK})</Label>
                <input
                  type="range"
                  min={3}
                  max={16}
                  value={aiConfig.retrievalTopK}
                  onChange={(e) => updateAIConfig({ retrievalTopK: Number(e.target.value) })}
                  className="w-full accent-primary"
                />
              </div>

              {supportsTemp ? (
                <div className="space-y-1.5">
                  <Label>Model Temperature ({aiConfig.temperature.toFixed(1)})</Label>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.1}
                    value={aiConfig.temperature}
                    onChange={(e) => updateAIConfig({ temperature: Number(e.target.value) })}
                    className="w-full accent-primary"
                  />
                  <p className="text-xs text-muted-foreground">
                    Lower values keep answers strictly grounded in retrieved document chunks.
                  </p>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground rounded-lg border border-border p-3">
                  Temperature adjustment is not applicable to Nexus Deep-Analyst (Fixed Reasoning).
                </p>
              )}

              <Button
                variant="gradient"
                onClick={() => toast.success('AI configuration preferences saved')}
              >
                Save AI Defaults
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Storage */}
        <TabsContent value="storage">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Storage &amp; Ingestion Limits</CardTitle>
              <CardDescription>Current workspace capacity and file upload thresholds.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-w-xl">
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>18.5 GB used</span>
                  <span className="text-muted-foreground">
                    {formatBytes(org.storageLimitBytes)} limit
                  </span>
                </div>
                <Progress value={18.5} />
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-border p-3.5">
                  <div className="text-muted-foreground">Document Limit</div>
                  <div className="text-base font-bold mt-1">Unlimited ({org.plan})</div>
                </div>
                <div className="rounded-xl border border-border p-3.5">
                  <div className="text-muted-foreground">Max Single File Size</div>
                  <div className="text-base font-bold mt-1">{org.maxFileSizeMb} MB</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Organization Security Policies</CardTitle>
              <CardDescription>
                Authentication, session timeout, and access enforcement preferences.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-w-xl">
              <div className="flex items-center justify-between rounded-xl border border-border p-3.5">
                <div>
                  <div className="text-sm font-medium">Require Two-Factor Authentication</div>
                  <div className="text-xs text-muted-foreground">
                    Enforce 2FA across all organization seats
                  </div>
                </div>
                <Switch checked={requireMfa} onCheckedChange={setRequireMfa} />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-border p-3.5">
                <div>
                  <div className="text-sm font-medium">SSO-Only Authentication</div>
                  <div className="text-xs text-muted-foreground">
                    Disable password sign-in when enterprise IdP is connected
                  </div>
                </div>
                <Switch checked={ssoOnly} onCheckedChange={setSsoOnly} />
              </div>

              <div className="space-y-1.5">
                <Label>Idle Session Timeout</Label>
                <Select value={sessionTimeout} onValueChange={setSessionTimeout}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1 hour">1 hour</SelectItem>
                    <SelectItem value="8 hours">8 hours</SelectItem>
                    <SelectItem value="24 hours">24 hours</SelectItem>
                    <SelectItem value="7 days">7 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                variant="gradient"
                onClick={() => toast.success('Security policy preferences saved')}
              >
                Save Security Policies
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations */}
        <TabsContent value="integrations">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {integrations.map((item) => (
              <Card key={item.id} className="flex flex-col justify-between p-5 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold">{item.name}</h3>
                    <Badge variant={item.status === 'Connected' ? 'success' : 'outline'}>
                      {item.status}
                    </Badge>
                  </div>
                  <div className="text-[11px] font-medium text-primary">{item.category}</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-border/60 flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">
                    {item.status === 'Connected'
                      ? `${item.syncedItems} synced · ${item.lastSync}`
                      : 'Frontend integration placeholder'}
                  </span>
                  <Button
                    size="sm"
                    variant={item.status === 'Connected' ? 'outline' : 'default'}
                    onClick={() => {
                      toggleIntegration(item.id);
                      toast.info(
                        item.status === 'Connected'
                          ? `Disconnected ${item.name} (placeholder)`
                          : `Connected ${item.name} (placeholder)`
                      );
                    }}
                  >
                    {item.status === 'Connected' ? 'Disconnect' : 'Connect'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

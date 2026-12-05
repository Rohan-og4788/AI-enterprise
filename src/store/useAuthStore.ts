import { create } from 'zustand';
import { Organization, User } from '@/types';
import { SAMPLE_ORGANIZATIONS, SAMPLE_USERS } from '@/mocks/data';

interface AuthState {
  isAuthenticated: boolean;
  onboardingCompleted: boolean;
  user: User;
  organizations: Organization[];
  currentOrganization: Organization;
  login: (email: string) => void;
  register: (payload: { name: string; email: string; companyName: string }) => void;
  logout: () => void;
  switchOrganization: (orgId: string) => void;
  updateOrganization: (updates: Partial<Organization>) => void;
  completeOnboarding: (payload: {
    orgName: string;
    industry: string;
  }) => void;
  updateProfile: (updates: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isAuthenticated: true,
  onboardingCompleted: true,
  user: SAMPLE_USERS[0],
  organizations: SAMPLE_ORGANIZATIONS,
  currentOrganization: SAMPLE_ORGANIZATIONS[0],

  login: (email) => {
    const matched =
      SAMPLE_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase()) ||
      {
        ...SAMPLE_USERS[0],
        email,
        name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      };
    set({ isAuthenticated: true, user: matched });
  },

  register: ({ name, email, companyName }) => {
    const newOrg: Organization = {
      ...SAMPLE_ORGANIZATIONS[0],
      id: `org-${Date.now()}`,
      name: companyName || 'New Enterprise Workspace',
      slug: (companyName || 'enterprise').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      memberCount: 1,
    };
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name,
      email,
      role: 'Super Admin',
      department: 'Executive & Operations',
      jobTitle: 'Workspace Administrator',
      status: 'Active',
      lastActive: new Date().toISOString(),
      mfaEnabled: false,
    };
    set({
      isAuthenticated: true,
      onboardingCompleted: false,
      user: newUser,
      organizations: [newOrg, ...get().organizations],
      currentOrganization: newOrg,
    });
  },

  logout: () => set({ isAuthenticated: false }),

  switchOrganization: (orgId) => {
    const found = get().organizations.find((o) => o.id === orgId);
    if (found) set({ currentOrganization: found });
  },

  updateOrganization: (updates) => {
    const updated = { ...get().currentOrganization, ...updates };
    set({
      currentOrganization: updated,
      organizations: get().organizations.map((o) => (o.id === updated.id ? updated : o)),
    });
  },

  completeOnboarding: ({ orgName, industry }) => {
    const updatedOrg = {
      ...get().currentOrganization,
      name: orgName || get().currentOrganization.name,
      industry: industry || get().currentOrganization.industry,
    };
    set({
      onboardingCompleted: true,
      currentOrganization: updatedOrg,
      organizations: get().organizations.map((o) => (o.id === updatedOrg.id ? updatedOrg : o)),
    });
  },

  updateProfile: (updates) =>
    set({
      user: { ...get().user, ...updates },
    }),
}));

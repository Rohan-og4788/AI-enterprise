import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { SkeletonCard } from '@/components/common/FeedbackStates';

const LandingPage = lazy(() => import('@/pages/public/LandingPage'));
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const VerifyEmailPage = lazy(() => import('@/pages/auth/VerifyEmailPage'));
const OnboardingPage = lazy(() => import('@/pages/auth/OnboardingPage'));

const DashboardOverviewPage = lazy(() => import('@/pages/dashboard/DashboardOverviewPage'));
const AIAssistantPage = lazy(() => import('@/pages/assistant/AIAssistantPage'));
const KnowledgeSearchPage = lazy(() => import('@/pages/search/KnowledgeSearchPage'));
const DocumentsLibraryPage = lazy(() => import('@/pages/documents/DocumentsLibraryPage'));
const UploadDocumentsPage = lazy(() => import('@/pages/documents/UploadDocumentsPage'));
const DocumentViewerPage = lazy(() => import('@/pages/documents/DocumentViewerPage'));
const CollectionsPage = lazy(() => import('@/pages/collections/CollectionsPage'));
const KnowledgeBasePage = lazy(() => import('@/pages/collections/KnowledgeBasePage'));
const TeamMembersPage = lazy(() => import('@/pages/team/TeamMembersPage'));
const SharedDocumentsPage = lazy(() => import('@/pages/team/SharedDocumentsPage'));
const ActivityFeedPage = lazy(() => import('@/pages/team/ActivityFeedPage'));
const UserManagementPage = lazy(() => import('@/pages/team/UserManagementPage'));
const UsageAnalyticsPage = lazy(() => import('@/pages/analytics/UsageAnalyticsPage'));
const AIPerformancePage = lazy(() => import('@/pages/analytics/AIPerformancePage'));
const SecurityDashboardPage = lazy(() => import('@/pages/security/SecurityDashboardPage'));
const OrganizationSettingsPage = lazy(() => import('@/pages/settings/OrganizationSettingsPage'));
const ProfilePage = lazy(() => import('@/pages/settings/ProfilePage'));
const PreferencesPage = lazy(() => import('@/pages/settings/PreferencesPage'));
const NotificationsPage = lazy(() => import('@/pages/settings/NotificationsPage'));
const HelpSupportPage = lazy(() => import('@/pages/settings/HelpSupportPage'));

function PageLoader() {
  return (
    <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Website */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
        </Route>

        {/* Auth & Onboarding */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />

        {/* Authenticated Application Dashboard */}
        <Route path="/app" element={<DashboardLayout />}>
          <Route index element={<DashboardOverviewPage />} />
          <Route path="assistant" element={<AIAssistantPage />} />
          <Route path="search" element={<KnowledgeSearchPage />} />
          <Route path="documents" element={<DocumentsLibraryPage />} />
          <Route path="documents/upload" element={<UploadDocumentsPage />} />
          <Route path="documents/:id" element={<DocumentViewerPage />} />
          <Route path="collections" element={<CollectionsPage />} />
          <Route path="knowledge-base" element={<KnowledgeBasePage />} />
          <Route path="team" element={<TeamMembersPage />} />
          <Route path="shared" element={<SharedDocumentsPage />} />
          <Route path="activity" element={<ActivityFeedPage />} />
          <Route path="analytics" element={<UsageAnalyticsPage />} />
          <Route path="search-analytics" element={<UsageAnalyticsPage />} />
          <Route path="ai-performance" element={<AIPerformancePage />} />
          <Route path="users" element={<UserManagementPage />} />
          <Route path="roles" element={<UserManagementPage />} />
          <Route path="org-settings" element={<OrganizationSettingsPage />} />
          <Route path="security" element={<SecurityDashboardPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="preferences" element={<PreferencesPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="help" element={<HelpSupportPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { GlobalSearchModal } from '@/components/common/GlobalSearchModal';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

export function DashboardLayout() {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <Header />
        <main className="flex-1 px-4 py-5 lg:px-7 lg:py-6">
          <div className="mb-4">
            <Breadcrumbs />
          </div>
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
      <GlobalSearchModal />
    </div>
  );
}

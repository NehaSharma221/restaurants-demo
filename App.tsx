import React, { useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CashierDashboard } from './components/CashierDashboard';
import { CustomerMenuWorkspace } from './components/CustomerMenuWorkspace';
import { KitchenDisplaySystem } from './components/KitchenDisplaySystem';
import { PublicWebsite } from './components/PublicWebsite';
import { WaiterDashboard } from './components/WaiterDashboard';
import { WorkspaceDock } from './components/WorkspaceDock';
import { RestaurantProvider, useRestaurant } from './context/RestaurantContext';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F5EF] text-[#171717] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white rounded-2xl border border-[#E9E0D3] p-6 space-y-3 shadow-sm">
            <h1 className="font-display text-2xl font-semibold">Application Notice</h1>
            <p className="text-sm text-neutral-600 break-words">
              {this.state.message || 'An unexpected error occurred while syncing data.'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-[#171717] text-white text-xs font-semibold cursor-pointer"
            >
              Reload Workspace
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const WorkspaceRouter: React.FC = () => {
  const { view, loading } = useRestaurant();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F5EF] flex items-center justify-center">
        <div className="text-center space-y-2">
          <p className="font-display text-3xl font-semibold text-[#171717]">The Grand Bistro</p>
          <p className="text-xs tracking-widest uppercase text-[#8E6F3E]">
            Connecting RestaurantOS...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {view === 'website' && <PublicWebsite />}
      {view === 'menu' && <CustomerMenuWorkspace />}
      {view === 'kitchen' && <KitchenDisplaySystem />}
      {view === 'waiter' && <WaiterDashboard />}
      {view === 'cashier' && <CashierDashboard />}
      {view === 'admin' && <AdminDashboard />}
      <WorkspaceDock />
    </>
  );
};

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  return (
    <AppErrorBoundary>
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <RestaurantProvider>
        <WorkspaceRouter />
      </RestaurantProvider>
    </AppErrorBoundary>
  );
}

import React, { useState } from 'react';
import {
  ArrowLeft,
  ChefHat,
  Globe,
  HandPlatter,
  Layers,
  LayoutDashboard,
  QrCode,
  Receipt,
  RefreshCw,
  UserCheck,
  X,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { WorkspaceView } from '../types/restaurant';

const WORKSPACE_ROLES: Array<{
  view: WorkspaceView;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { view: 'website', label: 'Public Website', shortLabel: 'Website', icon: Globe },
  { view: 'menu', label: 'QR Table Menu', shortLabel: 'QR Menu', icon: QrCode },
  { view: 'kitchen', label: 'Kitchen Display', shortLabel: 'Kitchen', icon: ChefHat },
  { view: 'waiter', label: 'Waiter Portal', shortLabel: 'Waiter', icon: HandPlatter },
  { view: 'cashier', label: 'Cashier Desk', shortLabel: 'Cashier', icon: Receipt },
  { view: 'admin', label: 'Owner Admin', shortLabel: 'Owner', icon: LayoutDashboard },
];

export const WorkspaceDock: React.FC = () => {
  const {
    view,
    setView,
    canGoBack,
    goBack,
    activeTableNumber,
    user,
    signInWithGoogle,
    signOutUser,
    resetDemoData,
    seeding,
    notifications,
  } = useRestaurant();

  const [expanded, setExpanded] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="fixed bottom-4 left-4 z-40 no-print flex items-center gap-2 max-w-[calc(100vw-2rem)]">
      {!expanded ? (
        <>
          {canGoBack && (
            <button
              onClick={goBack}
              aria-label="Go Back"
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-full bg-white/95 text-[#171717] text-xs font-semibold shadow-xl border border-[#C7A56B]/60 backdrop-blur-md hover:bg-[#F8F5EF] transition-all cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">Back</span>
            </button>
          )}
          <button
            onClick={() => setExpanded(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#171717]/95 text-white text-xs font-semibold shadow-xl border border-[#C7A56B]/50 backdrop-blur-md hover:bg-[#171717] transition-all cursor-pointer truncate"
          >
            <Layers className="w-4 h-4 text-[#C7A56B] shrink-0" />
            <span className="truncate">Portals</span>
            <span className="text-[#C7A56B] font-mono-tabular shrink-0">
              · {WORKSPACE_ROLES.find((r) => r.view === view)?.shortLabel}
            </span>
          </button>
        </>
      ) : (
        <div className="bg-[#171717]/95 text-white rounded-2xl p-4 shadow-2xl border border-white/15 backdrop-blur-md w-[min(360px,calc(100vw-2rem))] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-widest text-[#C7A56B] font-semibold">
                RestaurantOS Demo Mode
              </p>
              <p className="text-xs text-neutral-300 truncate">
                Switch live synced workspaces (Table {activeTableNumber})
              </p>
            </div>
            <button
              onClick={() => setExpanded(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
              aria-label="Close Demo Switcher"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {WORKSPACE_ROLES.map((item) => {
              const Icon = item.icon;
              const isActive = view === item.view;
              return (
                <button
                  key={item.view}
                  onClick={() => {
                    setView(item.view, item.view === 'menu' ? { tableNumber: activeTableNumber } : undefined);
                    setExpanded(false);
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#C7A56B] text-[#171717]'
                      : 'bg-white/5 text-neutral-200 hover:bg-white/15'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-[11px]">
            {user ? (
              <button
                onClick={signOutUser}
                className="inline-flex items-center gap-1.5 text-emerald-300 hover:underline truncate cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{user.email} (Sign out)</span>
              </button>
            ) : (
              <button
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-1.5 text-[#C7A56B] hover:underline cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Staff Google Sign-In</span>
              </button>
            )}

            <button
              disabled={seeding}
              onClick={resetDemoData}
              className="inline-flex items-center gap-1 text-neutral-400 hover:text-white shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${seeding ? 'animate-spin' : ''}`} />
              <span>Reset Demo</span>
            </button>
          </div>

          {unreadCount > 0 && (
            <p className="text-[11px] text-neutral-400">
              {unreadCount} unread real-time notifications synced across roles.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

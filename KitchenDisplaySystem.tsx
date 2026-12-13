import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { Order, OrderStatus } from '../types/restaurant';

function playKitchenChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.42);
  } catch {
    // Ignore audio context block before user gesture
  }
}

export const KitchenDisplaySystem: React.FC = () => {
  const { orders, updateOrderStatus, setView, goBack } = useRestaurant();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeBucket, setActiveBucket] = useState<'all' | 'new' | 'accepted' | 'preparing' | 'ready' | 'completed'>('all');
  const [nowTick, setNowTick] = useState(() => Date.now());
  const prevNewCountRef = useRef(0);

  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);

  const buckets = useMemo(() => {
    const sorted = [...orders].sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
    return {
      newOrders: sorted.filter((o) => o.status === 'Order Placed' || o.status === 'Order Received'),
      accepted: sorted.filter((o) => o.status === 'Order Confirmed'),
      preparing: sorted.filter((o) => o.status === 'Being Prepared'),
      ready: sorted.filter((o) => o.status === 'Ready to Serve'),
      completed: sorted.filter((o) => o.status === 'Served' || o.status === 'Completed'),
    };
  }, [orders]);

  useEffect(() => {
    if (buckets.newOrders.length > prevNewCountRef.current && soundEnabled) {
      playKitchenChime();
    }
    prevNewCountRef.current = buckets.newOrders.length;
  }, [buckets.newOrders.length, soundEnabled]);

  const elapsedMinutes = (iso?: string) => {
    if (!iso) return 0;
    return Math.max(0, Math.floor((nowTick - new Date(iso).getTime()) / 60000));
  };

  const renderOrderCard = (order: Order, accentClass: string, statusLabel: string) => {
    const mins = elapsedMinutes(order.createdAt);
    const isRush = order.priority === 'Rush' || mins >= (order.estimatedPrepMinutes || 20);
    return (
      <div
        key={order.id}
        className={`rounded-xl bg-[#131A26] border ${accentClass} p-4 space-y-3.5 shadow-lg`}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono-tabular text-lg font-bold text-white">
                Table {order.tableNumber}
              </span>
              <span className="text-xs font-mono-tabular text-slate-400">
                #{order.orderCode}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {order.customerName ? `${order.customerName} · ` : ''}
              {statusLabel} · Round {order.roundNumber || 1}
              {order.priority && order.priority !== 'Normal' ? ` · ${order.priority} Priority` : ''}
            </p>
          </div>

          <div
            className={`px-2.5 py-1 rounded-md font-mono-tabular text-xs font-semibold flex items-center gap-1 ${
              isRush ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-slate-800 text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{mins}m</span>
          </div>
        </div>

        <div className="divide-y divide-slate-800 border-y border-slate-800 py-2 space-y-2">
          {order.items.map((item, idx) => (
            <div key={idx} className="pt-2 first:pt-0">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-base font-semibold text-white">
                  <span className="font-mono-tabular text-amber-300 mr-2">{item.quantity}×</span>
                  {item.name}
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  {item.isVeg ? 'VEG' : 'NON-VEG'}
                </span>
              </div>
              {item.customizations.length > 0 && (
                <p className="text-xs text-amber-200/90 mt-0.5 pl-6">
                  Mod: {item.customizations.join(' · ')}
                </p>
              )}
              {item.addons.length > 0 && (
                <p className="text-xs text-sky-300/90 mt-0.5 pl-6">
                  Add: {item.addons.join(', ')}
                </p>
              )}
              {item.specialInstructions && (
                <p className="text-xs text-rose-300 mt-0.5 pl-6">
                  Note: {item.specialInstructions}
                </p>
              )}
            </div>
          ))}
        </div>

        {order.notes && (
          <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{order.notes}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          {(order.status === 'Order Placed' || order.status === 'Order Received') && (
            <button
              onClick={() => updateOrderStatus(order.id, 'Order Confirmed')}
              className="w-full py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
            >
              Accept Order
            </button>
          )}
          {order.status === 'Order Confirmed' && (
            <button
              onClick={() => updateOrderStatus(order.id, 'Being Prepared')}
              className="w-full py-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
            >
              Start Preparing
            </button>
          )}
          {order.status === 'Being Prepared' && (
            <button
              onClick={() => updateOrderStatus(order.id, 'Ready to Serve')}
              className="w-full py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
            >
              Mark Ready to Serve
            </button>
          )}
          {order.status === 'Ready to Serve' && (
            <div className="w-full py-2.5 px-3 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold text-center">
              Ready at Pass · Waiter Notified
            </div>
          )}
        </div>
      </div>
    );
  };

  const columns: Array<{
    key: 'new' | 'accepted' | 'preparing' | 'ready' | 'completed';
    title: string;
    list: Order[];
    border: string;
    headerColor: string;
  }> = [
    {
      key: 'new',
      title: 'New Orders',
      list: buckets.newOrders,
      border: 'border-amber-500/70',
      headerColor: 'text-amber-400',
    },
    {
      key: 'accepted',
      title: 'Accepted',
      list: buckets.accepted,
      border: 'border-sky-500/50',
      headerColor: 'text-sky-400',
    },
    {
      key: 'preparing',
      title: 'Preparing',
      list: buckets.preparing,
      border: 'border-indigo-400/50',
      headerColor: 'text-indigo-300',
    },
    {
      key: 'ready',
      title: 'Ready to Serve',
      list: buckets.ready,
      border: 'border-emerald-500/70',
      headerColor: 'text-emerald-400',
    },
    {
      key: 'completed',
      title: 'Served / Completed',
      list: buckets.completed.slice(0, 6),
      border: 'border-slate-700',
      headerColor: 'text-slate-400',
    },
  ];

  const visibleColumns =
    activeBucket === 'all' ? columns : columns.filter((c) => c.key === activeBucket);

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col">
      {/* High-Visibility LED Top Bar */}
      <header className="border-b border-slate-800 bg-[#101622] px-4 sm:px-6 py-3 sm:py-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              onClick={goBack}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
              <ChefHat className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-bold tracking-tight text-white truncate">
                Kitchen Display (KDS)
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                {buckets.newOrders.length} New · {buckets.preparing.length} Preparing · {buckets.ready.length} Ready
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setSoundEnabled((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                soundEnabled
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Chime On' : 'Muted'}</span>
            </button>

            <button
              onClick={() => setView('admin')}
              className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white cursor-pointer"
            >
              Admin
            </button>

            <button
              onClick={() => setView('waiter')}
              className="px-3 sm:px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer"
            >
              Waiter →
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 overflow-x-auto">
          {(['all', 'new', 'accepted', 'preparing', 'ready', 'completed'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveBucket(tab)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize whitespace-nowrap shrink-0 cursor-pointer ${
                activeBucket === tab
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      {/* Multi-Lane LED Ticket Grid */}
      <main className="flex-1 p-4 sm:p-5 pb-24 overflow-x-auto">
        <div
          className={`grid gap-5 ${
            activeBucket === 'all'
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {visibleColumns.map((col) => (
            <section key={col.key} className="space-y-3 min-w-0 sm:min-w-[260px]">
              <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-800">
                <h2 className={`text-sm font-bold uppercase tracking-wider flex items-center gap-2 ${col.headerColor}`}>
                  {col.key === 'new' && <Bell className="w-4 h-4" />}
                  {col.key === 'preparing' && <Flame className="w-4 h-4" />}
                  {col.key === 'ready' && <CheckCircle2 className="w-4 h-4" />}
                  <span>{col.title}</span>
                </h2>
                <span className="font-mono-tabular text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-200">
                  {col.list.length}
                </span>
              </div>

              {col.list.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-slate-800 text-center text-xs text-slate-500">
                  No tickets in {col.title}
                </div>
              ) : (
                <div className="space-y-3">
                  {col.list.map((order) => renderOrderCard(order, col.border, order.status))}
                </div>
              )}
            </section>
          ))}
        </div>
      </main>
    </div>
  );
};

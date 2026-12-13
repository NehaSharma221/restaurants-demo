import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Download,
  Lock,
  MessageSquareHeart,
  Search,
  Shield,
  Star,
  UserCheck,
  Utensils,
  X,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useRestaurant } from '../../context/RestaurantContext';
import { DEMO_RESTAURANT_ID } from '../../data/demoSeedData';
import { CustomerCRM, OrderStatus } from '../../types/restaurant';
import { exportFinancialReport } from '../../utils/exportReports';

export const AdminReservationsPanel: React.FC = () => {
  const { reservations, tables, updateReservationStatus } = useRestaurant();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleStatus = async (id: string, status: typeof reservations[number]['status'], tableId?: string) => {
    setErrorMsg(null);
    const res = await updateReservationStatus(id, status, tableId);
    if (!res.ok && res.error) setErrorMsg(res.error);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">Reservations & Pre-Booking ({reservations.length})</h2>
        <p className="text-xs text-slate-500">Automatic overlap protection validates table availability before confirmation.</p>
      </div>
      {errorMsg && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* Mobile Cards */}
      <div className="grid gap-3 md:hidden">
        {reservations.map((r) => (
          <div
            key={r.id}
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono-tabular text-xs font-semibold text-amber-600">{r.reservationCode}</p>
                <p className="font-bold">{r.customerName}</p>
                <p className="text-xs text-slate-500">{r.contactNumber}</p>
              </div>
              <span className="text-xs font-mono-tabular text-slate-500">
                {r.date} · {r.timeSlot}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {r.guestCount} guests · {r.seatingPreference}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={r.assignedTableId || ''}
                onChange={(e) => handleStatus(r.id, r.status, e.target.value)}
                className="text-xs px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
              >
                <option value="">Unassigned</option>
                {tables.map((t) => (
                  <option key={t.id} value={t.id}>Table {t.tableNumber}</option>
                ))}
              </select>
              <select
                value={r.status}
                onChange={(e) => handleStatus(r.id, e.target.value as typeof r.status)}
                className="text-xs font-semibold px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
              >
                {(['New', 'Confirmed', 'Arrived', 'Seated', 'Completed', 'Cancelled', 'No Show'] as const).map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
            <tr>
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4">Guest</th>
              <th className="py-3 px-4">Date & Slot</th>
              <th className="py-3 px-4">Guests / Zone</th>
              <th className="py-3 px-4">Table</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {reservations.map((r) => (
              <tr key={r.id}>
                <td className="py-3 px-4 font-mono-tabular font-semibold">{r.reservationCode}</td>
                <td className="py-3 px-4">
                  <div className="font-medium">{r.customerName}</div>
                  <div className="text-xs text-slate-500">{r.contactNumber}</div>
                </td>
                <td className="py-3 px-4 font-mono-tabular text-xs">{r.date} · {r.timeSlot}</td>
                <td className="py-3 px-4 text-xs">{r.guestCount} · {r.seatingPreference}</td>
                <td className="py-3 px-4">
                  <select
                    value={r.assignedTableId || ''}
                    onChange={(e) => handleStatus(r.id, r.status, e.target.value)}
                    className="text-xs px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-transparent"
                  >
                    <option value="">Unassigned</option>
                    {tables.map((t) => (
                      <option key={t.id} value={t.id}>Table {t.tableNumber}</option>
                    ))}
                  </select>
                </td>
                <td className="py-3 px-4">
                  <select
                    value={r.status}
                    onChange={(e) => handleStatus(r.id, e.target.value as typeof r.status)}
                    className="text-xs font-semibold px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-transparent"
                  >
                    {(['New', 'Confirmed', 'Arrived', 'Seated', 'Completed', 'Cancelled', 'No Show'] as const).map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminCustomersCrmPanel: React.FC = () => {
  const {
    customers,
    orders,
    sessions,
    reservations,
    feedbackList,
    restaurant,
    isStaffAuthenticated,
    signInWithGoogle,
    updateOrderStatus,
    customerLookupQuery,
    setCustomerLookupQuery,
  } = useRestaurant();

  const [search, setSearch] = useState(customerLookupQuery || '');
  const [segment, setSegment] = useState('All');
  const [selectedCustomerName, setSelectedCustomerName] = useState<string | null>(
    customerLookupQuery ? customerLookupQuery : null,
  );

  useEffect(() => {
    if (customerLookupQuery) {
      setSearch(customerLookupQuery);
      setSelectedCustomerName(customerLookupQuery);
    }
  }, [customerLookupQuery]);

  // Build unified directory merging CRM profiles + live guest orders/sessions so any username is searchable
  const unifiedCustomers = useMemo(() => {
    const map = new Map<
      string,
      CustomerCRM & { orderCount: number; liveTotalSpent: number }
    >();

    customers.forEach((c) => {
      const key = c.name.trim().toLowerCase();
      map.set(key, { ...c, orderCount: 0, liveTotalSpent: c.totalSpending });
    });

    orders.forEach((o) => {
      const rawName = (o.customerName || '').trim();
      if (!rawName || rawName === 'Table Guest') return;
      const key = rawName.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.orderCount += 1;
        existing.liveTotalSpent = Math.max(existing.liveTotalSpent, existing.totalSpending);
      } else {
        const matchedSess = sessions.find((s) => s.id === o.sessionId);
        map.set(key, {
          id: `live-${key.replace(/[^a-z0-9]/g, '-')}`,
          restaurantId: DEMO_RESTAURANT_ID,
          name: rawName,
          phone: matchedSess?.customerPhone,
          firstVisit: (o.createdAt || '').split('T')[0],
          lastVisit: (o.createdAt || '').split('T')[0],
          totalVisits: 1,
          totalSpending: o.grandTotal,
          segment: 'New',
          preferredDishes: o.items.map((i) => i.name).slice(0, 4),
          consentGiven: true,
          isDemo: true,
          orderCount: 1,
          liveTotalSpent: o.grandTotal,
        });
      }
    });

    // Attach accurate order counts per customer
    return Array.from(map.values()).map((cust) => {
      const matchingOrders = orders.filter((o) =>
        (o.customerName || '').toLowerCase().includes(cust.name.toLowerCase()),
      );
      return {
        ...cust,
        orderCount: Math.max(cust.orderCount, matchingOrders.length),
      };
    });
  }, [customers, orders, sessions]);

  const filtered = useMemo(
    () =>
      unifiedCustomers.filter((c) => {
        if (segment !== 'All' && c.segment !== segment) return false;
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          return (
            c.name.toLowerCase().includes(q) ||
            (c.phone || '').toLowerCase().includes(q)
          );
        }
        return true;
      }),
    [unifiedCustomers, search, segment],
  );

  // Direct order history matching search query OR selected customer name
  const lookupKey = (selectedCustomerName || search).trim().toLowerCase();

  const matchedOrderHistory = useMemo(() => {
    if (!lookupKey) return [];
    return [...orders]
      .filter((o) => {
        const orderName = (o.customerName || '').toLowerCase();
        const sess = sessions.find((s) => s.id === o.sessionId);
        const sessName = (sess?.customerName || '').toLowerCase();
        const sessPhone = (sess?.customerPhone || '').toLowerCase();
        return (
          orderName.includes(lookupKey) ||
          sessName.includes(lookupKey) ||
          (sessPhone && sessPhone.includes(lookupKey))
        );
      })
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }, [orders, sessions, lookupKey]);

  const matchedReservations = useMemo(() => {
    if (!lookupKey) return [];
    return reservations.filter(
      (r) =>
        r.customerName.toLowerCase().includes(lookupKey) ||
        (r.contactNumber || '').toLowerCase().includes(lookupKey),
    );
  }, [reservations, lookupKey]);

  const matchedFeedback = useMemo(() => {
    if (!lookupKey) return [];
    return feedbackList.filter((f) =>
      f.displayName.toLowerCase().includes(lookupKey),
    );
  }, [feedbackList, lookupKey]);

  const activeCustomerProfile = useMemo(() => {
    if (!lookupKey) return null;
    return (
      unifiedCustomers.find((c) => c.name.toLowerCase() === lookupKey) ||
      unifiedCustomers.find((c) => c.name.toLowerCase().includes(lookupKey)) ||
      null
    );
  }, [unifiedCustomers, lookupKey]);

  const maskPhone = (p?: string) => {
    if (!p) return '-';
    if (isStaffAuthenticated) return p;
    return p.slice(0, 6) + '***' + p.slice(-2);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">
            Customer CRM &amp; Username Order History ({unifiedCustomers.length})
          </h2>
          <p className="text-xs text-slate-500">
            Search any guest username (e.g. &quot;Ajay&quot;) to inspect complete order count, dish conditions, modifiers, notes, and billing records.
          </p>
        </div>
        {!isStaffAuthenticated && (
          <button
            onClick={signInWithGoogle}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" /> Sign In as Owner to Unmask Live PII
          </button>
        )}
      </div>

      {/* Username Lookup Bar & Quick Filter Chips */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelectedCustomerName(null);
                setCustomerLookupQuery(e.target.value);
              }}
              placeholder="Search username or phone (e.g. Ajay, Rhea, Aarav)..."
              className="w-full pl-9 pr-9 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            />
            {(search || selectedCustomerName) && (
              <button
                onClick={() => {
                  setSearch('');
                  setSelectedCustomerName(null);
                  setCustomerLookupQuery('');
                }}
                aria-label="Clear customer search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-3.5 h-3.5 text-slate-400" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {['All', 'New', 'Returning', 'Frequent', 'High-Value', 'Inactive'].map((seg) => (
              <button
                key={seg}
                onClick={() => setSegment(seg)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  segment === seg
                    ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {seg}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Quick Lookup:</span>
          {['Ajay', 'Aarav', 'Rhea', 'Priya', 'Vikramaditya'].map((quickName) => (
            <button
              key={quickName}
              onClick={() => {
                setSearch(quickName);
                setSelectedCustomerName(quickName);
                setCustomerLookupQuery(quickName);
              }}
              className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                lookupKey === quickName.toLowerCase()
                  ? 'bg-amber-500 text-slate-950 border-amber-500 font-bold'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-amber-500'
              }`}
            >
              {quickName}
            </button>
          ))}
        </div>
      </div>

      {/* Live Username Order History & Conditions Inspector */}
      {lookupKey && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-amber-500/60 p-4 sm:p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setSelectedCustomerName(null);
                    setSearch('');
                    setCustomerLookupQuery('');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to List
                </button>
                <span className="text-[11px] uppercase tracking-widest font-bold text-amber-600 dark:text-amber-400">
                  Live Connected Order History
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold mt-1">
                {activeCustomerProfile?.name || `Search: "${selectedCustomerName || search}"`}
              </h3>
              <p className="text-xs text-slate-500">
                Phone: <span className="font-mono-tabular">{maskPhone(activeCustomerProfile?.phone)}</span>
                {activeCustomerProfile?.segment ? ` · Segment: ${activeCustomerProfile.segment}` : ''}
                {activeCustomerProfile?.lastVisit ? ` · Last Visit: ${activeCustomerProfile.lastVisit}` : ''}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center w-full sm:w-auto">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
                <p className="text-[11px] text-slate-500">Orders Found</p>
                <p className="font-mono-tabular text-lg font-bold">{matchedOrderHistory.length}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
                <p className="text-[11px] text-slate-500">Order Total</p>
                <p className="font-mono-tabular text-lg font-bold">
                  {restaurant.currencySymbol}
                  {matchedOrderHistory.reduce((s, o) => s + o.grandTotal, 0).toFixed(0)}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
                <p className="text-[11px] text-slate-500">CRM Spend</p>
                <p className="font-mono-tabular text-lg font-bold">
                  {restaurant.currencySymbol}
                  {(activeCustomerProfile?.totalSpending || matchedOrderHistory.reduce((s, o) => s + o.grandTotal, 0)).toFixed(0)}
                </p>
              </div>
            </div>
          </div>

          {matchedOrderHistory.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-center text-sm text-slate-500">
              No placed orders found matching &quot;{selectedCustomerName || search}&quot; yet. When a guest orders under this username from the QR Table Menu, all orders and conditions appear here live.
            </div>
          ) : (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-amber-600" />
                <span>Complete Order History &amp; Applied Conditions ({matchedOrderHistory.length})</span>
              </h4>

              <div className="grid gap-4">
                {matchedOrderHistory.map((ord) => {
                  const sess = sessions.find((s) => s.id === ord.sessionId);
                  return (
                    <div
                      key={ord.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono-tabular text-sm font-bold">
                            #{ord.orderCode}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-900 dark:bg-slate-700 text-white font-mono-tabular">
                            Table {ord.tableNumber}
                          </span>
                          <span className="text-slate-500">
                            Round {ord.roundNumber || 1}
                          </span>
                          {ord.priority && (
                            <span
                              className={`px-2 py-0.5 rounded font-semibold ${
                                ord.priority === 'Rush'
                                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                                  : ord.priority === 'High'
                                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {ord.priority} Priority
                            </span>
                          )}
                          <span className="font-mono-tabular text-slate-500">
                            {ord.createdAt ? new Date(ord.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : ''}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Update status for ${ord.orderCode}`}
                            value={ord.status}
                            onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                            className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                          >
                            {(['Order Placed', 'Order Received', 'Order Confirmed', 'Being Prepared', 'Ready to Serve', 'Served', 'Completed'] as const).map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                          <span className="font-mono-tabular text-sm font-bold">
                            {restaurant.currencySymbol}{ord.grandTotal.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Itemized Dishes & Custom Conditions */}
                      <div className="divide-y divide-slate-200 dark:divide-slate-700/70 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5">
                        {ord.items.map((item, idx) => (
                          <div key={idx} className="py-2.5 flex flex-wrap items-start justify-between gap-2 text-xs">
                            <div className="space-y-1 flex-1 min-w-[200px]">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-sm">
                                  {item.quantity}× {item.name}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold">
                                  {item.isVeg ? 'VEG' : 'NON-VEG'}
                                </span>
                                {item.portionLabel && item.portionLabel !== 'Standard' && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-semibold">
                                    Portion: {item.portionLabel}
                                  </span>
                                )}
                                <span className={`text-[10px] font-semibold ${item.served ? 'text-emerald-600' : 'text-amber-600'}`}>
                                  {item.served ? '✓ Served' : 'In Queue'}
                                </span>
                              </div>

                              {item.customizations.length > 0 && (
                                <p className="text-[11px] text-amber-700 dark:text-amber-300">
                                  Conditions / Customizations: {item.customizations.join(' · ')}
                                </p>
                              )}
                              {item.addons.length > 0 && (
                                <p className="text-[11px] text-sky-700 dark:text-sky-300">
                                  Add-ons: {item.addons.join(', ')}
                                </p>
                              )}
                              {item.specialInstructions && (
                                <p className="text-[11px] text-rose-600 dark:text-rose-400">
                                  Kitchen Instruction: {item.specialInstructions}
                                </p>
                              )}
                            </div>

                            <div className="font-mono-tabular font-semibold text-right shrink-0">
                              {restaurant.currencySymbol}{item.lineTotal.toFixed(2)}
                            </div>
                          </div>
                        ))}
                      </div>

                      {ord.notes && (
                        <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
                          <span className="font-semibold">Guest Order Note:</span> {ord.notes}
                        </div>
                      )}

                      {/* Billing & Payment Verification Summary */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5" />
                          Session Billing: {sess ? `${sess.paymentStatus}${sess.paymentMethod ? ` (${sess.paymentMethod})` : ''}${sess.transactionRef ? ` · Ref: ${sess.transactionRef}` : ''}` : 'Recorded'}
                        </span>
                        <span className="font-mono-tabular">
                          Sub {restaurant.currencySymbol}{ord.subtotal.toFixed(2)} · Tax {restaurant.currencySymbol}{(ord.taxAmount || 0).toFixed(2)} · Total {restaurant.currencySymbol}{ord.grandTotal.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Linked Reservations & Reviews for this Username */}
          {(matchedReservations.length > 0 || matchedFeedback.length > 0) && (
            <div className="grid md:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              {matchedReservations.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> Reservations ({matchedReservations.length})
                  </h4>
                  {matchedReservations.map((r) => (
                    <div key={r.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-xs space-y-1">
                      <p className="font-semibold">
                        {r.reservationCode} · {r.date} at {r.timeSlot} ({r.status})
                      </p>
                      <p className="text-slate-500">
                        {r.guestCount} guests · {r.seatingPreference} {r.specialOccasion ? `· ${r.specialOccasion}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {matchedFeedback.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <MessageSquareHeart className="w-3.5 h-3.5" /> Guest Reviews ({matchedFeedback.length})
                  </h4>
                  {matchedFeedback.map((f) => (
                    <div key={f.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-xs space-y-1">
                      <p className="font-semibold flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
                        <span>{f.overallRating}/5 · Table {f.tableNumber || '-'}</span>
                      </p>
                      <p className="text-slate-600 dark:text-slate-300">{f.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Mobile Responsive Customer Directory Cards */}
      <div className="grid gap-3 md:hidden">
        {filtered.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              setSelectedCustomerName(c.name);
              setSearch(c.name);
            }}
            className="w-full text-left p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 space-y-2 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold text-sm">{c.name}</p>
                <p className="text-xs font-mono-tabular text-slate-500">{maskPhone(c.phone)}</p>
              </div>
              <span className="text-xs px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold">
                {c.segment}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span>{c.orderCount} Orders · {c.totalVisits} Visits</span>
              <span className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                {restaurant.currencySymbol}{c.totalSpending.toLocaleString()}
              </span>
            </div>
            {c.preferredDishes && c.preferredDishes.length > 0 && (
              <p className="text-[11px] text-slate-500 truncate">
                Likes: {c.preferredDishes.join(', ')}
              </p>
            )}
          </button>
        ))}
      </div>

      {/* Desktop CRM Table (Click any row to open Order History) */}
      <div className="hidden md:block bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
            <tr>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Phone</th>
              <th className="py-3 px-4">Segment</th>
              <th className="py-3 px-4 text-right">Orders</th>
              <th className="py-3 px-4 text-right">Visits</th>
              <th className="py-3 px-4 text-right">Total Spending</th>
              <th className="py-3 px-4">Preferred Dishes</th>
              <th className="py-3 px-4 text-right">History</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((c) => (
              <tr
                key={c.id}
                onClick={() => {
                  setSelectedCustomerName(c.name);
                  setSearch(c.name);
                }}
                className="hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
              >
                <td className="py-3 px-4">
                  <div className="font-medium">{c.name}</div>
                  <div className="text-[11px] text-slate-500">Last visit: {c.lastVisit || '-'}</div>
                </td>
                <td className="py-3 px-4 font-mono-tabular text-xs">{maskPhone(c.phone)}</td>
                <td className="py-3 px-4 text-xs font-semibold">{c.segment}</td>
                <td className="py-3 px-4 text-right font-mono-tabular font-semibold">{c.orderCount}</td>
                <td className="py-3 px-4 text-right font-mono-tabular">{c.totalVisits}</td>
                <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                  {restaurant.currencySymbol}{c.totalSpending.toLocaleString()}
                </td>
                <td className="py-3 px-4 text-xs text-slate-500">
                  {(c.preferredDishes || []).join(', ')}
                </td>
                <td className="py-3 px-4 text-right">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold">
                    <Utensils className="w-3 h-3" /> View Orders
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminFeedbackPanel: React.FC = () => {
  const { feedbackList, moderateFeedback } = useRestaurant();

  const avgScore = useMemo(() => {
    if (feedbackList.length === 0) return 0;
    return feedbackList.reduce((acc, f) => acc + f.overallRating, 0) / feedbackList.length;
  }, [feedbackList]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Feedback & Review Moderation ({feedbackList.length})</h2>
          <p className="text-xs text-slate-500">
            Average Overall Rating: <span className="font-mono-tabular font-bold">{avgScore.toFixed(1)} / 5.0</span> · Only approved reviews appear on the public website.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {feedbackList.map((fb) => (
          <div
            key={fb.id}
            className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-start justify-between gap-4"
          >
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-slate-900 dark:text-white">{fb.displayName}</span>
                <span>·</span>
                <span>Table {fb.tableNumber || '-'}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                  <Star className="w-3.5 h-3.5 fill-current" /> {fb.overallRating}/5
                </span>
                <span>·</span>
                <span>{fb.approved ? 'Published on Website' : 'Pending Moderation'}</span>
              </div>
              <p className="text-sm">{fb.comment || 'No written comment provided.'}</p>
              {fb.dishHighlight && (
                <p className="text-xs text-slate-500">Dish Highlight: {fb.dishHighlight}</p>
              )}
              <div className="text-[11px] text-slate-400 font-mono-tabular">
                Food: {fb.foodQuality || '-'}/5 · Service: {fb.serviceQuality || '-'}/5 · Ambience: {fb.ambience || '-'}/5 · Cleanliness: {fb.cleanliness || '-'}/5
              </div>
            </div>

            <div className="flex gap-2">
              {!fb.approved ? (
                <button
                  onClick={() => moderateFeedback(fb.id, true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Publish
                </button>
              ) : (
                <button
                  onClick={() => moderateFeedback(fb.id, false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" /> Unpublish
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminReportsPanel: React.FC = () => {
  const { restaurant, orders, sessions, menuItems } = useRestaurant();

  const categorySales = useMemo(() => {
    const map: Record<string, number> = {};
    orders.forEach((o) => {
      o.items.forEach((it) => {
        const menu = menuItems.find((m) => m.id === it.menuItemId);
        const cat = menu?.categoryName || 'Other';
        map[cat] = (map[cat] || 0) + it.lineTotal;
      });
    });
    return Object.entries(map).map(([name, revenue]) => ({ name, revenue }));
  }, [orders, menuItems]);

  const paymentBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    sessions.forEach((s) => {
      const key = s.paymentStatus === 'Paid' ? s.paymentMethod || 'Paid' : 'Pending';
      map[key] = (map[key] || 0) + s.grandTotal;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value: Number(value.toFixed(0)) }));
  }, [sessions]);

  const COLORS = ['#C7A56B', '#171717', '#4F46E5', '#059669', '#D97706'];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Financial Reports & Analytics</h2>
          <p className="text-xs text-slate-500">Live calculations derived directly from Firestore order and billing records.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => exportFinancialReport('xlsx', restaurant, orders, sessions)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Excel (.xlsx)
          </button>
          <button
            onClick={() => exportFinancialReport('csv', restaurant, orders, sessions)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            onClick={() => exportFinancialReport('pdf', restaurant, orders, sessions)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export PDF
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold mb-4">Category Revenue Breakdown</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categorySales}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#C7A56B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold mb-4">Payment Method & Pending Mix</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={paymentBreakdown} dataKey="value" nameKey="name" outerRadius={85} label>
                  {paymentBreakdown.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AdminWebsiteAndSettingsPanel: React.FC<{ section: 'website' | 'gallery' | 'video' | 'ambience' | 'offers' | 'staff' | 'settings' | 'security' }> = ({ section }) => {
  const {
    restaurant,
    updateRestaurantSettings,
    gallery,
    saveGalleryItem,
    offers,
    saveOffer,
    staffAccounts,
    saveStaffAccount,
    user,
    isOwnerAuthenticated,
    signInWithGoogle,
    signOutUser,
    resetDemoData,
    seeding,
  } = useRestaurant();

  const [form, setForm] = useState(restaurant);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setForm(restaurant);
  }, [restaurant]);
  const [offerCode, setOfferCode] = useState('');
  const [offerTitle, setOfferTitle] = useState('');
  const [offerPct, setOfferPct] = useState(10);
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState<'kitchen' | 'waiter' | 'cashier' | 'owner'>('waiter');

  const saveRest = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateRestaurantSettings(form);
    setSavedNotice('Published to public website & QR menus.');
    setTimeout(() => setSavedNotice(null), 3000);
  };

  if (section === 'website' || section === 'ambience' || section === 'settings') {
    return (
      <form onSubmit={saveRest} className="space-y-5 max-w-3xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold capitalize">
              {section === 'website'
                ? 'Website Content & Brand Theme'
                : section === 'ambience'
                ? 'Restaurant Ambience & Experience'
                : 'Restaurant Settings, Map & Taxes'}
            </h2>
            <p className="text-xs text-slate-500">Live updates reflect immediately on the public site.</p>
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer">
            Publish Changes
          </button>
        </div>

        {savedNotice && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
            {savedNotice}
          </div>
        )}

        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 text-sm">
          {section === 'website' && (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Restaurant Name</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Tagline</label>
                  <input
                    value={form.tagline || ''}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Primary Theme Color</label>
                  <input
                    type="color"
                    value={form.primaryColor || '#171717'}
                    onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                    className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Champagne Accent Color</label>
                  <input
                    type="color"
                    value={form.accentColor || '#C7A56B'}
                    onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                    className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Restaurant Story</label>
                <textarea
                  rows={3}
                  value={form.story || ''}
                  onChange={(e) => setForm({ ...form, story: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Owner&apos;s Vision & Message</label>
                <textarea
                  rows={2}
                  value={form.ownerMessage || ''}
                  onChange={(e) => setForm({ ...form, ownerMessage: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>
            </>
          )}

          {section === 'ambience' && (
            <>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Cuisine Philosophy</label>
                <textarea
                  rows={3}
                  value={form.cuisinePhilosophy || ''}
                  onChange={(e) => setForm({ ...form, cuisinePhilosophy: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Dining Experience & Spaces</label>
                <textarea
                  rows={3}
                  value={form.diningExperience || ''}
                  onChange={(e) => setForm({ ...form, diningExperience: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>
            </>
          )}

          {section === 'settings' && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-500 mb-1">Address</label>
                <input
                  value={form.address || ''}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Latitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={form.latitude || 12.9716}
                  onChange={(e) => setForm({ ...form, latitude: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Longitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={form.longitude || 77.5946}
                  onChange={(e) => setForm({ ...form, longitude: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">GST Tax (%)</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={form.taxRatePercent}
                  onChange={(e) => setForm({ ...form, taxRatePercent: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Service Charge (%)</label>
                <input
                  type="number"
                  min={0}
                  max={25}
                  value={form.serviceChargePercent}
                  onChange={(e) => setForm({ ...form, serviceChargePercent: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Phone</label>
                <input
                  value={form.phone || ''}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">WhatsApp</label>
                <input
                  value={form.whatsapp || ''}
                  onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Contact Email</label>
                <input
                  type="email"
                  value={form.email || ''}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Opening Hours</label>
                <input
                  value={form.openingHours || ''}
                  onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-500 mb-1">Google Maps Location / Directions URL</label>
                <input
                  type="url"
                  value={form.mapsUrl || ''}
                  onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })}
                  placeholder="https://www.google.com/maps/search/?api=1&query=..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>
            </div>
          )}
        </div>
      </form>
    );
  }

  if (section === 'gallery' || section === 'video') {
    const items = gallery.filter((g) => (section === 'video' ? g.mediaType === 'video' : g.mediaType === 'photo'));
    return (
      <div className="space-y-5">
        <h2 className="text-xl font-bold">
          {section === 'video' ? 'Ambience Video Management' : 'Photo Gallery Management'}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((g) => (
            <div key={g.id} className="rounded-xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <img src={g.url} alt={g.title} referrerPolicy="no-referrer" className="w-full h-40 object-cover" />
              <div className="p-4 space-y-2">
                <h3 className="font-semibold text-sm">{g.title}</h3>
                <p className="text-xs text-slate-500">{g.caption}</p>
                <button
                  onClick={() => saveGalleryItem({ ...g, published: !g.published })}
                  className="px-3 py-1.5 rounded border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  {g.published ? 'Published (Click to Unpublish)' : 'Unpublished'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'offers') {
    return (
      <div className="space-y-5 max-w-3xl">
        <h2 className="text-xl font-bold">Offers & Promotional Discounts</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!offerCode.trim()) return;
            await saveOffer({
              id: `offer-${Date.now().toString(36)}`,
              restaurantId: DEMO_RESTAURANT_ID,
              code: offerCode.toUpperCase().trim(),
              title: offerTitle.trim() || `${offerPct}% Dining Offer`,
              discountPercent: Number(offerPct),
              active: true,
              isDemo: true,
            });
            setOfferCode('');
            setOfferTitle('');
          }}
          className="flex flex-wrap gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        >
          <input
            required
            value={offerCode}
            onChange={(e) => setOfferCode(e.target.value)}
            placeholder="Code (e.g. FESTIVE20)"
            className="w-40 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm font-mono-tabular uppercase"
          />
          <input
            value={offerTitle}
            onChange={(e) => setOfferTitle(e.target.value)}
            placeholder="Offer Title"
            className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
          />
          <input
            type="number"
            min={1}
            max={80}
            value={offerPct}
            onChange={(e) => setOfferPct(Number(e.target.value))}
            className="w-20 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm font-mono-tabular"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer">
            Create Offer
          </button>
        </form>

        <div className="grid sm:grid-cols-2 gap-4">
          {offers.map((of) => (
            <div key={of.id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-mono-tabular font-bold">{of.code} · {of.discountPercent}% OFF</p>
                <p className="text-xs text-slate-500">{of.title}</p>
              </div>
              <button
                onClick={() => saveOffer({ ...of, active: !of.active })}
                className="text-xs font-semibold px-3 py-1.5 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                {of.active ? 'Active' : 'Paused'}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'staff') {
    return (
      <div className="space-y-5 max-w-3xl">
        <h2 className="text-xl font-bold">Staff Accounts & Role Assignment</h2>
        {!isOwnerAuthenticated ? (
          <div className="p-5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-3">
            <p className="text-sm font-medium">
              Sign in with the Owner Google Account to create or modify live Firestore RBAC staff records.
            </p>
            <button
              onClick={signInWithGoogle}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
            >
              Sign In with Google
            </button>
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!staffEmail.trim() || !staffName.trim()) return;
              await saveStaffAccount({
                id: `staff-${Date.now().toString(36)}`,
                restaurantId: DEMO_RESTAURANT_ID,
                name: staffName.trim(),
                email: staffEmail.trim(),
                role: staffRole,
                active: true,
              });
              setStaffName('');
              setStaffEmail('');
            }}
            className="flex flex-wrap gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          >
            <input
              required
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              placeholder="Staff Full Name"
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
            <input
              required
              type="email"
              value={staffEmail}
              onChange={(e) => setStaffEmail(e.target.value)}
              placeholder="Verified Google Email"
              className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
            <select
              value={staffRole}
              onChange={(e) => setStaffRole(e.target.value as typeof staffRole)}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              <option value="kitchen">Kitchen</option>
              <option value="waiter">Waiter</option>
              <option value="cashier">Cashier</option>
              <option value="owner">Owner</option>
            </select>
            <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer">
              Add Staff
            </button>
          </form>
        )}

        <div className="space-y-2">
          {staffAccounts.map((st) => (
            <div key={st.id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-sm">
              <div>
                <p className="font-semibold">{st.name} <span className="text-xs text-slate-500">({st.role})</span></p>
                <p className="text-xs text-slate-500">{st.email}</p>
              </div>
              <span className="text-xs font-semibold text-emerald-600">{st.active ? 'Active' : 'Inactive'}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Security & Permissions
  return (
    <div className="space-y-5 max-w-2xl">
      <h2 className="text-xl font-bold flex items-center gap-2">
        <Shield className="w-5 h-5 text-emerald-600" /> Security, Authentication & Demo Controls
      </h2>
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold">Firebase Google Authentication</p>
            <p className="text-xs text-slate-500">
              {user ? `Signed in as ${user.email}` : 'Not signed in — currently operating in Demo Presentation Mode'}
            </p>
          </div>
          {user ? (
            <button
              onClick={signOutUser}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              Sign Out
            </button>
          ) : (
            <button
              onClick={signInWithGoogle}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
            >
              <UserCheck className="w-4 h-4" /> Sign In with Google
            </button>
          )}
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2 text-xs text-slate-600 dark:text-slate-400">
          <p>• Firestore Security Rules enforce schema allowlists, ID validation, terminal state locking, and PII isolation on customer CRM records.</p>
          <p>• Passwords are never stored in client code; Demo Mode uses a presentation role switcher.</p>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 pt-4 flex items-center justify-between">
          <div>
            <p className="font-semibold">Reset Sample Demo Dataset</p>
            <p className="text-xs text-slate-500">Restores The Grand Bistro 12 tables, 30 dishes, 8 sample orders, and 5 reservations.</p>
          </div>
          <button
            disabled={seeding}
            onClick={resetDemoData}
            className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            {seeding ? 'Resetting...' : 'Reset Demo Data'}
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Bell,
  Calendar,
  ChefHat,
  ClipboardList,
  CreditCard,
  FolderKanban,
  Globe,
  HandPlatter,
  Image as ImageIcon,
  LayoutDashboard,
  Menu,
  MessageSquareHeart,
  Moon,
  Percent,
  QrCode,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Table2,
  Users,
  UtensilsCrossed,
  Video,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useRestaurant } from '../context/RestaurantContext';
import {
  AdminCategoriesPanel,
  AdminMenuPanel,
  AdminTablesAndQrPanel,
} from './admin/AdminCatalogAndQr';
import {
  AdminCustomersCrmPanel,
  AdminFeedbackPanel,
  AdminReportsPanel,
  AdminReservationsPanel,
  AdminWebsiteAndSettingsPanel,
} from './admin/AdminOperationsAndContent';

type AdminTab =
  | 'overview'
  | 'live-orders'
  | 'menu'
  | 'categories'
  | 'tables'
  | 'qr'
  | 'kitchen'
  | 'waiters'
  | 'reservations'
  | 'billing'
  | 'customers'
  | 'feedback'
  | 'website'
  | 'gallery'
  | 'video'
  | 'ambience'
  | 'offers'
  | 'reports'
  | 'staff'
  | 'notifications'
  | 'settings'
  | 'security';

const SIDEBAR_ITEMS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'live-orders', label: 'Live Orders', icon: ClipboardList },
  { id: 'menu', label: 'Menu Management', icon: UtensilsCrossed },
  { id: 'categories', label: 'Food Categories', icon: FolderKanban },
  { id: 'tables', label: 'Table Management', icon: Table2 },
  { id: 'qr', label: 'QR Code Generator', icon: QrCode },
  { id: 'kitchen', label: 'Kitchen Management', icon: ChefHat },
  { id: 'waiters', label: 'Waiter Management', icon: HandPlatter },
  { id: 'reservations', label: 'Reservations', icon: Calendar },
  { id: 'billing', label: 'Billing & Payments', icon: CreditCard },
  { id: 'customers', label: 'Customers CRM', icon: Users },
  { id: 'feedback', label: 'Feedback & Reviews', icon: MessageSquareHeart },
  { id: 'website', label: 'Website Content', icon: Globe },
  { id: 'gallery', label: 'Photo Gallery', icon: ImageIcon },
  { id: 'video', label: 'Video Management', icon: Video },
  { id: 'ambience', label: 'Restaurant Ambience', icon: Sparkles },
  { id: 'offers', label: 'Offers & Discounts', icon: Percent },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'staff', label: 'Staff Accounts', icon: Users },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Restaurant Settings', icon: Settings },
  { id: 'security', label: 'Security & Permissions', icon: Shield },
];

export const AdminDashboard: React.FC = () => {
  const {
    restaurant,
    orders,
    tables,
    sessions,
    reservations,
    customers,
    feedbackList,
    notifications,
    serviceRequests,
    markNotificationRead,
    markAllNotificationsRead,
    updateOrderStatus,
    setView,
    goBack,
    setCustomerLookupQuery,
  } = useRestaurant();

  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickLookup, setQuickLookup] = useState('');

  const openCustomerHistory = (username: string) => {
    setCustomerLookupQuery(username);
    setActiveTab('customers');
    setMobileMenuOpen(false);
  };

  const kpis = useMemo(() => {
    const totalRevenue = sessions.reduce((acc, s) => acc + s.grandTotal, 0);
    const pendingPayments = sessions
      .filter((s) => s.paymentStatus !== 'Paid' && s.status !== 'Closed')
      .reduce((acc, s) => acc + s.grandTotal, 0);
    const activeTablesCount = tables.filter((t) => t.status === 'Occupied').length;
    const newReservationsCount = reservations.filter((r) => r.status === 'New' || r.status === 'Confirmed').length;
    const avgOrderValue = orders.length > 0 ? totalRevenue / Math.max(1, sessions.length) : 0;
    const avgRating =
      feedbackList.length > 0
        ? feedbackList.reduce((acc, f) => acc + f.overallRating, 0) / feedbackList.length
        : 4.9;
    return {
      todayOrders: orders.length,
      activeTablesCount,
      totalRevenue,
      pendingPayments,
      newReservationsCount,
      totalCustomers: customers.length,
      avgOrderValue,
      avgRating,
    };
  }, [orders, sessions, tables, reservations, customers, feedbackList]);

  const topDishes = useMemo(() => {
    const counts: Record<string, { name: string; qty: number; revenue: number }> = {};
    orders.forEach((o) =>
      o.items.forEach((it) => {
        if (!counts[it.name]) counts[it.name] = { name: it.name, qty: 0, revenue: 0 };
        counts[it.name].qty += it.quantity;
        counts[it.name].revenue += it.lineTotal;
      }),
    );
    return Object.values(counts).sort((a, b) => b.qty - a.qty).slice(0, 6);
  }, [orders]);

  const hourlyRevenueSeries = useMemo(() => {
    const buckets: Record<string, number> = {
      '12 PM': 1850,
      '2 PM': 3240,
      '5 PM': 2180,
      '7 PM': 4620,
      '9 PM': 5940,
      'Live': Math.round(kpis.totalRevenue),
    };
    return Object.entries(buckets).map(([hour, revenue]) => ({ hour, revenue }));
  }, [kpis.totalRevenue]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
        {/* Clean SaaS Sidebar (22 items) */}
        <aside className="w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 hidden lg:flex flex-col no-print">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <p className="text-[11px] uppercase tracking-widest text-amber-600 font-semibold">
              RestaurantOS
            </p>
            <h1 className="font-bold text-base truncate">{restaurant.name}</h1>
          </div>
          <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'notifications' && unreadCount > 0 && (
                    <span className="font-mono-tabular text-[10px] px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 font-bold">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Mobile/Tablet Slide-Over Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full flex flex-col border-r border-slate-200 dark:border-slate-800 shadow-2xl z-10">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-widest text-amber-600 font-semibold">
                    RestaurantOS
                  </p>
                  <h2 className="font-bold text-base truncate">{restaurant.name}</h2>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close Admin Navigation"
                  className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.id === 'notifications' && unreadCount > 0 && (
                        <span className="font-mono-tabular text-[10px] px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 font-bold">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Content Viewport */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                onClick={goBack}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open Admin Menu"
                className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="text-xs text-slate-500 truncate">
                <span className="hidden sm:inline">Owner Master Console / </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setDarkMode((prev) => !prev)}
                aria-label="Toggle Dark Mode"
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setView('website')}
                className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Public Site
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 space-y-6 pb-24">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Connected Customer Username Quick Lookup Bar */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (quickLookup.trim()) openCustomerHistory(quickLookup.trim());
                  }}
                  className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold">Customer Order History Lookup</p>
                    <p className="text-xs text-slate-500">
                      Search by guest username (e.g. &quot;Ajay&quot;) to inspect all orders, dish conditions &amp; billing.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-1 sm:max-w-md">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        value={quickLookup}
                        onChange={(e) => setQuickLookup(e.target.value)}
                        placeholder="Enter username (e.g. Ajay)..."
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs sm:text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      Check History
                    </button>
                  </div>
                </form>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                  {[
                    ["Today's Orders", String(kpis.todayOrders)],
                    ['Active Tables', `${kpis.activeTablesCount} / ${tables.length}`],
                    ['Total Revenue', `${restaurant.currencySymbol}${kpis.totalRevenue.toFixed(0)}`],
                    ['Pending Payments', `${restaurant.currencySymbol}${kpis.pendingPayments.toFixed(0)}`],
                    ['Active Reservations', String(kpis.newReservationsCount)],
                    ['Total Customers', String(kpis.totalCustomers)],
                    ['Avg Order Value', `${restaurant.currencySymbol}${kpis.avgOrderValue.toFixed(0)}`],
                    ['Customer Rating', `${kpis.avgRating.toFixed(1)} / 5.0`],
                  ].map(([label, val]) => (
                    <div
                      key={label}
                      className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    >
                      <p className="text-[11px] sm:text-xs text-slate-500">{label}</p>
                      <p className="font-mono-tabular text-xl sm:text-2xl font-bold mt-1">{val}</p>
                    </div>
                  ))}
                </div>

                <div className="grid lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <h3 className="text-sm font-bold mb-4">Peak Dining Hours &amp; Revenue Velocity</h3>
                    <div className="h-60 sm:h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={hourlyRevenueSeries}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                          <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <Area type="monotone" dataKey="revenue" stroke="#C7A56B" fill="#C7A56B" fillOpacity={0.2} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="lg:col-span-5 p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                    <h3 className="text-sm font-bold">Most Ordered Dishes</h3>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {topDishes.map((d) => (
                        <div key={d.name} className="py-2.5 flex items-center justify-between text-xs">
                          <span className="font-medium truncate pr-2">{d.name}</span>
                          <span className="font-mono-tabular text-slate-500 shrink-0">
                            {d.qty} sold · {restaurant.currencySymbol}{d.revenue.toFixed(0)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'live-orders' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Live Orders Feed ({orders.length})</h2>
                  <button
                    onClick={() => setActiveTab('customers')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" /> Search by Customer Username
                  </button>
                </div>

                {/* Mobile Order Cards */}
                <div className="grid gap-3 md:hidden">
                  {orders.map((o) => (
                    <div
                      key={o.id}
                      className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="font-mono-tabular font-bold text-sm">{o.orderCode}</span>
                          <span className="ml-2 font-mono-tabular text-xs text-slate-500">Table {o.tableNumber}</span>
                        </div>
                        <span className="font-mono-tabular font-bold text-sm">
                          {restaurant.currencySymbol}{o.grandTotal.toFixed(2)}
                        </span>
                      </div>
                      {o.customerName && (
                        <button
                          onClick={() => openCustomerHistory(o.customerName!)}
                          className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                        >
                          Guest: {o.customerName} (View History →)
                        </button>
                      )}
                      <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                        {o.items.map((i, idx) => (
                          <div key={idx}>
                            <span className="font-medium">{i.name} ×{i.quantity}</span>
                            {i.customizations.length > 0 && (
                              <span className="text-[11px] text-amber-600 dark:text-amber-400 ml-1">
                                ({i.customizations.join(', ')})
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                      <select
                        value={o.status}
                        onChange={(e) => updateOrderStatus(o.id, e.target.value as typeof o.status)}
                        className="w-full text-xs font-semibold px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                      >
                        {(['Order Placed', 'Order Received', 'Order Confirmed', 'Being Prepared', 'Ready to Serve', 'Served', 'Completed'] as const).map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                      <tr>
                        <th className="py-3 px-4">Order</th>
                        <th className="py-3 px-4">Guest</th>
                        <th className="py-3 px-4">Table</th>
                        <th className="py-3 px-4">Items &amp; Conditions</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td className="py-3 px-4 font-mono-tabular font-semibold">{o.orderCode}</td>
                          <td className="py-3 px-4 text-xs">
                            {o.customerName ? (
                              <button
                                onClick={() => openCustomerHistory(o.customerName!)}
                                className="font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                              >
                                {o.customerName}
                              </button>
                            ) : (
                              <span className="text-slate-400">Table Guest</span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono-tabular">Table {o.tableNumber}</td>
                          <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                            {o.items.map((i, idx) => (
                              <div key={idx}>
                                <span>{i.name} ×{i.quantity}</span>
                                {i.customizations.length > 0 && (
                                  <span className="text-[11px] text-amber-600 dark:text-amber-400 ml-1">
                                    [{i.customizations.join(', ')}]
                                  </span>
                                )}
                              </div>
                            ))}
                            {o.notes && <p className="text-[11px] text-rose-500 mt-0.5">Note: {o.notes}</p>}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={o.status}
                              onChange={(e) => updateOrderStatus(o.id, e.target.value as typeof o.status)}
                              className="text-xs font-semibold px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-transparent"
                            >
                              {(['Order Placed', 'Order Received', 'Order Confirmed', 'Being Prepared', 'Ready to Serve', 'Served', 'Completed'] as const).map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                            {restaurant.currencySymbol}{o.grandTotal.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'menu' && <AdminMenuPanel />}
            {activeTab === 'categories' && <AdminCategoriesPanel />}
            {(activeTab === 'tables' || activeTab === 'qr') && <AdminTablesAndQrPanel />}

            {activeTab === 'kitchen' && (
              <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <h2 className="text-xl font-bold">Kitchen Operations Summary</h2>
                <p className="text-sm text-slate-500">
                  {orders.filter((o) => o.status === 'Order Placed').length} New · {orders.filter((o) => o.status === 'Being Prepared').length} Preparing · {orders.filter((o) => o.status === 'Ready to Serve').length} Ready to Serve
                </p>
                <button
                  onClick={() => setView('kitchen')}
                  className="px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
                >
                  Launch Full-Screen Kitchen Display (LED Mode) →
                </button>
              </div>
            )}

            {activeTab === 'waiters' && (
              <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <h2 className="text-xl font-bold">Waiter Operations & Open Service Calls</h2>
                <p className="text-sm text-slate-500">
                  {serviceRequests.filter((r) => r.status !== 'Completed').length} active table service calls across {tables.length} tables.
                </p>
                <button
                  onClick={() => setView('waiter')}
                  className="px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
                >
                  Open Waiter Portal →
                </button>
              </div>
            )}

            {activeTab === 'reservations' && <AdminReservationsPanel />}

            {activeTab === 'billing' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Billing &amp; Payment Sessions ({sessions.length})</h2>
                  <button
                    onClick={() => setView('cashier')}
                    className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
                  >
                    Open Cashier Desk →
                  </button>
                </div>

                {/* Mobile Billing Cards */}
                <div className="grid gap-3 md:hidden">
                  {sessions.map((s) => (
                    <div
                      key={s.id}
                      className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular font-bold text-sm">Table {s.tableNumber}</span>
                        <span className={`font-semibold ${s.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {s.paymentStatus}
                        </span>
                      </div>
                      {s.customerName ? (
                        <button
                          onClick={() => openCustomerHistory(s.customerName!)}
                          className="font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                        >
                          {s.customerName} (View Orders →)
                        </button>
                      ) : (
                        <p className="text-slate-500">Walk-in Guest</p>
                      )}
                      <div className="flex items-center justify-between pt-1">
                        <span className="font-mono-tabular text-slate-500">
                          {s.paymentMethod || 'Pending'} {s.transactionRef ? `· ${s.transactionRef}` : ''}
                        </span>
                        <span className="font-mono-tabular font-bold text-sm">
                          {restaurant.currencySymbol}{s.grandTotal.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Billing Table */}
                <div className="hidden md:block bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                      <tr>
                        <th className="py-3 px-4">Table</th>
                        <th className="py-3 px-4">Guest</th>
                        <th className="py-3 px-4">Payment</th>
                        <th className="py-3 px-4">Method / Ref</th>
                        <th className="py-3 px-4 text-right">Grand Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {sessions.map((s) => (
                        <tr key={s.id}>
                          <td className="py-3 px-4 font-mono-tabular font-semibold">Table {s.tableNumber}</td>
                          <td className="py-3 px-4">
                            {s.customerName ? (
                              <button
                                onClick={() => openCustomerHistory(s.customerName!)}
                                className="font-medium text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                              >
                                {s.customerName}
                              </button>
                            ) : (
                              'Walk-in Guest'
                            )}
                          </td>
                          <td className="py-3 px-4 text-xs font-semibold">{s.paymentStatus}</td>
                          <td className="py-3 px-4 text-xs font-mono-tabular text-slate-500">
                            {s.paymentMethod || '-'} {s.transactionRef ? `· ${s.transactionRef}` : ''}
                          </td>
                          <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                            {restaurant.currencySymbol}{s.grandTotal.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'customers' && <AdminCustomersCrmPanel />}
            {activeTab === 'feedback' && <AdminFeedbackPanel />}
            {activeTab === 'reports' && <AdminReportsPanel />}
            {(activeTab === 'website' ||
              activeTab === 'gallery' ||
              activeTab === 'video' ||
              activeTab === 'ambience' ||
              activeTab === 'offers' ||
              activeTab === 'staff' ||
              activeTab === 'settings' ||
              activeTab === 'security') && <AdminWebsiteAndSettingsPanel section={activeTab} />}

            {activeTab === 'notifications' && (
              <div className="space-y-4 max-w-3xl">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">Real-Time Notification Feed ({notifications.length})</h2>
                  <button
                    onClick={() => markAllNotificationsRead()}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Mark All Read
                  </button>
                </div>
                <div className="space-y-2.5">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => !n.read && markNotificationRead(n.id)}
                      className={`p-4 rounded-xl border cursor-pointer flex items-start justify-between gap-4 ${
                        n.read
                          ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-75'
                          : 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-300 dark:border-amber-700'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                          {n.targetRole} · {n.eventType}
                        </p>
                        <p className="font-semibold text-sm mt-0.5">{n.title}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">{n.message}</p>
                      </div>
                      <span className="font-mono-tabular text-[11px] text-slate-400 shrink-0">
                        {n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  Check,
  CheckCircle2,
  ClipboardList,
  HandPlatter,
  Moon,
  Receipt,
  Sparkles,
  Sun,
  Utensils,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

export const WaiterDashboard: React.FC = () => {
  const {
    restaurant,
    tables,
    orders,
    sessions,
    serviceRequests,
    updateOrderStatus,
    toggleOrderItemServed,
    updateServiceRequestStatus,
    updateTableStatus,
    sendServiceRequest,
    setView,
    goBack,
  } = useRestaurant();

  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<'serving' | 'requests' | 'tables'>('serving');

  const readyOrders = useMemo(
    () => orders.filter((o) => o.status === 'Ready to Serve'),
    [orders],
  );
  const preparingOrders = useMemo(
    () =>
      orders.filter((o) =>
        ['Order Placed', 'Order Received', 'Order Confirmed', 'Being Prepared'].includes(o.status),
      ),
    [orders],
  );
  const servedOrders = useMemo(
    () => orders.filter((o) => o.status === 'Served' || o.status === 'Completed').slice(0, 8),
    [orders],
  );

  const openRequests = useMemo(
    () => serviceRequests.filter((r) => r.status !== 'Completed'),
    [serviceRequests],
  );

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 sm:py-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                onClick={goBack}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900 dark:bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <HandPlatter className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-bold tracking-tight truncate">Waiter Floor Portal</h1>
                <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                  {readyOrders.length} Ready · {openRequests.length} Calls · {tables.filter((t) => t.status === 'Occupied').length} Active Tables
                </p>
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
                onClick={() => setView('admin')}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Admin
              </button>
              <button
                onClick={() => setView('cashier')}
                className="px-3 sm:px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
              >
                Cashier →
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-x-auto">
            {(
              [
                ['serving', 'Orders & Pass'],
                ['requests', `Service Calls (${openRequests.length})`],
                ['tables', 'Floor Tables'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === key
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        <main className="max-w-[1280px] mx-auto p-4 sm:p-6 pb-24 space-y-8">
          {activeTab === 'serving' && (
            <>
              {/* Ready to Serve Queue */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Ready at Kitchen Pass ({readyOrders.length})</span>
                  </h2>
                </div>

                {readyOrders.length === 0 ? (
                  <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
                    No dishes currently waiting at the pass. Monitor active kitchen prep below.
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {readyOrders.map((order) => (
                      <div
                        key={order.id}
                        className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700/60 space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-mono-tabular text-base font-bold">
                              Table {order.tableNumber}
                            </span>
                            <span className="ml-2 text-xs font-mono-tabular text-slate-500">
                              #{order.orderCode}
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            Ready to Serve
                          </span>
                        </div>

                        <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                          {order.items.map((item, idx) => (
                            <label
                              key={idx}
                              className="flex items-center justify-between text-sm cursor-pointer p-1.5 rounded hover:bg-slate-50 dark:hover:bg-slate-800"
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={item.served}
                                  onChange={() => toggleOrderItemServed(order.id, idx)}
                                />
                                <span className={item.served ? 'line-through text-slate-400' : 'font-medium'}>
                                  {item.name} × {item.quantity}
                                </span>
                              </div>
                              <span className="text-xs text-slate-400">
                                {item.served ? 'Served' : 'Pending'}
                              </span>
                            </label>
                          ))}
                        </div>

                        <button
                          onClick={() => updateOrderStatus(order.id, 'Served')}
                          className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          Mark Full Order Served
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Kitchen In-Progress Monitoring */}
              <section className="space-y-3">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-sky-600" />
                  <span>Kitchen Queue Monitor ({preparingOrders.length})</span>
                </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {preparingOrders.map((order) => (
                    <div
                      key={order.id}
                      className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular font-bold">
                          Table {order.tableNumber} · #{order.orderCode}
                        </span>
                        <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                          {order.status}
                        </span>
                      </div>
                      <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                        {order.items.map((it, idx) => (
                          <li key={idx} className="flex items-center justify-between">
                            <span>{it.name} × {it.quantity}</span>
                            <button
                              onClick={() => toggleOrderItemServed(order.id, idx)}
                              className="text-[11px] text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                            >
                              {it.served ? 'Served' : 'Mark Item Served'}
                            </button>
                          </li>
                        ))}
                      </ul>
                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => updateOrderStatus(order.id, 'Ready to Serve')}
                          className="flex-1 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          Mark Ready
                        </button>
                        <button
                          onClick={() => updateOrderStatus(order.id, 'Served')}
                          className="flex-1 py-2 rounded-lg bg-slate-900 dark:bg-slate-700 text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
                        >
                          Mark Served
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Recently Served */}
              <section className="space-y-3">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                  Recently Served ({servedOrders.length})
                </h2>

                {/* Mobile Cards */}
                <div className="grid gap-3 md:hidden">
                  {servedOrders.map((o) => (
                    <div
                      key={o.id}
                      className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span className="font-mono-tabular">
                          Table {o.tableNumber} · #{o.orderCode}
                        </span>
                        <span className="font-mono-tabular">
                          {restaurant.currencySymbol}{o.grandTotal.toFixed(2)}
                        </span>
                      </div>
                      {o.customerName && <p className="text-amber-600 dark:text-amber-400 font-semibold">{o.customerName}</p>}
                      <p className="text-slate-500">{o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}</p>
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
                        <th className="py-3 px-4">Items</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {servedOrders.map((o) => (
                        <tr key={o.id}>
                          <td className="py-2.5 px-4 font-mono-tabular font-semibold">{o.orderCode}</td>
                          <td className="py-2.5 px-4 text-xs">{o.customerName || 'Table Guest'}</td>
                          <td className="py-2.5 px-4 font-mono-tabular">Table {o.tableNumber}</td>
                          <td className="py-2.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                            {o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                          </td>
                          <td className="py-2.5 px-4 text-xs font-medium">{o.status}</td>
                          <td className="py-2.5 px-4 font-mono-tabular text-right">
                            {restaurant.currencySymbol}{o.grandTotal.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeTab === 'requests' && (
            <section className="space-y-4">
              <h2 className="text-base font-bold flex items-center gap-2">
                <BellRing className="w-4 h-4 text-amber-600" />
                <span>Live Table Service Requests</span>
              </h2>
              {serviceRequests.length === 0 ? (
                <div className="p-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
                  No guest requests right now.
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {serviceRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular font-bold text-base">
                          Table {req.tableNumber}
                        </span>
                        <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                          {req.status}
                        </span>
                      </div>
                      <p className="text-sm font-semibold">{req.category}</p>
                      {req.notes && <p className="text-xs text-slate-500">{req.notes}</p>}
                      <p className="text-[11px] font-mono-tabular text-slate-400">
                        {req.createdAt ? new Date(req.createdAt).toLocaleTimeString() : ''}
                      </p>

                      {req.status !== 'Completed' && (
                        <div className="flex gap-2 pt-1">
                          {req.status === 'New Request' && (
                            <button
                              onClick={() => updateServiceRequestStatus(req.id, 'Accepted')}
                              className="flex-1 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold cursor-pointer"
                            >
                              Accept Call
                            </button>
                          )}
                          {req.status === 'Accepted' && (
                            <button
                              onClick={() => updateServiceRequestStatus(req.id, 'In Progress')}
                              className="flex-1 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              In Progress
                            </button>
                          )}
                          <button
                            onClick={() => updateServiceRequestStatus(req.id, 'Completed')}
                            className="flex-1 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" /> Complete
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'tables' && (
            <section className="space-y-4">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Utensils className="w-4 h-4 text-slate-600" />
                <span>Floor Tables & Bill Summary</span>
              </h2>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {tables.map((t) => {
                  const activeSess = sessions.find(
                    (s) => s.tableNumber === t.tableNumber && s.status !== 'Closed',
                  );
                  return (
                    <div
                      key={t.id}
                      className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular font-bold text-base">
                          Table {t.tableNumber}
                        </span>
                        <span className="text-xs font-medium text-slate-500">{t.status}</span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {t.zone} · {t.capacity} seats · {t.assignedWaiter || 'Unassigned'}
                      </p>
                      {activeSess && (
                        <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs flex items-center justify-between">
                          <span>Running Bill</span>
                          <span className="font-mono-tabular font-bold">
                            {restaurant.currencySymbol}{activeSess.grandTotal.toFixed(2)}
                          </span>
                        </div>
                      )}
                      <div className="flex flex-wrap gap-1.5">
                        {activeSess && (
                          <button
                            onClick={() => sendServiceRequest(t.tableNumber, 'Request Bill', 'Waiter requested cashier settlement')}
                            className="flex-1 py-1.5 px-2 rounded border border-slate-200 dark:border-slate-700 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Receipt className="w-3 h-3" /> Call Cashier
                          </button>
                        )}
                        {t.status !== 'Needs Cleaning' ? (
                          <button
                            onClick={() => updateTableStatus(t.id, 'Needs Cleaning')}
                            className="flex-1 py-1.5 px-2 rounded border border-amber-300 text-amber-700 dark:text-amber-300 text-[11px] font-semibold cursor-pointer"
                          >
                            Needs Cleaning
                          </button>
                        ) : (
                          <button
                            onClick={() => updateTableStatus(t.id, 'Available')}
                            className="flex-1 py-1.5 px-2 rounded bg-emerald-600 text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3" /> Mark Clean
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

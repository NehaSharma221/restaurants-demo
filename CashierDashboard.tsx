import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  Download,
  Moon,
  Printer,
  QrCode,
  Receipt,
  ShieldCheck,
  Split,
  Sun,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { exportSessionInvoicePdf } from '../utils/exportReports';

export const CashierDashboard: React.FC = () => {
  const {
    restaurant,
    sessions,
    orders,
    offers,
    integrationStatus,
    applySessionAdjustments,
    recordCashOrCardPayment,
    verifyAndCompleteUpiPayment,
    closeTableSession,
    setView,
    goBack,
  } = useRestaurant();

  const [darkMode, setDarkMode] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [mobilePanel, setMobilePanel] = useState<'queue' | 'invoice'>('queue');
  const [discountInput, setDiscountInput] = useState('0');
  const [adjustmentInput, setAdjustmentInput] = useState('0');
  const [upiIdInput, setUpiIdInput] = useState('guest@okaxis');
  const [splitCount, setSplitCount] = useState(2);
  const [paymentMessage, setPaymentMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [verifyingUpi, setVerifyingUpi] = useState(false);

  const sortedSessions = useMemo(
    () =>
      [...sessions].sort((a, b) => {
        if (a.status !== 'Closed' && b.status === 'Closed') return -1;
        if (a.status === 'Closed' && b.status !== 'Closed') return 1;
        return (b.updatedAt || '').localeCompare(a.updatedAt || '');
      }),
    [sessions],
  );

  const activeSession = useMemo(
    () =>
      sortedSessions.find((s) => s.id === selectedSessionId) ||
      sortedSessions.find((s) => s.status !== 'Closed') ||
      sortedSessions[0],
    [sortedSessions, selectedSessionId],
  );

  const activeSessionOrders = useMemo(
    () => (activeSession ? orders.filter((o) => o.sessionId === activeSession.id) : []),
    [orders, activeSession],
  );

  const selectSession = (id: string) => {
    setSelectedSessionId(id);
    const target = sessions.find((s) => s.id === id);
    if (target) {
      setDiscountInput(String(target.discountAmount || 0));
      setAdjustmentInput(String(target.manualAdjustment || 0));
    }
    setPaymentMessage(null);
    setMobilePanel('invoice');
  };

  const handleApplyAdjustment = async () => {
    if (!activeSession) return;
    await applySessionAdjustments(
      activeSession.id,
      Math.max(0, Number(discountInput) || 0),
      Number(adjustmentInput) || 0,
    );
    setPaymentMessage({ ok: true, text: 'Bill adjustments applied and recalculated.' });
  };

  const handleVerifyUpi = async () => {
    if (!activeSession) return;
    setVerifyingUpi(true);
    setPaymentMessage(null);
    const res = await verifyAndCompleteUpiPayment(activeSession.id, upiIdInput);
    setVerifyingUpi(false);
    setPaymentMessage({ ok: res.ok, text: res.message });
  };

  const handleCashCard = async (method: 'Cash' | 'Card (POS)') => {
    if (!activeSession) return;
    await recordCashOrCardPayment(activeSession.id, method);
    setPaymentMessage({
      ok: true,
      text: `${method} payment recorded. Feedback prompt activated for Table ${activeSession.tableNumber}.`,
    });
  };

  const totalCollected = useMemo(
    () =>
      sessions
        .filter((s) => s.paymentStatus === 'Paid')
        .reduce((acc, s) => acc + s.grandTotal, 0),
    [sessions],
  );

  const pendingAmount = useMemo(
    () =>
      sessions
        .filter((s) => s.paymentStatus !== 'Paid' && s.status !== 'Closed')
        .reduce((acc, s) => acc + s.grandTotal, 0),
    [sessions],
  );

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 sm:py-4 space-y-3 no-print">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                onClick={goBack}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900 dark:bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Receipt className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-bold tracking-tight truncate">Accountant &amp; Cashier Desk</h1>
                <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono-tabular truncate">
                  Collected: {restaurant.currencySymbol}{totalCollected.toFixed(0)} · Pending: {restaurant.currencySymbol}{pendingAmount.toFixed(0)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden md:inline-block text-xs px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                {integrationStatus.razorpayConfigured ? 'Razorpay Gateway Active' : 'UPI Demo Simulation Mode'}
              </span>
              <button
                onClick={() => setDarkMode((prev) => !prev)}
                aria-label="Toggle Dark Mode"
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setView('admin')}
                className="px-3 sm:px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
              >
                Admin →
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Pane Toggle */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 lg:hidden">
            <button
              onClick={() => setMobilePanel('queue')}
              className={`py-2 rounded-md text-xs font-semibold cursor-pointer ${
                mobilePanel === 'queue'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Table Bills ({sortedSessions.length})
            </button>
            <button
              onClick={() => setMobilePanel('invoice')}
              className={`py-2 rounded-md text-xs font-semibold cursor-pointer ${
                mobilePanel === 'invoice'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {activeSession ? `Table ${activeSession.tableNumber} Bill` : 'Selected Bill'}
            </button>
          </div>
        </header>

        <main className="max-w-[1360px] mx-auto p-4 sm:p-6 pb-24 grid lg:grid-cols-12 gap-6">
          {/* Active & Recent Table Bills List */}
          <section className={`lg:col-span-5 space-y-3 no-print ${mobilePanel === 'queue' ? 'block' : 'hidden lg:block'}`}>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Table Billing Queue ({sortedSessions.length})
            </h2>
            <div className="space-y-2.5">
              {sortedSessions.map((sess) => {
                const isSelected = activeSession?.id === sess.id;
                const sessOrders = orders.filter((o) => o.sessionId === sess.id);
                const kitchenState = sessOrders[sessOrders.length - 1]?.status || 'Active';
                return (
                  <button
                    key={sess.id}
                    onClick={() => selectSession(sess.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white dark:bg-slate-900 border-slate-900 dark:border-amber-500 shadow-sm'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-base font-bold">
                          Table {sess.tableNumber}
                        </span>
                        <span className="text-xs text-slate-500">
                          · {sess.customerName || 'Walk-in Guest'}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          sess.paymentStatus === 'Paid'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {sess.paymentStatus}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-2 text-xs text-slate-500">
                      <span>
                        {sessOrders.length} round(s) · Kitchen: {kitchenState}
                      </span>
                      <span className="font-mono-tabular text-sm font-bold text-slate-900 dark:text-white">
                        {restaurant.currencySymbol}{sess.grandTotal.toFixed(2)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Detailed Itemized Bill & Settlement Desk */}
          <section className={`lg:col-span-7 ${mobilePanel === 'invoice' ? 'block' : 'hidden lg:block'}`}>
            {activeSession ? (
              <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div>
                    <p className="text-xs font-mono-tabular text-slate-500">
                      Invoice Session #{activeSession.id}
                    </p>
                    <h2 className="text-2xl font-bold mt-0.5">
                      Table {activeSession.tableNumber} — {activeSession.customerName || 'Walk-in Guest'}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Status: {activeSession.status} · Payment: {activeSession.paymentStatus}
                      {activeSession.transactionRef ? ` · Ref: ${activeSession.transactionRef}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 no-print">
                    <button
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print
                    </button>
                    <button
                      onClick={() => exportSessionInvoicePdf(restaurant, activeSession, activeSessionOrders)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-slate-700 text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Download PDF
                    </button>
                  </div>
                </div>

                {/* Itemized Breakdown */}
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                      <tr>
                        <th className="py-2 text-left">Item</th>
                        <th className="py-2 text-left">Round / Status</th>
                        <th className="py-2 text-right">Qty</th>
                        <th className="py-2 text-right">Rate</th>
                        <th className="py-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {activeSessionOrders.flatMap((ord) =>
                        ord.items.map((item, idx) => (
                          <tr key={`${ord.id}-${idx}`}>
                            <td className="py-2.5 pr-3">
                              <div className="font-medium">{item.name}</div>
                              {item.customizations.length > 0 && (
                                <div className="text-[11px] text-slate-500">
                                  {item.customizations.join(', ')}
                                </div>
                              )}
                            </td>
                            <td className="py-2.5 text-xs text-slate-500">
                              #{ord.orderCode} · {ord.status}
                            </td>
                            <td className="py-2.5 text-right font-mono-tabular">{item.quantity}</td>
                            <td className="py-2.5 text-right font-mono-tabular">
                              {restaurant.currencySymbol}{item.unitPrice.toFixed(2)}
                            </td>
                            <td className="py-2.5 text-right font-mono-tabular font-semibold">
                              {restaurant.currencySymbol}{item.lineTotal.toFixed(2)}
                            </td>
                          </tr>
                        )),
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Totals & Adjustments */}
                <div className="grid md:grid-cols-2 gap-6 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="space-y-3 no-print">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Authorized Adjustments & Split Bill
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Discount ({restaurant.currencySymbol})
                        </label>
                        <input
                          type="number"
                          min={0}
                          disabled={activeSession.paymentStatus === 'Paid'}
                          value={discountInput}
                          onChange={(e) => setDiscountInput(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Manual Adjustment (+/-)
                        </label>
                        <input
                          type="number"
                          disabled={activeSession.paymentStatus === 'Paid'}
                          value={adjustmentInput}
                          onChange={(e) => setAdjustmentInput(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent font-mono-tabular text-sm"
                        />
                      </div>
                    </div>
                    {activeSession.paymentStatus !== 'Paid' && (
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={handleApplyAdjustment}
                            className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            Recalculate Bill
                          </button>
                          {offers.filter((of) => of.active).map((of) => (
                            <button
                              key={of.id}
                              type="button"
                              onClick={() => {
                                const amt = Number(((activeSession.subtotal * of.discountPercent) / 100).toFixed(2));
                                setDiscountInput(String(amt));
                                applySessionAdjustments(activeSession.id, amt, Number(adjustmentInput) || 0);
                                setPaymentMessage({ ok: true, text: `Applied ${of.code} (${of.discountPercent}% off: ${restaurant.currencySymbol}${amt}).` });
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-700 dark:text-amber-300 text-[11px] font-mono-tabular font-semibold hover:bg-amber-500/25 cursor-pointer"
                            >
                              Apply {of.code} (-{of.discountPercent}%)
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Split className="w-4 h-4 text-slate-500" />
                        <span>Split Bill Between</span>
                        <input
                          type="number"
                          min={2}
                          max={12}
                          value={splitCount}
                          onChange={(e) => setSplitCount(Math.max(2, Number(e.target.value)))}
                          className="w-12 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular text-center"
                        />
                        <span>guests</span>
                      </div>
                      <span className="font-mono-tabular font-bold">
                        {restaurant.currencySymbol}{(activeSession.grandTotal / splitCount).toFixed(2)} / guest
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl">
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>Subtotal</span>
                      <span className="font-mono-tabular">{restaurant.currencySymbol}{activeSession.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>GST ({restaurant.taxRatePercent}%)</span>
                      <span className="font-mono-tabular">{restaurant.currencySymbol}{activeSession.taxAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>Service Charge ({restaurant.serviceChargePercent}%)</span>
                      <span className="font-mono-tabular">{restaurant.currencySymbol}{(activeSession.serviceChargeAmount || 0).toFixed(2)}</span>
                    </div>
                    {(activeSession.discountAmount || 0) > 0 && (
                      <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                        <span>Discount</span>
                        <span className="font-mono-tabular">- {restaurant.currencySymbol}{activeSession.discountAmount?.toFixed(2)}</span>
                      </div>
                    )}
                    {(activeSession.manualAdjustment || 0) !== 0 && (
                      <div className="flex justify-between text-slate-600 dark:text-slate-300">
                        <span>Manual Adjustment</span>
                        <span className="font-mono-tabular">{restaurant.currencySymbol}{activeSession.manualAdjustment?.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold pt-2 border-t border-slate-200 dark:border-slate-700">
                      <span>Final Amount</span>
                      <span className="font-mono-tabular">
                        {restaurant.currencySymbol}{activeSession.grandTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {paymentMessage && (
                  <div
                    className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2 ${
                      paymentMessage.ok
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                        : 'bg-rose-50 text-rose-800 border border-rose-200'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{paymentMessage.text}</span>
                  </div>
                )}

                {/* Payment Settlement Controls */}
                {activeSession.paymentStatus !== 'Paid' ? (
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4 no-print">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Settlement & Server-Verified UPI
                      </h3>
                      <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                        {integrationStatus.razorpayConfigured
                          ? 'Live Razorpay Verification Active'
                          : 'Simulation Mode: Server verifies demo UPI settlement'}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2.5 items-center">
                      <input
                        value={upiIdInput}
                        onChange={(e) => setUpiIdInput(e.target.value)}
                        placeholder="Customer UPI ID (e.g. name@okaxis)"
                        className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
                      />
                      <button
                        disabled={verifyingUpi}
                        onClick={handleVerifyUpi}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                      >
                        <QrCode className="w-4 h-4" />
                        <span>{verifyingUpi ? 'Verifying with Server...' : 'Verify & Complete UPI'}</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => handleCashCard('Cash')}
                        className="flex-1 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Banknote className="w-4 h-4" /> Record Cash Payment
                      </button>
                      <button
                        onClick={() => handleCashCard('Card (POS)')}
                        className="flex-1 py-2.5 px-4 rounded-lg bg-slate-900 dark:bg-slate-700 hover:opacity-90 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <CreditCard className="w-4 h-4" /> Record Card Payment
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-4 no-print">
                    <div className="flex items-center gap-2.5 text-sm">
                      <ShieldCheck className="w-5 h-5 text-emerald-600" />
                      <div>
                        <p className="font-semibold text-emerald-900 dark:text-emerald-200">
                          Paid via {activeSession.paymentMethod}
                        </p>
                        <p className="text-xs text-emerald-700 dark:text-emerald-400 font-mono-tabular">
                          Ref: {activeSession.transactionRef} · {activeSession.paymentModeLabel}
                        </p>
                      </div>
                    </div>
                    {activeSession.status !== 'Closed' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => closeTableSession(activeSession.id, true)}
                          className="px-3.5 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold cursor-pointer"
                        >
                          Close & Mark Needs Cleaning
                        </button>
                        <button
                          onClick={() => closeTableSession(activeSession.id, false)}
                          className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                        >
                          Close & Release Table
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
                Select a table session to view and settle its itemized bill.
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

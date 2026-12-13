import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  Globe,
  HandPlatter,
  Minus,
  Plus,
  Receipt,
  Search,
  ShoppingBag,
  Star,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { AddonOption, MenuItem, OrderStatus, ServiceCategory } from '../types/restaurant';
import { DishVisual } from './DishVisual';

const ORDER_STAGES: OrderStatus[] = [
  'Order Placed',
  'Order Received',
  'Order Confirmed',
  'Being Prepared',
  'Ready to Serve',
  'Served',
  'Completed',
];

const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Call Waiter',
  'Request Water',
  'Request Extra Plates',
  'Request Cutlery',
  'Request Napkins',
  'Request Assistance',
  'Request Bill',
];

export const CustomerMenuWorkspace: React.FC = () => {
  const {
    restaurant,
    categories,
    menuItems,
    tables,
    activeTableNumber,
    setActiveTableNumber,
    setView,
    goBack,
    cart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    activeTableSession,
    activeTableOrders,
    activeTableServiceRequests,
    placeCustomerOrder,
    sendServiceRequest,
    feedbackPromptSessionId,
    setFeedbackPromptSessionId,
    submitFeedback,
    notifications,
  } = useRestaurant();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [vegOnly, setVegOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc'>('popular');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'menu' | 'tracking'>('menu');

  // Food Detail Modal State
  const [detailItem, setDetailItem] = useState<MenuItem | null>(null);
  const [selectedPortionIdx, setSelectedPortionIdx] = useState(0);
  const [selectedCustomizations, setSelectedCustomizations] = useState<string[]>([]);
  const [selectedAddons, setSelectedAddons] = useState<AddonOption[]>([]);
  const [detailQty, setDetailQty] = useState(1);
  const [detailNotes, setDetailNotes] = useState('');

  // Cart Drawer & Checkout
  const [cartOpen, setCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState(() => {
    try {
      return window.localStorage.getItem('restaurantos_guest_name') || '';
    } catch {
      return '';
    }
  });
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [consentCRM, setConsentCRM] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderToast, setOrderToast] = useState<string | null>(null);

  // Waiter Call Modal
  const [waiterModalOpen, setWaiterModalOpen] = useState(false);
  const [waiterNotes, setWaiterNotes] = useState('');
  const [waiterFeedback, setWaiterFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Post-Payment Feedback Form
  const [fbForm, setFbForm] = useState({
    overallRating: 5,
    foodQuality: 5,
    serviceQuality: 5,
    ambience: 5,
    cleanliness: 5,
    valueForMoney: 5,
    displayName: '',
    isAnonymous: false,
    consentToPublish: true,
    dishHighlight: '',
    comment: '',
  });
  const [fbSubmitted, setFbSubmitted] = useState(false);

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.visible).sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const filteredItems = useMemo(() => {
    let list = menuItems.filter((item) => {
      if (selectedCategory !== 'All' && item.categoryName !== selectedCategory && item.categoryId !== selectedCategory) {
        return false;
      }
      if (vegOnly && !item.isVeg) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          (item.description || '').toLowerCase().includes(q) ||
          (item.categoryName || '').toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    else {
      list = [...list].sort((a, b) => Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller)));
    }
    return list;
  }, [menuItems, selectedCategory, vegOnly, searchQuery, sortBy]);

  const bestsellers = useMemo(
    () => menuItems.filter((m) => m.isBestseller && m.available).slice(0, 4),
    [menuItems],
  );

  const openDetailModal = (item: MenuItem) => {
    setDetailItem(item);
    setSelectedPortionIdx(0);
    setSelectedCustomizations([]);
    setSelectedAddons([]);
    setDetailQty(1);
    setDetailNotes('');
  };

  const handleConfirmAddToCart = () => {
    if (!detailItem) return;
    const portion = detailItem.portions?.[selectedPortionIdx];
    const portionDelta = portion ? portion.priceDelta : 0;
    const portionLabel = portion ? portion.label : 'Standard';
    const keyParts = [
      detailItem.id,
      portionLabel,
      [...selectedCustomizations].sort().join(','),
      selectedAddons.map((a) => a.label).sort().join(','),
      detailNotes.trim(),
    ];
    addToCart({
      cartItemId: keyParts.join('|'),
      menuItemId: detailItem.id,
      name: detailItem.name,
      basePrice: detailItem.price,
      portionLabel,
      portionDelta,
      customizations: selectedCustomizations,
      addons: selectedAddons,
      quantity: detailQty,
      specialInstructions: detailNotes.trim(),
      isVeg: detailItem.isVeg,
      prepTimeMinutes: detailItem.prepTimeMinutes,
    });
    setDetailItem(null);
    setOrderToast(`Added ${detailItem.name} × ${detailQty} to Table ${activeTableNumber} cart.`);
    setTimeout(() => setOrderToast(null), 3000);
  };

  const handleQuickAdd = (item: MenuItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!item.available) return;
    addToCart({
      cartItemId: `${item.id}|Standard|||`,
      menuItemId: item.id,
      name: item.name,
      basePrice: item.price,
      portionLabel: 'Standard',
      portionDelta: 0,
      customizations: [],
      addons: [],
      quantity: 1,
      specialInstructions: '',
      isVeg: item.isVeg,
      prepTimeMinutes: item.prepTimeMinutes,
    });
    setOrderToast(`Added ${item.name} to cart.`);
    setTimeout(() => setOrderToast(null), 2500);
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, i) => sum + (i.basePrice + i.portionDelta + i.addons.reduce((a, b) => a + b.price, 0)) * i.quantity,
    0,
  );
  const cartTax = Number(((cartSubtotal * restaurant.taxRatePercent) / 100).toFixed(2));
  const cartService = Number(((cartSubtotal * restaurant.serviceChargePercent) / 100).toFixed(2));
  const cartGrandTotal = Number((cartSubtotal + cartTax + cartService).toFixed(2));

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setPlacingOrder(true);
    try {
      if (customerName.trim()) {
        try {
          window.localStorage.setItem('restaurantos_guest_name', customerName.trim());
        } catch {
          // ignore storage restrictions
        }
      }
      const order = await placeCustomerOrder(customerName, customerPhone, orderNotes, consentCRM);
      setCartOpen(false);
      setActiveTab('tracking');
      setOrderNotes('');
      setOrderToast(`Order #${order.orderCode} placed for Table ${activeTableNumber}!`);
      setTimeout(() => setOrderToast(null), 4000);
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleServiceCall = async (cat: ServiceCategory) => {
    const res = await sendServiceRequest(activeTableNumber, cat, waiterNotes);
    setWaiterFeedback({ ok: res.ok, msg: res.message });
    if (res.ok) setWaiterNotes('');
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitFeedback({
      orderId: activeTableOrders[0]?.id,
      tableNumber: activeTableNumber,
      displayName: fbForm.isAnonymous ? 'Anonymous Guest' : fbForm.displayName.trim() || activeTableSession?.customerName || 'Table Guest',
      isAnonymous: fbForm.isAnonymous,
      consentToPublish: fbForm.consentToPublish,
      overallRating: fbForm.overallRating,
      foodQuality: fbForm.foodQuality,
      serviceQuality: fbForm.serviceQuality,
      ambience: fbForm.ambience,
      cleanliness: fbForm.cleanliness,
      valueForMoney: fbForm.valueForMoney,
      dishHighlight: fbForm.dishHighlight,
      comment: fbForm.comment,
    });
    setFbSubmitted(true);
    setTimeout(() => {
      setFbSubmitted(false);
      setFeedbackPromptSessionId(null);
    }, 2200);
  };

  const customerNotifications = useMemo(
    () =>
      notifications
        .filter((n) => n.tableNumber === activeTableNumber || n.targetRole === 'customer')
        .slice(0, 5),
    [notifications, activeTableNumber],
  );

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#171717] pb-28">
      {/* Compact QR Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E9E0D3]">
        <div className="max-w-[1200px] mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={goBack}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#171717] px-2.5 py-1.5 rounded-lg border border-[#E9E0D3] hover:bg-[#F8F5EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              onClick={() => setView('website')}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-[#171717] px-2.5 py-1.5 rounded-lg border border-[#E9E0D3] hover:bg-[#F8F5EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#8E6F3E]" />
              <span>Website</span>
            </button>
            <div className="hidden md:block truncate">
              <span className="font-display text-xl font-semibold text-[#171717]">
                {restaurant.name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Table Selector for QR Session */}
            <div className="flex items-center gap-1 bg-[#F8F5EF] border border-[#E9E0D3] rounded-lg px-2 py-1.5">
              <span className="text-[11px] font-medium text-neutral-500">Tbl</span>
              <select
                aria-label="Select Table"
                value={activeTableNumber}
                onChange={(e) => setActiveTableNumber(e.target.value)}
                className="font-mono-tabular text-xs font-bold text-[#171717] bg-transparent focus:outline-none cursor-pointer"
              >
                {tables.map((t) => (
                  <option key={t.id} value={t.tableNumber}>
                    {t.tableNumber} ({t.zone})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-lg bg-[#171717] text-white text-xs font-semibold hover:bg-[#2C2C2C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#C7A56B]" />
              <span>Cart</span>
              <span className="font-mono-tabular bg-[#C7A56B] text-[#171717] px-1.5 py-0.5 rounded text-[11px] font-bold">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex items-center justify-between border-t border-[#E9E0D3]/60 py-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('menu')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'menu'
                  ? 'bg-[#171717] text-white'
                  : 'text-neutral-600 hover:bg-[#F8F5EF]'
              }`}
            >
              Digital Menu
            </button>
            <button
              onClick={() => setActiveTab('tracking')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'tracking'
                  ? 'bg-[#171717] text-white'
                  : 'text-neutral-600 hover:bg-[#F8F5EF]'
              }`}
            >
              <span>Live Order & Bill</span>
              {activeTableOrders.length > 0 && (
                <span className="font-mono-tabular text-[11px] opacity-80">
                  ({activeTableOrders.length})
                </span>
              )}
            </button>
          </div>

          {activeTableSession && (
            <div className="text-xs text-neutral-600 hidden sm:flex items-center gap-2">
              <span>Running Bill:</span>
              <span className="font-mono-tabular font-semibold text-[#171717]">
                {restaurant.currencySymbol}{activeTableSession.grandTotal.toFixed(2)}
              </span>
              <span className="text-neutral-400">·</span>
              <span>{activeTableSession.paymentStatus}</span>
            </div>
          )}
        </div>
      </header>

      {orderToast && (
        <div className="fixed top-28 right-4 z-50 bg-[#171717] text-white px-4 py-3 rounded-xl shadow-lg border border-[#C7A56B]/40 flex items-center gap-2.5 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 text-[#C7A56B]" />
          <span>{orderToast}</span>
        </div>
      )}

      {activeTab === 'menu' ? (
        <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-8">
          {/* Bestsellers Carousel Strip */}
          {selectedCategory === 'All' && !searchQuery && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold text-[#171717]">
                  House Bestsellers for Table {activeTableNumber}
                </h2>
                <span className="text-xs text-neutral-500">
                  Tap any dish to customize
                </span>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {bestsellers.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => openDetailModal(item)}
                    className="group rounded-xl bg-white border border-[#E9E0D3] overflow-hidden cursor-pointer hover:shadow-md transition-all"
                  >
                    <DishVisual
                      name={item.name}
                      category={item.categoryName}
                      imageUrl={item.imageUrl}
                      isVeg={item.isVeg}
                      className="w-full h-36"
                    />
                    <div className="p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-neutral-500">
                        <span>{item.isVeg ? 'Veg' : 'Non-Veg'} · {item.prepTimeMinutes}m</span>
                        <span className="inline-flex items-center gap-0.5 text-[#8E6F3E] font-medium">
                          <Star className="w-3 h-3 fill-current" /> {item.rating || 4.8}
                        </span>
                      </div>
                      <h3 className="font-semibold text-sm text-[#171717] truncate">{item.name}</h3>
                      <div className="flex items-center justify-between pt-1">
                        <span className="font-mono-tabular text-sm font-semibold">
                          {restaurant.currencySymbol}{item.price}
                        </span>
                        <button
                          onClick={(e) => handleQuickAdd(item, e)}
                          className="px-3 py-1 rounded-md bg-[#F8F5EF] border border-[#E9E0D3] text-xs font-semibold text-[#171717] hover:bg-[#171717] hover:text-white transition-colors cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Search, Dietary & Category Filter Controls */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Paneer Tikka, Dal Makhani, Risotto..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#E9E0D3] text-sm focus:outline-none focus:border-[#171717]"
                />
              </div>

              <button
                onClick={() => setVegOnly((prev) => !prev)}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  vegOnly
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-neutral-700 border-[#E9E0D3] hover:border-[#171717]'
                }`}
              >
                {vegOnly ? 'Veg Only: On' : 'Veg Only'}
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E9E0D3] text-xs font-medium focus:outline-none cursor-pointer"
              >
                <option value="popular">Sort: Popular First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setSelectedCategory('All')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === 'All'
                    ? 'bg-[#171717] text-white'
                    : 'bg-white text-neutral-700 border border-[#E9E0D3] hover:border-[#171717]'
                }`}
              >
                All ({menuItems.length})
              </button>
              {visibleCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selectedCategory === cat.name
                      ? 'bg-[#171717] text-white'
                      : 'bg-white text-neutral-700 border border-[#E9E0D3] hover:border-[#171717]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </section>

          {/* Menu Grid */}
          <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => openDetailModal(item)}
                className={`group rounded-xl bg-white border border-[#E9E0D3] overflow-hidden flex flex-col justify-between transition-all cursor-pointer ${
                  item.available ? 'hover:shadow-md hover:-translate-y-0.5' : 'opacity-65'
                }`}
              >
                <DishVisual
                  name={item.name}
                  category={item.categoryName}
                  imageUrl={item.imageUrl}
                  isVeg={item.isVeg}
                  className="w-full h-44"
                />
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs text-neutral-500 mb-1">
                      <span>
                        {item.categoryName} · {item.isVeg ? 'Veg' : 'Non-Veg'} · {item.prepTimeMinutes} min
                      </span>
                      {item.rating && (
                        <span className="inline-flex items-center gap-0.5 text-[#8E6F3E] font-medium">
                          <Star className="w-3.5 h-3.5 fill-current" /> {item.rating}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#171717]">
                      {item.name}
                    </h3>
                    <p className="text-xs text-neutral-600 line-clamp-2 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#E9E0D3]/70">
                    <div>
                      <span className="font-mono-tabular text-base font-bold text-[#171717]">
                        {restaurant.currencySymbol}{item.price}
                      </span>
                      {item.isBestseller && (
                        <span className="ml-2 text-[11px] font-medium text-[#8E6F3E]">
                          · Bestseller
                        </span>
                      )}
                    </div>

                    {item.available ? (
                      <button
                        onClick={(e) => handleQuickAdd(item, e)}
                        className="px-4 py-2 rounded-lg bg-[#171717] text-white text-xs font-semibold hover:bg-[#2C2C2C] transition-colors cursor-pointer"
                      >
                        Add +
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-neutral-500">
                        Currently Unavailable
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </section>
        </main>
      ) : (
        /* Live Order Tracking & Table Bill */
        <main className="max-w-[1000px] mx-auto px-4 sm:px-6 py-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#8E6F3E] font-semibold">
                Live Table Session · Table {activeTableNumber}
              </p>
              <h1 className="font-display text-3xl font-semibold text-[#171717]">
                Order Status & Running Bill
              </h1>
            </div>
            <button
              onClick={() => setActiveTab('menu')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#171717] text-white text-xs font-semibold hover:bg-[#2C2C2C] cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#C7A56B]" />
              <span>Add More Items to Table</span>
            </button>
          </div>

          {/* Live Notifications Feed for Customer */}
          {customerNotifications.length > 0 && (
            <div className="p-4 rounded-xl bg-white border border-[#E9E0D3] space-y-2">
              <p className="text-xs font-semibold text-[#8E6F3E] flex items-center gap-1.5">
                <BellRing className="w-3.5 h-3.5" /> Live Table Updates
              </p>
              <div className="space-y-1.5">
                {customerNotifications.slice(0, 3).map((n) => (
                  <div key={n.id} className="text-xs text-neutral-700 flex items-center justify-between gap-4">
                    <span>
                      <strong className="text-[#171717]">{n.title}:</strong> {n.message}
                    </span>
                    <span className="text-[11px] text-neutral-400 font-mono-tabular shrink-0">
                      {n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-neutral-400">
                Real-time in-app alerts active. External SMS/WhatsApp delivery is not configured in Demo Mode.
              </p>
            </div>
          )}

          {activeTableOrders.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white border border-[#E9E0D3] text-center space-y-3">
              <Utensils className="w-8 h-8 text-[#C7A56B] mx-auto" />
              <h3 className="font-display text-2xl font-semibold">No Active Orders for Table {activeTableNumber}</h3>
              <p className="text-sm text-neutral-600 max-w-md mx-auto">
                Browse the digital menu to add Paneer Tikka, Butter Naan, Dal Makhani, or any chef specialty to your table order.
              </p>
              <button
                onClick={() => setActiveTab('menu')}
                className="px-5 py-2.5 rounded-lg bg-[#171717] text-white text-xs font-semibold cursor-pointer"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {activeTableOrders.map((order) => {
                const currentStageIdx = Math.max(0, ORDER_STAGES.indexOf(order.status));
                return (
                  <div key={order.id} className="p-6 rounded-2xl bg-white border border-[#E9E0D3] space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-neutral-500">
                          <span className="font-mono-tabular font-semibold text-[#171717]">
                            Order #{order.orderCode}
                          </span>
                          <span>·</span>
                          <span>Table #{order.tableNumber}</span>
                          <span>·</span>
                          <span>Round {order.roundNumber || 1}</span>
                        </div>
                        <h3 className="font-display text-2xl font-semibold text-[#171717] mt-1">
                          Status: {order.status}
                        </h3>
                      </div>
                      <div className="text-right">
                        <div className="inline-flex items-center gap-1.5 text-xs text-[#8E6F3E] font-medium">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Est. Prep: {order.estimatedPrepMinutes || 20} minutes</span>
                        </div>
                        <div className="font-mono-tabular text-sm font-semibold text-[#171717] mt-1">
                          Round Total: {restaurant.currencySymbol}{order.grandTotal.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    {/* 7-Step Real-Time Progress Bar */}
                    <div className="grid grid-cols-7 gap-1.5 pt-1">
                      {ORDER_STAGES.map((stage, idx) => {
                        const completed = idx <= currentStageIdx;
                        return (
                          <div key={stage} className="space-y-1.5">
                            <div
                              className={`h-2 rounded-full transition-colors ${
                                completed ? 'bg-[#C7A56B]' : 'bg-[#E9E0D3]'
                              }`}
                            />
                            <p
                              className={`text-[10px] leading-tight ${
                                idx === currentStageIdx
                                  ? 'font-bold text-[#171717]'
                                  : completed
                                  ? 'text-neutral-700'
                                  : 'text-neutral-400'
                              }`}
                            >
                              {stage}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="border-t border-[#E9E0D3] pt-4 space-y-2">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex items-center justify-between text-sm">
                          <div>
                            <span className="font-medium text-[#171717]">
                              {item.name} × {item.quantity}
                            </span>
                            {item.customizations.length > 0 && (
                              <span className="text-xs text-neutral-500 ml-2">
                                ({item.customizations.join(', ')})
                              </span>
                            )}
                            {item.served && (
                              <span className="ml-2 text-[11px] text-emerald-700 font-medium">
                                · Served
                              </span>
                            )}
                          </div>
                          <span className="font-mono-tabular text-neutral-700">
                            {restaurant.currencySymbol}{item.lineTotal.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* Cumulative Table Bill Summary */}
              {activeTableSession && (
                <div className="p-6 rounded-2xl bg-[#171717] text-white space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-2xl">
                      Table {activeTableNumber} Cumulative Bill
                    </h3>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded bg-white/10 text-[#C7A56B]">
                      {activeTableSession.paymentStatus}
                    </span>
                  </div>
                  <div className="space-y-1.5 text-sm text-[#E9E0D3] border-t border-white/10 pt-3">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-mono-tabular">{restaurant.currencySymbol}{activeTableSession.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>GST ({restaurant.taxRatePercent}%)</span>
                      <span className="font-mono-tabular">{restaurant.currencySymbol}{activeTableSession.taxAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Service Charge ({restaurant.serviceChargePercent}%)</span>
                      <span className="font-mono-tabular">{restaurant.currencySymbol}{(activeTableSession.serviceChargeAmount || 0).toFixed(2)}</span>
                    </div>
                    {(activeTableSession.discountAmount || 0) > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Discount</span>
                        <span className="font-mono-tabular">- {restaurant.currencySymbol}{activeTableSession.discountAmount?.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-semibold text-white pt-2 border-t border-white/15">
                      <span>Grand Total</span>
                      <span className="font-mono-tabular text-[#C7A56B]">
                        {restaurant.currencySymbol}{activeTableSession.grandTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <button
                      onClick={() => handleServiceCall('Request Bill')}
                      className="px-4 py-2 rounded-lg bg-[#C7A56B] text-[#171717] text-xs font-semibold hover:brightness-105 cursor-pointer"
                    >
                      Request Bill at Table
                    </button>
                    {activeTableSession.paymentStatus === 'Paid' && (
                      <button
                        onClick={() => setFeedbackPromptSessionId(activeTableSession.id)}
                        className="px-4 py-2 rounded-lg border border-white/30 text-white text-xs font-semibold hover:bg-white/10 cursor-pointer"
                      >
                        Share Dining Feedback
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Active Waiter Service Requests */}
          {activeTableServiceRequests.length > 0 && (
            <div className="p-5 rounded-xl bg-white border border-[#E9E0D3] space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Active Table Service Requests
              </h4>
              {activeTableServiceRequests.map((req) => (
                <div key={req.id} className="flex items-center justify-between text-sm">
                  <span>{req.category}</span>
                  <span className="text-xs font-semibold text-[#8E6F3E]">{req.status}</span>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* Floating Call Waiter Button (Kept clear of Demo Switcher on mobile) */}
      <button
        onClick={() => {
          setWaiterFeedback(null);
          setWaiterModalOpen(true);
        }}
        className="fixed bottom-16 right-4 sm:bottom-5 sm:right-5 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#171717] text-white text-xs font-semibold shadow-xl border border-[#C7A56B]/50 hover:bg-[#2C2C2C] transition-all cursor-pointer"
      >
        <HandPlatter className="w-4 h-4 text-[#C7A56B]" />
        <span>Call Waiter</span>
      </button>

      {/* Food Detail & Customization Modal */}
      {detailItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#E9E0D3]">
            <div className="relative">
              <DishVisual
                name={detailItem.name}
                category={detailItem.categoryName}
                imageUrl={detailItem.imageUrl}
                isVeg={detailItem.isVeg}
                className="w-full h-56"
              />
              <button
                onClick={() => setDetailItem(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-[#171717] shadow hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <div className="text-xs text-neutral-500">
                  {detailItem.categoryName} · {detailItem.isVeg ? 'Veg' : 'Non-Veg'} · Est. {detailItem.prepTimeMinutes} min
                </div>
                <div className="flex items-start justify-between gap-4 mt-1">
                  <h3 className="font-display text-2xl font-semibold text-[#171717]">
                    {detailItem.name}
                  </h3>
                  <span className="font-mono-tabular text-xl font-bold text-[#171717]">
                    {restaurant.currencySymbol}{detailItem.price}
                  </span>
                </div>
                <p className="text-sm text-neutral-600 mt-1.5">{detailItem.description}</p>
              </div>

              {detailItem.portions && detailItem.portions.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Portion Size
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {detailItem.portions.map((p, idx) => (
                      <button
                        key={p.label}
                        onClick={() => setSelectedPortionIdx(idx)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                          selectedPortionIdx === idx
                            ? 'bg-[#171717] text-white border-[#171717]'
                            : 'bg-[#F8F5EF] text-neutral-700 border-[#E9E0D3]'
                        }`}
                      >
                        {p.label} {p.priceDelta > 0 ? `(+${restaurant.currencySymbol}${p.priceDelta})` : ''}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {detailItem.customizations && detailItem.customizations.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Customizations
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {detailItem.customizations.map((cust) => {
                      const active = selectedCustomizations.includes(cust);
                      return (
                        <button
                          key={cust}
                          onClick={() =>
                            setSelectedCustomizations((prev) =>
                              active ? prev.filter((c) => c !== cust) : [...prev, cust],
                            )
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5 cursor-pointer ${
                            active
                              ? 'bg-[#C7A56B]/20 border-[#C7A56B] text-[#171717]'
                              : 'bg-white border-[#E9E0D3] text-neutral-600'
                          }`}
                        >
                          {active && <Check className="w-3 h-3" />}
                          <span>{cust}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {detailItem.addons && detailItem.addons.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Extra Add-ons
                  </p>
                  <div className="space-y-1.5">
                    {detailItem.addons.map((addon) => {
                      const checked = selectedAddons.some((a) => a.label === addon.label);
                      return (
                        <label
                          key={addon.label}
                          className="flex items-center justify-between p-2.5 rounded-lg border border-[#E9E0D3] cursor-pointer hover:bg-[#F8F5EF]"
                        >
                          <div className="flex items-center gap-2 text-xs font-medium">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setSelectedAddons((prev) =>
                                  checked
                                    ? prev.filter((a) => a.label !== addon.label)
                                    : [...prev, addon],
                                )
                              }
                            />
                            <span>{addon.label}</span>
                          </div>
                          <span className="font-mono-tabular text-xs font-semibold">
                            +{restaurant.currencySymbol}{addon.price}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                  Special Kitchen Instructions
                </label>
                <input
                  value={detailNotes}
                  onChange={(e) => setDetailNotes(e.target.value)}
                  placeholder="e.g., Serve piping hot, nut allergy note..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E0D3] text-sm focus:outline-none focus:border-[#171717]"
                />
              </div>

              <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#E9E0D3]">
                <div className="flex items-center gap-2 border border-[#E9E0D3] rounded-lg px-2 py-1">
                  <button
                    onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                    className="p-1.5 hover:bg-neutral-100 rounded cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono-tabular w-6 text-center text-sm font-semibold">
                    {detailQty}
                  </span>
                  <button
                    onClick={() => setDetailQty((q) => q + 1)}
                    className="p-1.5 hover:bg-neutral-100 rounded cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  disabled={!detailItem.available}
                  onClick={handleConfirmAddToCart}
                  className="flex-1 py-3 rounded-xl bg-[#171717] text-white text-sm font-semibold hover:bg-[#2C2C2C] disabled:opacity-50 cursor-pointer"
                >
                  Add to Order · {restaurant.currencySymbol}
                  {(
                    (detailItem.price +
                      (detailItem.portions?.[selectedPortionIdx]?.priceDelta || 0) +
                      selectedAddons.reduce((a, b) => a + b.price, 0)) *
                    detailQty
                  ).toFixed(0)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Dynamic Cart & Order Summary Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col justify-between shadow-2xl">
            <div className="p-5 border-b border-[#E9E0D3] flex items-center justify-between">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#171717]">
                  Table {activeTableNumber} Cart
                </h3>
                <p className="text-xs text-neutral-500">
                  {activeTableSession && activeTableSession.paymentStatus !== 'Paid'
                    ? 'Will append as a new round to your active table bill.'
                    : 'No account required — orders go straight to the kitchen.'}
                </p>
              </div>
              <button onClick={() => setCartOpen(false)} className="p-2 hover:bg-neutral-100 rounded-lg cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <ShoppingBag className="w-10 h-10 text-neutral-300 mx-auto" />
                  <p className="text-sm text-neutral-500">Your table cart is empty.</p>
                </div>
              ) : (
                <>
                  {cart.map((item) => {
                    const unit =
                      item.basePrice + item.portionDelta + item.addons.reduce((a, b) => a + b.price, 0);
                    return (
                      <div key={item.cartItemId} className="p-3.5 rounded-xl bg-[#F8F5EF] border border-[#E9E0D3] space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-[#171717]">{item.name}</p>
                            {item.portionLabel && item.portionLabel !== 'Standard' && (
                              <p className="text-[11px] text-neutral-500">{item.portionLabel}</p>
                            )}
                            {item.customizations.length > 0 && (
                              <p className="text-[11px] text-[#8E6F3E]">
                                {item.customizations.join(', ')}
                              </p>
                            )}
                            {item.addons.length > 0 && (
                              <p className="text-[11px] text-neutral-600">
                                + {item.addons.map((a) => a.label).join(', ')}
                              </p>
                            )}
                          </div>
                          <button
                            onClick={() => removeFromCart(item.cartItemId)}
                            className="p-1 text-neutral-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-2 bg-white border border-[#E9E0D3] rounded-lg px-2 py-0.5">
                            <button
                              onClick={() => updateCartQuantity(item.cartItemId, -1)}
                              className="p-1 hover:text-[#171717] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono-tabular text-xs font-bold w-5 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartQuantity(item.cartItemId, 1)}
                              className="p-1 hover:text-[#171717] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="font-mono-tabular text-sm font-semibold">
                            {restaurant.currencySymbol}{(unit * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  <div className="pt-2 space-y-3 border-t border-[#E9E0D3]">
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      Guest Details &amp; Username
                    </p>
                    <input
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your Name / Username (e.g. Ajay) — syncs order history"
                      className="w-full px-3 py-2 rounded-lg border border-[#E9E0D3] text-sm"
                    />
                    <input
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Phone for order updates & rewards (optional)"
                      className="w-full px-3 py-2 rounded-lg border border-[#E9E0D3] text-sm"
                    />
                    <input
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="Overall order notes for kitchen..."
                      className="w-full px-3 py-2 rounded-lg border border-[#E9E0D3] text-sm"
                    />
                    <label className="flex items-start gap-2 text-xs text-neutral-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consentCRM}
                        onChange={(e) => setConsentCRM(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>Save my visit preferences with consent for faster reservations & loyalty perks.</span>
                    </label>
                  </div>
                </>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-[#E9E0D3] bg-[#F8F5EF] space-y-3">
                <div className="space-y-1 text-xs text-neutral-600">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-mono-tabular">{restaurant.currencySymbol}{cartSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST ({restaurant.taxRatePercent}%)</span>
                    <span className="font-mono-tabular">{restaurant.currencySymbol}{cartTax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Service Charge ({restaurant.serviceChargePercent}%)</span>
                    <span className="font-mono-tabular">{restaurant.currencySymbol}{cartService.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#171717] pt-1.5 border-t border-[#E9E0D3]">
                    <span>Total to Place</span>
                    <span className="font-mono-tabular">{restaurant.currencySymbol}{cartGrandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  disabled={placingOrder}
                  onClick={handlePlaceOrder}
                  className="w-full py-3.5 rounded-xl bg-[#171717] text-white text-sm font-semibold hover:bg-[#2C2C2C] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {placingOrder ? 'Sending to Kitchen...' : `Place Order for Table ${activeTableNumber}`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Call Waiter Modal */}
      {waiterModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-[#E9E0D3]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#171717]">
                  Table {activeTableNumber} Assistance
                </h3>
                <p className="text-xs text-neutral-500">
                  Sent directly to your assigned waiter in real time.
                </p>
              </div>
              <button onClick={() => setWaiterModalOpen(false)} className="p-2 hover:bg-neutral-100 rounded-lg cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              value={waiterNotes}
              onChange={(e) => setWaiterNotes(e.target.value)}
              placeholder="Optional note (e.g. chilled water, kids spoon)..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E0D3] text-sm"
            />

            <div className="grid grid-cols-2 gap-2.5">
              {SERVICE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleServiceCall(cat)}
                  className="p-3 rounded-xl border border-[#E9E0D3] bg-[#F8F5EF] hover:border-[#171717] text-xs font-semibold text-left text-[#171717] transition-colors cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>

            {waiterFeedback && (
              <div
                className={`p-3 rounded-lg text-xs ${
                  waiterFeedback.ok
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : 'bg-amber-50 text-amber-900 border border-amber-200'
                }`}
              >
                {waiterFeedback.msg}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Post-Payment Feedback Modal */}
      {feedbackPromptSessionId && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl border border-[#E9E0D3]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#8E6F3E] font-semibold">
                  Payment Completed · Table {activeTableNumber}
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#171717]">
                  How Was Your Dining Experience?
                </h3>
              </div>
              <button
                onClick={() => setFeedbackPromptSessionId(null)}
                className="p-2 hover:bg-neutral-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {fbSubmitted ? (
              <div className="py-10 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <p className="font-display text-2xl font-semibold">Thank You for Your Feedback</p>
                <p className="text-sm text-neutral-600">
                  Your review has been saved for the Restaurant Owner&apos;s moderation queue.
                </p>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-600 mb-1.5">
                    Overall Experience (1–5 Stars)
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        type="button"
                        key={n}
                        onClick={() => setFbForm({ ...fbForm, overallRating: n })}
                        className={`p-2 rounded-lg border cursor-pointer ${
                          n <= fbForm.overallRating
                            ? 'bg-[#C7A56B]/20 border-[#C7A56B] text-[#8E6F3E]'
                            : 'border-[#E9E0D3] text-neutral-300'
                        }`}
                      >
                        <Star className="w-5 h-5 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  {(
                    [
                      ['foodQuality', 'Food Quality'],
                      ['serviceQuality', 'Service Quality'],
                      ['ambience', 'Ambience'],
                      ['cleanliness', 'Cleanliness'],
                      ['valueForMoney', 'Value for Money'],
                    ] as const
                  ).map(([key, label]) => (
                    <div key={key}>
                      <label className="block text-neutral-600 mb-1">{label}</label>
                      <select
                        value={fbForm[key]}
                        onChange={(e) => setFbForm({ ...fbForm, [key]: Number(e.target.value) })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#E9E0D3] font-mono-tabular"
                      >
                        {[5, 4, 3, 2, 1].map((v) => (
                          <option key={v} value={v}>{v} / 5</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    disabled={fbForm.isAnonymous}
                    value={fbForm.displayName}
                    onChange={(e) => setFbForm({ ...fbForm, displayName: e.target.value })}
                    placeholder="Display Name (optional)"
                    className="w-full px-3 py-2 rounded-lg border border-[#E9E0D3] text-sm disabled:opacity-50"
                  />
                  <input
                    value={fbForm.dishHighlight}
                    onChange={(e) => setFbForm({ ...fbForm, dishHighlight: e.target.value })}
                    placeholder="Favourite Dish (e.g. Paneer Tikka)"
                    className="w-full px-3 py-2 rounded-lg border border-[#E9E0D3] text-sm"
                  />
                </div>

                <textarea
                  rows={3}
                  value={fbForm.comment}
                  onChange={(e) => setFbForm({ ...fbForm, comment: e.target.value })}
                  placeholder="Tell us what stood out tonight..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E0D3] text-sm"
                />

                <div className="space-y-2 text-xs text-neutral-600">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={fbForm.isAnonymous}
                      onChange={(e) => setFbForm({ ...fbForm, isAnonymous: e.target.checked })}
                    />
                    <span>Submit anonymously</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={fbForm.consentToPublish}
                      onChange={(e) => setFbForm({ ...fbForm, consentToPublish: e.target.checked })}
                    />
                    <span>I consent to publish my display name & review after moderation (private contact details are never shared).</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#171717] text-white text-sm font-semibold hover:bg-[#2C2C2C] cursor-pointer"
                >
                  Submit Feedback
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

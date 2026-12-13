import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEMO_CATEGORIES,
  DEMO_CUSTOMERS,
  DEMO_FEEDBACK,
  DEMO_GALLERY,
  DEMO_MENU_ITEMS,
  DEMO_NOTIFICATIONS,
  DEMO_OFFERS,
  DEMO_ORDERS,
  DEMO_RESERVATIONS,
  DEMO_RESTAURANT,
  DEMO_RESTAURANT_ID,
  DEMO_SERVICE_REQUESTS,
  DEMO_SESSIONS,
  DEMO_TABLES,
} from '../data/demoSeedData';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  testFirestoreConnection,
} from '../lib/firebase';
import {
  CartItem,
  CustomerCRM,
  Feedback,
  GalleryMedia,
  MenuCategory,
  MenuItem,
  NotificationItem,
  Offer,
  Order,
  OrderItem,
  OrderStatus,
  Reservation,
  ReservationStatus,
  Restaurant,
  RestaurantTable,
  ServiceCategory,
  ServiceRequest,
  ServiceStatus,
  StaffAccount,
  TableSession,
  WorkspaceView,
} from '../types/restaurant';

export type DemoRole = 'customer' | 'kitchen' | 'waiter' | 'cashier' | 'owner';

interface IntegrationStatus {
  razorpayConfigured: boolean;
  googleMapsConfigured: boolean;
  smsWhatsappConfigured: boolean;
  pushConfigured: boolean;
  demoPasscodeConfigured: boolean;
}

interface RestaurantContextValue {
  view: WorkspaceView;
  setView: (view: WorkspaceView, opts?: { tableNumber?: string }) => void;
  canGoBack: boolean;
  goBack: () => void;
  customerLookupQuery: string;
  setCustomerLookupQuery: (query: string) => void;
  demoMode: boolean;
  demoRole: DemoRole;
  setDemoRole: (role: DemoRole) => void;
  user: User | null;
  authReady: boolean;
  isStaffAuthenticated: boolean;
  isOwnerAuthenticated: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  loading: boolean;
  seeding: boolean;
  resetDemoData: () => Promise<void>;
  integrationStatus: IntegrationStatus;

  // Data
  restaurant: Restaurant;
  categories: MenuCategory[];
  menuItems: MenuItem[];
  tables: RestaurantTable[];
  sessions: TableSession[];
  orders: Order[];
  serviceRequests: ServiceRequest[];
  reservations: Reservation[];
  feedbackList: Feedback[];
  notifications: NotificationItem[];
  gallery: GalleryMedia[];
  offers: Offer[];
  customers: CustomerCRM[];
  staffAccounts: StaffAccount[];

  // Active Customer Table & Cart
  activeTableNumber: string;
  setActiveTableNumber: (tableNum: string) => void;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  activeTableSession: TableSession | undefined;
  activeTableOrders: Order[];
  activeTableServiceRequests: ServiceRequest[];
  feedbackPromptSessionId: string | null;
  setFeedbackPromptSessionId: (id: string | null) => void;

  // Operations
  placeCustomerOrder: (customerName: string, customerPhone: string, notes: string, consentCRM: boolean) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  toggleOrderItemServed: (orderId: string, itemIndex: number) => Promise<void>;
  sendServiceRequest: (tableNumber: string, category: ServiceCategory, notes?: string) => Promise<{ ok: boolean; message: string }>;
  updateServiceRequestStatus: (requestId: string, status: ServiceStatus) => Promise<void>;
  updateTableStatus: (tableId: string, status: RestaurantTable['status']) => Promise<void>;
  toggleTableQrActive: (tableId: string, active: boolean) => Promise<void>;
  regenerateTableQrToken: (tableId: string) => Promise<void>;
  addTable: (table: Omit<RestaurantTable, 'id' | 'restaurantId' | 'qrToken' | 'isDemo'>) => Promise<void>;

  // Billing & Payment
  applySessionAdjustments: (sessionId: string, discountAmount: number, manualAdjustment: number) => Promise<void>;
  recordCashOrCardPayment: (sessionId: string, method: 'Cash' | 'Card (POS)') => Promise<void>;
  verifyAndCompleteUpiPayment: (sessionId: string, upiId: string) => Promise<{ ok: boolean; message: string; ref?: string }>;
  closeTableSession: (sessionId: string, markNeedsCleaning: boolean) => Promise<void>;

  // Reservations
  createReservation: (payload: Omit<Reservation, 'id' | 'reservationCode' | 'restaurantId' | 'status' | 'isDemo' | 'createdAt'>) => Promise<{ ok: boolean; reservation?: Reservation; error?: string }>;
  updateReservationStatus: (id: string, status: ReservationStatus, assignedTableId?: string, notes?: string) => Promise<{ ok: boolean; error?: string }>;

  // Feedback & Reviews
  submitFeedback: (payload: Omit<Feedback, 'id' | 'restaurantId' | 'approved' | 'isDemo' | 'createdAt'>) => Promise<void>;
  moderateFeedback: (id: string, approved: boolean) => Promise<void>;

  // Admin Content & Catalog Management
  updateRestaurantSettings: (updates: Partial<Restaurant>) => Promise<void>;
  saveMenuItem: (item: MenuItem) => Promise<void>;
  deleteMenuItem: (id: string) => Promise<void>;
  saveCategory: (cat: MenuCategory) => Promise<void>;
  saveOffer: (offer: Offer) => Promise<void>;
  saveGalleryItem: (media: GalleryMedia) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: (role?: string) => Promise<void>;
  saveStaffAccount: (staff: StaffAccount) => Promise<void>;
}

const RestaurantContext = createContext<RestaurantContextValue | null>(null);

function parseInitialRoute(): { view: WorkspaceView; tableNumber: string } {
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const tableParam = params.get('table');
  const normalizedTable = tableParam ? tableParam.padStart(2, '0') : '05';

  if (path.includes('/kitchen')) return { view: 'kitchen', tableNumber: normalizedTable };
  if (path.includes('/waiter')) return { view: 'waiter', tableNumber: normalizedTable };
  if (path.includes('/cashier')) return { view: 'cashier', tableNumber: normalizedTable };
  if (path.includes('/admin')) return { view: 'admin', tableNumber: normalizedTable };
  if (path.includes('/menu')) return { view: 'menu', tableNumber: normalizedTable };
  return { view: 'website', tableNumber: normalizedTable };
}

export const RestaurantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialRoute = useMemo(() => parseInitialRoute(), []);
  const [view, setViewState] = useState<WorkspaceView>(initialRoute.view);
  const [viewHistory, setViewHistory] = useState<WorkspaceView[]>([]);
  const [customerLookupQuery, setCustomerLookupQuery] = useState<string>('');
  const [activeTableNumber, setActiveTableNumberState] = useState<string>(initialRoute.tableNumber);
  const [demoMode] = useState<boolean>(true);
  const [demoRole, setDemoRoleState] = useState<DemoRole>(() => {
    if (initialRoute.view === 'kitchen') return 'kitchen';
    if (initialRoute.view === 'waiter') return 'waiter';
    if (initialRoute.view === 'cashier') return 'cashier';
    if (initialRoute.view === 'admin') return 'owner';
    return 'customer';
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const seedAttemptedRef = useRef(false);
  const lastServiceCallRef = useRef<Record<string, number>>({});

  const [integrationStatus, setIntegrationStatus] = useState<IntegrationStatus>({
    razorpayConfigured: false,
    googleMapsConfigured: Boolean(import.meta.env.VITE_GOOGLE_MAPS_API_KEY),
    smsWhatsappConfigured: false,
    pushConfigured: false,
    demoPasscodeConfigured: false,
  });

  const [restaurant, setRestaurant] = useState<Restaurant>(DEMO_RESTAURANT);
  const [categories, setCategories] = useState<MenuCategory[]>(DEMO_CATEGORIES);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(DEMO_MENU_ITEMS);
  const [tables, setTables] = useState<RestaurantTable[]>(DEMO_TABLES);
  const [sessions, setSessions] = useState<TableSession[]>(DEMO_SESSIONS);
  const [orders, setOrders] = useState<Order[]>(DEMO_ORDERS);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>(DEMO_SERVICE_REQUESTS);
  const [reservations, setReservations] = useState<Reservation[]>(DEMO_RESERVATIONS);
  const [feedbackList, setFeedbackList] = useState<Feedback[]>(DEMO_FEEDBACK);
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEMO_NOTIFICATIONS);
  const [gallery, setGallery] = useState<GalleryMedia[]>(DEMO_GALLERY);
  const [offers, setOffers] = useState<Offer[]>(DEMO_OFFERS);
  const [customers, setCustomers] = useState<CustomerCRM[]>(DEMO_CUSTOMERS);
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>([]);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [feedbackPromptSessionId, setFeedbackPromptSessionId] = useState<string | null>(null);

  const isOwnerAuthenticated = Boolean(
    user && user.emailVerified && user.email === 'nehaasharma64906@gmail.com',
  );
  const isStaffAuthenticated = Boolean(
    isOwnerAuthenticated ||
      (user && user.emailVerified && staffAccounts.some((s) => s.email === user.email && s.active)),
  );

  // Sync URL navigation cleanly with full back-stack history
  const setView = useCallback((nextView: WorkspaceView, opts?: { tableNumber?: string }) => {
    const tbl = opts?.tableNumber ? opts.tableNumber.padStart(2, '0') : activeTableNumber;
    if (opts?.tableNumber) setActiveTableNumberState(tbl);
    setViewState((currentView) => {
      if (currentView !== nextView) {
        setViewHistory((hist) => [...hist.slice(-14), currentView]);
      }
      return nextView;
    });
    let url = '/';
    if (nextView === 'menu') url = `/restaurant/${DEMO_RESTAURANT_ID}/menu?table=${tbl}`;
    else if (nextView === 'kitchen') url = '/kitchen';
    else if (nextView === 'waiter') url = '/waiter';
    else if (nextView === 'cashier') url = '/cashier';
    else if (nextView === 'admin') url = '/admin';
    window.history.pushState({ view: nextView, table: tbl }, '', url);
  }, [activeTableNumber]);

  const goBack = useCallback(() => {
    const prev = viewHistory[viewHistory.length - 1];
    const targetView: WorkspaceView = prev && prev !== view ? prev : 'website';
    setViewHistory((hist) => (hist.length > 0 ? hist.slice(0, -1) : []));
    setViewState(targetView);
    let url = '/';
    if (targetView === 'menu') url = `/restaurant/${DEMO_RESTAURANT_ID}/menu?table=${activeTableNumber}`;
    else if (targetView === 'kitchen') url = '/kitchen';
    else if (targetView === 'waiter') url = '/waiter';
    else if (targetView === 'cashier') url = '/cashier';
    else if (targetView === 'admin') url = '/admin';
    window.history.pushState({ view: targetView, table: activeTableNumber }, '', url);
  }, [viewHistory, view, activeTableNumber]);

  const setActiveTableNumber = useCallback((tableNum: string) => {
    const formatted = tableNum.padStart(2, '0');
    setActiveTableNumberState(formatted);
    if (view === 'menu') {
      window.history.replaceState(
        { view: 'menu', table: formatted },
        '',
        `/restaurant/${DEMO_RESTAURANT_ID}/menu?table=${formatted}`,
      );
    }
  }, [view]);

  const setDemoRole = useCallback((role: DemoRole) => {
    setDemoRoleState(role);
    if (role === 'kitchen') setView('kitchen');
    else if (role === 'waiter') setView('waiter');
    else if (role === 'cashier') setView('cashier');
    else if (role === 'owner') setView('admin');
    else setView('menu');
  }, [setView]);

  useEffect(() => {
    const onPop = () => {
      const parsed = parseInitialRoute();
      setViewState(parsed.view);
      setActiveTableNumberState(parsed.tableNumber);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Boot checks: Firestore connection + backend integration status
  useEffect(() => {
    testFirestoreConnection();
    fetch('/api/integrations/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setIntegrationStatus((prev) => ({ ...prev, ...data }));
      })
      .catch(() => {});
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  // Guarded one-time seed function
  const seedAllDemoDocs = useCallback(async () => {
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'restaurants', DEMO_RESTAURANT.id), {
        ...DEMO_RESTAURANT,
        updatedAt: new Date().toISOString(),
      });
      DEMO_CATEGORIES.forEach((c) => batch.set(doc(db, 'menuCategories', c.id), c));
      DEMO_MENU_ITEMS.forEach((m) => batch.set(doc(db, 'menuItems', m.id), m));
      DEMO_TABLES.forEach((t) => batch.set(doc(db, 'tables', t.id), t));
      DEMO_SESSIONS.forEach((s) => batch.set(doc(db, 'tableSessions', s.id), s));
      DEMO_ORDERS.forEach((o) => batch.set(doc(db, 'orders', o.id), o));
      DEMO_SERVICE_REQUESTS.forEach((sr) => batch.set(doc(db, 'serviceRequests', sr.id), sr));
      DEMO_RESERVATIONS.forEach((res) => batch.set(doc(db, 'reservations', res.id), res));
      DEMO_FEEDBACK.forEach((fb) => batch.set(doc(db, 'feedback', fb.id), fb));
      DEMO_GALLERY.forEach((g) => batch.set(doc(db, 'gallery', g.id), g));
      DEMO_OFFERS.forEach((of) => batch.set(doc(db, 'offers', of.id), of));
      DEMO_NOTIFICATIONS.forEach((n) => batch.set(doc(db, 'notifications', n.id), n));
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seedAllDemoDocs');
    } finally {
      setSeeding(false);
    }
  }, []);

  const resetDemoData = useCallback(async () => {
    await seedAllDemoDocs();
    setCart([]);
    setFeedbackPromptSessionId(null);
  }, [seedAllDemoDocs]);

  // Initial guarded check + real-time Firestore listeners
  useEffect(() => {
    let active = true;
    async function ensureSeeded() {
      if (seedAttemptedRef.current) return;
      seedAttemptedRef.current = true;
      try {
        const snap = await getDoc(doc(db, 'restaurants', DEMO_RESTAURANT_ID));
        if (!snap.exists() && active) {
          await seedAllDemoDocs();
        }
      } catch (err) {
        console.warn('Seed check notice:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    ensureSeeded();
    return () => {
      active = false;
    };
  }, [seedAllDemoDocs]);

  // Real-time Firestore listeners (strictly bounded and filtered to restaurantId)
  useEffect(() => {
    const unsubs: Array<() => void> = [];

    unsubs.push(
      onSnapshot(
        doc(db, 'restaurants', DEMO_RESTAURANT_ID),
        (snap) => {
          if (snap.exists()) setRestaurant(snap.data() as Restaurant);
        },
        (err) => handleFirestoreError(err, OperationType.GET, `restaurants/${DEMO_RESTAURANT_ID}`),
      ),
    );

    const subscribeCol = <T,>(
      colName: string,
      setter: React.Dispatch<React.SetStateAction<T[]>>,
      maxItems = 80,
      extraFilter?: ReturnType<typeof where>,
    ) => {
      const q = extraFilter
        ? query(collection(db, colName), where('restaurantId', '==', DEMO_RESTAURANT_ID), extraFilter, limit(maxItems))
        : query(collection(db, colName), where('restaurantId', '==', DEMO_RESTAURANT_ID), limit(maxItems));
      unsubs.push(
        onSnapshot(
          q,
          (snap) => {
            if (!snap.empty) {
              setter(snap.docs.map((d) => d.data() as T));
            }
          },
          (err) => handleFirestoreError(err, OperationType.LIST, colName),
        ),
      );
    };

    subscribeCol<MenuCategory>('menuCategories', setCategories, 30);
    subscribeCol<MenuItem>('menuItems', setMenuItems, 60);
    subscribeCol<RestaurantTable>('tables', setTables, 30);
    subscribeCol<TableSession>('tableSessions', setSessions, 50);
    subscribeCol<Order>('orders', setOrders, 60);
    subscribeCol<ServiceRequest>('serviceRequests', setServiceRequests, 40);
    subscribeCol<Reservation>('reservations', setReservations, 40);
    subscribeCol<NotificationItem>('notifications', setNotifications, 50);
    subscribeCol<GalleryMedia>('gallery', setGallery, 30, where('published', '==', true));
    subscribeCol<Offer>('offers', setOffers, 20, where('active', '==', true));

    // Feedback query: staff sees all, guests see approved or demo feedback
    const fbQuery = isStaffAuthenticated
      ? query(collection(db, 'feedback'), where('restaurantId', '==', DEMO_RESTAURANT_ID), limit(50))
      : query(collection(db, 'feedback'), where('restaurantId', '==', DEMO_RESTAURANT_ID), where('isDemo', '==', true), limit(50));
    unsubs.push(
      onSnapshot(
        fbQuery,
        (snap) => {
          if (!snap.empty) {
            setFeedbackList(snap.docs.map((d) => d.data() as Feedback));
          }
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'feedback'),
      ),
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [isStaffAuthenticated]);

  // Authenticated PII CRM + Staff Accounts listeners
  useEffect(() => {
    if (!authReady || !isStaffAuthenticated) return;
    const unsubCust = onSnapshot(
      query(collection(db, 'customers'), where('restaurantId', '==', DEMO_RESTAURANT_ID), limit(80)),
      (snap) => {
        if (!snap.empty) setCustomers(snap.docs.map((d) => d.data() as CustomerCRM));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'customers'),
    );
    const unsubStaff = onSnapshot(
      query(collection(db, 'staffAccounts'), where('restaurantId', '==', DEMO_RESTAURANT_ID), limit(30)),
      (snap) => {
        setStaffAccounts(snap.docs.map((d) => d.data() as StaffAccount));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'staffAccounts'),
    );
    return () => {
      unsubCust();
      unsubStaff();
    };
  }, [authReady, isStaffAuthenticated]);

  // Derived active table helpers
  const activeTable = useMemo(
    () => tables.find((t) => t.tableNumber === activeTableNumber) || tables[0],
    [tables, activeTableNumber],
  );

  const activeTableSession = useMemo(
    () =>
      sessions.find(
        (s) => s.tableNumber === activeTableNumber && s.status !== 'Closed',
      ),
    [sessions, activeTableNumber],
  );

  const activeTableOrders = useMemo(
    () =>
      orders
        .filter((o) => o.tableNumber === activeTableNumber && (!activeTableSession || o.sessionId === activeTableSession.id))
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')),
    [orders, activeTableNumber, activeTableSession],
  );

  const activeTableServiceRequests = useMemo(
    () =>
      serviceRequests
        .filter((r) => r.tableNumber === activeTableNumber && r.status !== 'Completed')
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')),
    [serviceRequests, activeTableNumber],
  );

  // Cart Actions
  const addToCart = useCallback((newItem: CartItem) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex((i) => i.cartItemId === newItem.cartItemId);
      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = { ...copy[existingIdx], quantity: copy[existingIdx].quantity + newItem.quantity };
        return copy;
      }
      return [...prev, newItem];
    });
  }, []);

  const updateCartQuantity = useCallback((cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.cartItemId === cartItemId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((i) => i.cartItemId !== cartItemId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const createNotificationDoc = useCallback(
    async (payload: Omit<NotificationItem, 'id' | 'restaurantId' | 'read' | 'isDemo' | 'createdAt'>) => {
      const id = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const notif: NotificationItem = {
        id,
        restaurantId: DEMO_RESTAURANT_ID,
        read: false,
        isDemo: true,
        createdAt: new Date().toISOString(),
        ...payload,
      };
      await setDoc(doc(db, 'notifications', id), notif);
    },
    [],
  );

  const computeTotals = useCallback(
    (subtotal: number, discountAmount = 0, manualAdjustment = 0) => {
      const taxAmount = Number(((subtotal * restaurant.taxRatePercent) / 100).toFixed(2));
      const serviceChargeAmount = Number(((subtotal * restaurant.serviceChargePercent) / 100).toFixed(2));
      const grandTotal = Math.max(
        0,
        Number((subtotal + taxAmount + serviceChargeAmount - discountAmount + manualAdjustment).toFixed(2)),
      );
      return { taxAmount, serviceChargeAmount, grandTotal };
    },
    [restaurant.taxRatePercent, restaurant.serviceChargePercent],
  );

  // Place Order (Initial or Additional Round)
  const placeCustomerOrder = useCallback(
    async (customerName: string, customerPhone: string, notes: string, consentCRM: boolean): Promise<Order> => {
      if (cart.length === 0) throw new Error('Cart is empty');
      const table = activeTable || DEMO_TABLES[4];
      const now = new Date().toISOString();

      const orderItems: OrderItem[] = cart.map((c) => {
        const addonSum = c.addons.reduce((a, b) => a + b.price, 0);
        const unitPrice = c.basePrice + c.portionDelta + addonSum;
        return {
          menuItemId: c.menuItemId,
          name: c.portionLabel && c.portionLabel !== 'Standard' ? `${c.name} (${c.portionLabel})` : c.name,
          quantity: c.quantity,
          unitPrice,
          lineTotal: Number((unitPrice * c.quantity).toFixed(2)),
          portionLabel: c.portionLabel || 'Standard',
          customizations: c.customizations,
          addons: c.addons.map((a) => a.label),
          specialInstructions: c.specialInstructions || '',
          served: false,
          isVeg: c.isVeg,
        };
      });

      const orderSubtotal = orderItems.reduce((sum, i) => sum + i.lineTotal, 0);
      const { taxAmount, serviceChargeAmount, grandTotal } = computeTotals(orderSubtotal);
      const estimatedPrepMinutes = Math.max(...cart.map((c) => c.prepTimeMinutes), 12);

      // Reuse active unpaid session if customer adds more items, or create new session
      let sessionId = activeTableSession && activeTableSession.paymentStatus !== 'Paid'
        ? activeTableSession.id
        : `session-${table.tableNumber}-${Date.now().toString(36)}`;

      const existingSessionOrders = orders.filter((o) => o.sessionId === sessionId);
      const roundNumber = existingSessionOrders.length + 1;

      const orderId = `ord-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
      const orderCode = `ORD-${Math.floor(1025 + Math.random() * 8900)}`;

      const newOrder: Order = {
        id: orderId,
        orderCode,
        restaurantId: DEMO_RESTAURANT_ID,
        tableId: table.id,
        tableNumber: table.tableNumber,
        sessionId,
        roundNumber,
        customerName: customerName.trim() || activeTableSession?.customerName || 'Table Guest',
        status: 'Order Placed',
        priority: 'Normal',
        items: orderItems,
        subtotal: orderSubtotal,
        taxAmount,
        serviceChargeAmount,
        grandTotal,
        estimatedPrepMinutes,
        notes: notes.trim(),
        isDemo: true,
        createdAt: now,
        updatedAt: now,
      };

      const cumulativeSubtotal = (activeTableSession && activeTableSession.id === sessionId ? activeTableSession.subtotal : 0) + orderSubtotal;
      const discountAmt = activeTableSession && activeTableSession.id === sessionId ? activeTableSession.discountAmount || 0 : 0;
      const adjAmt = activeTableSession && activeTableSession.id === sessionId ? activeTableSession.manualAdjustment || 0 : 0;
      const sessionTotals = computeTotals(cumulativeSubtotal, discountAmt, adjAmt);

      const sessionDoc: TableSession = {
        id: sessionId,
        restaurantId: DEMO_RESTAURANT_ID,
        tableId: table.id,
        tableNumber: table.tableNumber,
        customerName: customerName.trim() || activeTableSession?.customerName || 'Table Guest',
        customerPhone: customerPhone.trim() || activeTableSession?.customerPhone || '',
        status: 'Active',
        subtotal: cumulativeSubtotal,
        taxAmount: sessionTotals.taxAmount,
        serviceChargeAmount: sessionTotals.serviceChargeAmount,
        discountAmount: discountAmt,
        manualAdjustment: adjAmt,
        grandTotal: sessionTotals.grandTotal,
        paymentStatus: 'Unpaid',
        isDemo: true,
        createdAt: activeTableSession?.createdAt || now,
        updatedAt: now,
      };

      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'orders', orderId), newOrder);
        batch.set(doc(db, 'tableSessions', sessionId), sessionDoc);
        batch.update(doc(db, 'tables', table.id), {
          status: 'Occupied',
          activeSessionId: sessionId,
        });
        await batch.commit();

        await createNotificationDoc({
          targetRole: 'kitchen',
          eventType: 'NEW_ORDER',
          title: `New Order #${orderCode} — Table ${table.tableNumber}`,
          message: `${orderItems.map((i) => `${i.name} × ${i.quantity}`).join(', ')}`,
          tableNumber: table.tableNumber,
          orderCode,
        });

        await createNotificationDoc({
          targetRole: 'waiter',
          eventType: 'ORDER_PLACED',
          title: `Table ${table.tableNumber} placed Round ${roundNumber}`,
          message: `Order #${orderCode} sent to Kitchen.`,
          tableNumber: table.tableNumber,
          orderCode,
        });

        // Upsert Customer CRM profile whenever guest enters username or phone so Admin lookup stays live-connected
        const cleanName = customerName.trim();
        const cleanPhone = customerPhone.trim();
        if (cleanName || (consentCRM && cleanPhone)) {
          const resolvedName = cleanName || activeTableSession?.customerName || 'Table Guest';
          const normalizedName = resolvedName.toLowerCase();
          const dishNames = orderItems.map((i) => i.name);

          const existingCust = customers.find(
            (c) =>
              (cleanPhone && c.phone && c.phone === cleanPhone) ||
              c.name.toLowerCase() === normalizedName,
          );

          let syncedCustomer: CustomerCRM;
          if (existingCust) {
            const nextVisits = existingCust.totalVisits + 1;
            const nextSpend = Number((existingCust.totalSpending + grandTotal).toFixed(2));
            const nextSeg: CustomerCRM['segment'] =
              nextVisits >= 8 || nextSpend >= 15000
                ? 'High-Value'
                : nextVisits >= 4
                ? 'Frequent'
                : 'Returning';
            const mergedDishes = Array.from(
              new Set([...(existingCust.preferredDishes || []), ...dishNames]),
            ).slice(0, 6);
            syncedCustomer = {
              ...existingCust,
              phone: cleanPhone || existingCust.phone,
              lastVisit: now.split('T')[0],
              totalVisits: nextVisits,
              totalSpending: nextSpend,
              segment: nextSeg,
              preferredDishes: mergedDishes,
            };
            setCustomers((prev) =>
              prev.map((c) => (c.id === syncedCustomer.id ? syncedCustomer : c)),
            );
          } else {
            syncedCustomer = {
              id: `cust-${Date.now().toString(36)}`,
              restaurantId: DEMO_RESTAURANT_ID,
              name: resolvedName,
              phone: cleanPhone || undefined,
              firstVisit: now.split('T')[0],
              lastVisit: now.split('T')[0],
              totalVisits: 1,
              totalSpending: grandTotal,
              segment: 'New',
              preferredDishes: dishNames.slice(0, 4),
              consentGiven: consentCRM,
              isDemo: true,
            };
            setCustomers((prev) => [syncedCustomer, ...prev]);
          }

          if (isStaffAuthenticated) {
            await setDoc(doc(db, 'customers', syncedCustomer.id), syncedCustomer);
          }
        }

        clearCart();
        return newOrder;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'orders');
      }
    },
    [cart, activeTable, activeTableSession, orders, customers, computeTotals, createNotificationDoc, clearCart, isStaffAuthenticated],
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return;
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status,
          updatedAt: new Date().toISOString(),
        });

        if (status === 'Ready to Serve') {
          await createNotificationDoc({
            targetRole: 'waiter',
            eventType: 'ORDER_READY',
            title: `Order #${target.orderCode} Ready to Serve`,
            message: `Table ${target.tableNumber} dishes are ready at the kitchen pass.`,
            tableNumber: target.tableNumber,
            orderCode: target.orderCode,
          });
        } else if (status === 'Being Prepared') {
          await createNotificationDoc({
            targetRole: 'customer',
            eventType: 'ORDER_PREPARING',
            title: `Order #${target.orderCode} is Being Prepared`,
            message: `Our chefs have started preparing your dishes for Table ${target.tableNumber}.`,
            tableNumber: target.tableNumber,
            orderCode: target.orderCode,
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [orders, createNotificationDoc],
  );

  const toggleOrderItemServed = useCallback(
    async (orderId: string, itemIndex: number) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return;
      const updatedItems = target.items.map((item, idx) =>
        idx === itemIndex ? { ...item, served: !item.served } : item,
      );
      const allServed = updatedItems.every((i) => i.served);
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          items: updatedItems,
          status: allServed ? 'Served' : target.status,
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [orders],
  );

  const sendServiceRequest = useCallback(
    async (tableNumber: string, category: ServiceCategory, notes = ''): Promise<{ ok: boolean; message: string }> => {
      const key = `${tableNumber}:${category}`;
      const nowMs = Date.now();
      const last = lastServiceCallRef.current[key] || 0;
      if (nowMs - last < 15000) {
        const waitSec = Math.ceil((15000 - (nowMs - last)) / 1000);
        return {
          ok: false,
          message: `Duplicate request guard: "${category}" was just sent. Please wait ${waitSec}s.`,
        };
      }
      lastServiceCallRef.current[key] = nowMs;

      const tbl = tables.find((t) => t.tableNumber === tableNumber) || tables[0];
      const id = `sr-${Date.now().toString(36)}`;
      const now = new Date().toISOString();
      const reqDoc: ServiceRequest = {
        id,
        restaurantId: DEMO_RESTAURANT_ID,
        tableId: tbl.id,
        tableNumber,
        category,
        status: 'New Request',
        notes,
        isDemo: true,
        createdAt: now,
        updatedAt: now,
      };
      try {
        await setDoc(doc(db, 'serviceRequests', id), reqDoc);
        await createNotificationDoc({
          targetRole: category === 'Request Bill' ? 'cashier' : 'waiter',
          eventType: 'SERVICE_REQUEST',
          title: `Table ${tableNumber}: ${category}`,
          message: notes || `Customer at Table ${tableNumber} requested ${category.toLowerCase()}.`,
          tableNumber,
        });
        return { ok: true, message: `${category} sent to your table attendant.` };
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'serviceRequests');
      }
    },
    [tables, createNotificationDoc],
  );

  const updateServiceRequestStatus = useCallback(async (requestId: string, status: ServiceStatus) => {
    try {
      await updateDoc(doc(db, 'serviceRequests', requestId), {
        status,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `serviceRequests/${requestId}`);
    }
  }, []);

  const updateTableStatus = useCallback(async (tableId: string, status: RestaurantTable['status']) => {
    try {
      await updateDoc(doc(db, 'tables', tableId), { status });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `tables/${tableId}`);
    }
  }, []);

  const toggleTableQrActive = useCallback(async (tableId: string, active: boolean) => {
    try {
      await updateDoc(doc(db, 'tables', tableId), { qrActive: active });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `tables/${tableId}`);
    }
  }, []);

  const regenerateTableQrToken = useCallback(async (tableId: string) => {
    const newToken = `TGB-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    try {
      await updateDoc(doc(db, 'tables', tableId), { qrToken: newToken });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `tables/${tableId}`);
    }
  }, []);

  const addTable = useCallback(
    async (table: Omit<RestaurantTable, 'id' | 'restaurantId' | 'qrToken' | 'isDemo'>) => {
      const padded = table.tableNumber.padStart(2, '0');
      const id = `table-${padded}-${Date.now().toString(36).slice(-3)}`;
      const docData: RestaurantTable = {
        ...table,
        tableNumber: padded,
        id,
        restaurantId: DEMO_RESTAURANT_ID,
        qrToken: `TGB-${padded}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        isDemo: true,
      };
      try {
        await setDoc(doc(db, 'tables', id), docData);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `tables/${id}`);
      }
    },
    [],
  );

  // Billing & Payments
  const applySessionAdjustments = useCallback(
    async (sessionId: string, discountAmount: number, manualAdjustment: number) => {
      const s = sessions.find((item) => item.id === sessionId);
      if (!s) return;
      const totals = computeTotals(s.subtotal, discountAmount, manualAdjustment);
      try {
        await updateDoc(doc(db, 'tableSessions', sessionId), {
          discountAmount,
          manualAdjustment,
          taxAmount: totals.taxAmount,
          serviceChargeAmount: totals.serviceChargeAmount,
          grandTotal: totals.grandTotal,
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `tableSessions/${sessionId}`);
      }
    },
    [sessions, computeTotals],
  );

  const finalizePaymentSuccess = useCallback(
    async (session: TableSession, method: string, transactionRef: string, modeLabel: string) => {
      const now = new Date().toISOString();
      const batch = writeBatch(db);
      batch.update(doc(db, 'tableSessions', session.id), {
        status: 'Paid',
        paymentStatus: 'Paid',
        paymentMethod: method,
        transactionRef,
        paymentModeLabel: modeLabel,
        updatedAt: now,
      });

      const sessionOrders = orders.filter((o) => o.sessionId === session.id);
      sessionOrders.forEach((o) => {
        if (o.status !== 'Completed') {
          batch.update(doc(db, 'orders', o.id), {
            status: 'Completed',
            updatedAt: now,
          });
        }
      });

      await batch.commit();

      await createNotificationDoc({
        targetRole: 'owner',
        eventType: 'PAYMENT_COMPLETED',
        title: `Payment Completed — Table ${session.tableNumber}`,
        message: `${restaurant.currencySymbol}${session.grandTotal.toFixed(2)} via ${method} (${transactionRef})`,
        tableNumber: session.tableNumber,
      });

      setFeedbackPromptSessionId(session.id);
    },
    [orders, createNotificationDoc, restaurant.currencySymbol],
  );

  const recordCashOrCardPayment = useCallback(
    async (sessionId: string, method: 'Cash' | 'Card (POS)') => {
      const s = sessions.find((item) => item.id === sessionId);
      if (!s) return;
      const ref = `${method === 'Cash' ? 'CASH' : 'POS'}-${Date.now().toString(36).toUpperCase()}`;
      try {
        await finalizePaymentSuccess(s, method, ref, 'Cashier Verified');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `tableSessions/${sessionId}`);
      }
    },
    [sessions, finalizePaymentSuccess],
  );

  const verifyAndCompleteUpiPayment = useCallback(
    async (sessionId: string, upiId: string): Promise<{ ok: boolean; message: string; ref?: string }> => {
      const s = sessions.find((item) => item.id === sessionId);
      if (!s) return { ok: false, message: 'Session not found.' };
      try {
        const res = await fetch('/api/payments/verify-upi', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            amount: s.grandTotal,
            upiId,
            demoMode,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.verified) {
          return { ok: false, message: data.error || 'UPI verification failed.' };
        }
        await finalizePaymentSuccess(
          s,
          data.gateway || 'UPI',
          data.transactionRef,
          data.mode === 'live' ? 'Razorpay Verified' : 'Demo Simulation Mode',
        );
        return {
          ok: true,
          message:
            data.mode === 'live'
              ? `Live Razorpay UPI verified (${data.transactionRef}).`
              : `Demo UPI simulation verified (${data.transactionRef}).`,
          ref: data.transactionRef,
        };
      } catch (err) {
        return { ok: false, message: err instanceof Error ? err.message : 'Verification error.' };
      }
    },
    [sessions, demoMode, finalizePaymentSuccess],
  );

  const closeTableSession = useCallback(async (sessionId: string, markNeedsCleaning: boolean) => {
    const s = sessions.find((item) => item.id === sessionId);
    if (!s) return;
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'tableSessions', sessionId), {
        status: 'Closed',
        updatedAt: new Date().toISOString(),
      });
      batch.update(doc(db, 'tables', s.tableId), {
        status: markNeedsCleaning ? 'Needs Cleaning' : 'Available',
        activeSessionId: '',
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `tableSessions/${sessionId}`);
    }
  }, [sessions]);

  // Reservations with overlap check
  const createReservation = useCallback(
    async (
      payload: Omit<Reservation, 'id' | 'reservationCode' | 'restaurantId' | 'status' | 'isDemo' | 'createdAt'>,
    ): Promise<{ ok: boolean; reservation?: Reservation; error?: string }> => {
      const matchingZoneTables = tables.filter(
        (t) => t.capacity >= payload.guestCount && (t.zone.toLowerCase().includes(payload.seatingPreference.toLowerCase().split(' ')[0]) || true),
      );
      const bookedTableIds = reservations
        .filter(
          (r) =>
            r.date === payload.date &&
            r.timeSlot === payload.timeSlot &&
            !['Cancelled', 'No Show', 'Completed'].includes(r.status) &&
            r.assignedTableId,
        )
        .map((r) => r.assignedTableId);

      const availableTable = matchingZoneTables.find((t) => !bookedTableIds.includes(t.id));
      if (!availableTable) {
        return { ok: false, error: 'No tables available for that time slot and party size. Please select another slot.' };
      }

      const id = `res-${Date.now().toString(36)}`;
      const reservationCode = `RES-${Math.floor(500 + Math.random() * 899)}`;
      const normalizedGuestCount = Math.max(1, Math.min(40, Math.round(Number(payload.guestCount) || 2)));
      const newRes: Reservation = {
        ...payload,
        guestCount: normalizedGuestCount,
        id,
        reservationCode,
        restaurantId: DEMO_RESTAURANT_ID,
        assignedTableId: availableTable.id,
        status: 'New',
        isDemo: true,
        createdAt: new Date().toISOString(),
      };
      try {
        await setDoc(doc(db, 'reservations', id), newRes);
        await createNotificationDoc({
          targetRole: 'owner',
          eventType: 'NEW_RESERVATION',
          title: `New Reservation ${reservationCode}`,
          message: `${payload.customerName} (${normalizedGuestCount} guests) on ${payload.date} at ${payload.timeSlot}.`,
        });
        return { ok: true, reservation: newRes };
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'reservations');
      }
    },
    [tables, reservations, createNotificationDoc],
  );

  const updateReservationStatus = useCallback(
    async (id: string, status: ReservationStatus, assignedTableId?: string, notes?: string): Promise<{ ok: boolean; error?: string }> => {
      const current = reservations.find((r) => r.id === id);
      if (!current) return { ok: false, error: 'Reservation not found.' };
      const targetTableId = assignedTableId ?? current.assignedTableId;

      if (status === 'Confirmed' && targetTableId) {
        const conflict = reservations.find(
          (r) =>
            r.id !== id &&
            r.date === current.date &&
            r.timeSlot === current.timeSlot &&
            r.assignedTableId === targetTableId &&
            ['Confirmed', 'Arrived', 'Seated'].includes(r.status),
        );
        if (conflict) {
          return {
            ok: false,
            error: `Table already reserved for ${conflict.customerName} at ${current.timeSlot}.`,
          };
        }
      }

      try {
        await updateDoc(doc(db, 'reservations', id), {
          status,
          ...(targetTableId ? { assignedTableId: targetTableId } : {}),
          ...(notes !== undefined ? { notes } : {}),
        });
        return { ok: true };
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `reservations/${id}`);
      }
    },
    [reservations],
  );

  // Feedback & Reviews
  const submitFeedback = useCallback(
    async (payload: Omit<Feedback, 'id' | 'restaurantId' | 'approved' | 'isDemo' | 'createdAt'>) => {
      const id = `fb-${Date.now().toString(36)}`;
      const docData: Feedback = {
        ...payload,
        overallRating: Math.max(1, Math.min(5, Math.round(Number(payload.overallRating) || 5))),
        id,
        restaurantId: DEMO_RESTAURANT_ID,
        approved: false, // Requires moderation before public publish
        isDemo: true,
        createdAt: new Date().toISOString(),
      };
      try {
        await setDoc(doc(db, 'feedback', id), docData);
        await createNotificationDoc({
          targetRole: 'owner',
          eventType: 'FEEDBACK_RECEIVED',
          title: `New ${payload.overallRating}★ Guest Feedback`,
          message: payload.comment ? payload.comment.slice(0, 90) : `Submitted by ${payload.displayName}`,
          tableNumber: payload.tableNumber,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'feedback');
      }
    },
    [createNotificationDoc],
  );

  const moderateFeedback = useCallback(async (id: string, approved: boolean) => {
    try {
      await updateDoc(doc(db, 'feedback', id), { approved });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `feedback/${id}`);
    }
  }, []);

  // Admin Content & Catalog Management
  const updateRestaurantSettings = useCallback(
    async (updates: Partial<Restaurant>) => {
      const next = { ...restaurant, ...updates, updatedAt: new Date().toISOString() };
      try {
        await setDoc(doc(db, 'restaurants', DEMO_RESTAURANT_ID), next);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `restaurants/${DEMO_RESTAURANT_ID}`);
      }
    },
    [restaurant],
  );

  const saveMenuItem = useCallback(async (item: MenuItem) => {
    try {
      await setDoc(doc(db, 'menuItems', item.id), item);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `menuItems/${item.id}`);
    }
  }, []);

  const deleteMenuItem = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'menuItems', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `menuItems/${id}`);
    }
  }, []);

  const saveCategory = useCallback(async (cat: MenuCategory) => {
    try {
      await setDoc(doc(db, 'menuCategories', cat.id), cat);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `menuCategories/${cat.id}`);
    }
  }, []);

  const saveOffer = useCallback(async (offer: Offer) => {
    try {
      await setDoc(doc(db, 'offers', offer.id), offer);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `offers/${offer.id}`);
    }
  }, []);

  const saveGalleryItem = useCallback(async (media: GalleryMedia) => {
    try {
      await setDoc(doc(db, 'gallery', media.id), media);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `gallery/${media.id}`);
    }
  }, []);

  const markNotificationRead = useCallback(async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `notifications/${id}`);
    }
  }, []);

  const markAllNotificationsRead = useCallback(
    async (role?: string) => {
      const unread = notifications.filter((n) => !n.read && (!role || n.targetRole === role || n.targetRole === 'all'));
      if (unread.length === 0) return;
      try {
        const batch = writeBatch(db);
        unread.forEach((n) => batch.update(doc(db, 'notifications', n.id), { read: true }));
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, 'notifications');
      }
    },
    [notifications],
  );

  const saveStaffAccount = useCallback(async (staff: StaffAccount) => {
    try {
      await setDoc(doc(db, 'staffAccounts', staff.id), staff);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `staffAccounts/${staff.id}`);
    }
  }, []);

  const value: RestaurantContextValue = {
    view,
    setView,
    canGoBack: view !== 'website',
    goBack,
    customerLookupQuery,
    setCustomerLookupQuery,
    demoMode,
    demoRole,
    setDemoRole,
    user,
    authReady,
    isStaffAuthenticated,
    isOwnerAuthenticated,
    signInWithGoogle,
    signOutUser,
    loading,
    seeding,
    resetDemoData,
    integrationStatus,
    restaurant,
    categories,
    menuItems,
    tables,
    sessions,
    orders,
    serviceRequests,
    reservations,
    feedbackList,
    notifications,
    gallery,
    offers,
    customers,
    staffAccounts,
    activeTableNumber,
    setActiveTableNumber,
    cart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    activeTableSession,
    activeTableOrders,
    activeTableServiceRequests,
    feedbackPromptSessionId,
    setFeedbackPromptSessionId,
    placeCustomerOrder,
    updateOrderStatus,
    toggleOrderItemServed,
    sendServiceRequest,
    updateServiceRequestStatus,
    updateTableStatus,
    toggleTableQrActive,
    regenerateTableQrToken,
    addTable,
    applySessionAdjustments,
    recordCashOrCardPayment,
    verifyAndCompleteUpiPayment,
    closeTableSession,
    createReservation,
    updateReservationStatus,
    submitFeedback,
    moderateFeedback,
    updateRestaurantSettings,
    saveMenuItem,
    deleteMenuItem,
    saveCategory,
    saveOffer,
    saveGalleryItem,
    markNotificationRead,
    markAllNotificationsRead,
    saveStaffAccount,
  };

  return <RestaurantContext.Provider value={value}>{children}</RestaurantContext.Provider>;
};

export function useRestaurant() {
  const ctx = useContext(RestaurantContext);
  if (!ctx) throw new Error('useRestaurant must be used inside RestaurantProvider');
  return ctx;
}

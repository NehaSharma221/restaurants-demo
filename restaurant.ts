export type WorkspaceView =
  | 'website'
  | 'menu'
  | 'kitchen'
  | 'waiter'
  | 'cashier'
  | 'admin';

export type OrderStatus =
  | 'Order Placed'
  | 'Order Received'
  | 'Order Confirmed'
  | 'Being Prepared'
  | 'Ready to Serve'
  | 'Served'
  | 'Completed';

export type ServiceCategory =
  | 'Call Waiter'
  | 'Request Water'
  | 'Request Extra Plates'
  | 'Request Cutlery'
  | 'Request Napkins'
  | 'Request Assistance'
  | 'Request Bill';

export type ServiceStatus = 'New Request' | 'Accepted' | 'In Progress' | 'Completed';

export type ReservationStatus =
  | 'New'
  | 'Confirmed'
  | 'Arrived'
  | 'Seated'
  | 'Completed'
  | 'Cancelled'
  | 'No Show';

export type TableStatus = 'Available' | 'Occupied' | 'Needs Cleaning' | 'Reserved';

export interface Restaurant {
  id: string;
  name: string;
  tagline?: string;
  story?: string;
  ownerMessage?: string;
  cuisinePhilosophy?: string;
  diningExperience?: string;
  logoText?: string;
  primaryColor?: string;
  accentColor?: string;
  heroImageUrl?: string;
  ambienceImageUrl?: string;
  ambienceVideoLabel?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  mapsUrl?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  openingHours?: string;
  taxRatePercent: number;
  serviceChargePercent: number;
  currencySymbol: string;
  isDemo: boolean;
  published: boolean;
  updatedAt?: string;
}

export interface MenuCategory {
  id: string;
  restaurantId: string;
  name: string;
  description?: string;
  sortOrder: number;
  visible: boolean;
  isDemo: boolean;
}

export interface PortionOption {
  label: string;
  priceDelta: number;
}

export interface AddonOption {
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  categoryId: string;
  categoryName?: string;
  name: string;
  description?: string;
  price: number;
  isVeg: boolean;
  available: boolean;
  rating?: number;
  prepTimeMinutes: number;
  imageUrl?: string;
  isBestseller?: boolean;
  isRecommended?: boolean;
  isPopular?: boolean;
  customizations?: string[];
  portions?: PortionOption[];
  addons?: AddonOption[];
  isDemo: boolean;
}

export interface CartItem {
  cartItemId: string;
  menuItemId: string;
  name: string;
  basePrice: number;
  portionLabel?: string;
  portionDelta: number;
  customizations: string[];
  addons: AddonOption[];
  quantity: number;
  specialInstructions?: string;
  isVeg: boolean;
  prepTimeMinutes: number;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  portionLabel?: string;
  customizations: string[];
  addons: string[];
  specialInstructions?: string;
  served: boolean;
  isVeg: boolean;
}

export interface Order {
  id: string;
  orderCode: string;
  restaurantId: string;
  tableId: string;
  tableNumber: string;
  sessionId: string;
  roundNumber?: number;
  customerName?: string;
  status: OrderStatus;
  priority?: 'Normal' | 'High' | 'Rush';
  items: OrderItem[];
  subtotal: number;
  taxAmount?: number;
  serviceChargeAmount?: number;
  grandTotal: number;
  estimatedPrepMinutes?: number;
  notes?: string;
  isDemo: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface RestaurantTable {
  id: string;
  restaurantId: string;
  tableNumber: string;
  capacity: number;
  zone: string;
  qrToken: string;
  qrActive: boolean;
  status: TableStatus;
  assignedWaiter?: string;
  activeSessionId?: string;
  isDemo: boolean;
}

export interface TableSession {
  id: string;
  restaurantId: string;
  tableId: string;
  tableNumber: string;
  customerName?: string;
  customerPhone?: string;
  status: 'Active' | 'Payment Pending' | 'Paid' | 'Closed';
  subtotal: number;
  taxAmount: number;
  serviceChargeAmount?: number;
  discountAmount?: number;
  manualAdjustment?: number;
  grandTotal: number;
  paymentMethod?: string;
  paymentStatus: 'Unpaid' | 'Pending Verification' | 'Paid';
  transactionRef?: string;
  paymentModeLabel?: string;
  isDemo: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ServiceRequest {
  id: string;
  restaurantId: string;
  tableId: string;
  tableNumber: string;
  category: ServiceCategory;
  status: ServiceStatus;
  notes?: string;
  isDemo: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Reservation {
  id: string;
  reservationCode: string;
  restaurantId: string;
  customerName: string;
  contactNumber: string;
  whatsappNumber?: string;
  email?: string;
  date: string;
  timeSlot: string;
  guestCount: number;
  seatingPreference: 'Indoor' | 'Outdoor' | 'Family Dining' | 'Private Dining' | 'Window Seating';
  specialOccasion?: string;
  additionalRequest?: string;
  assignedTableId?: string;
  status: ReservationStatus;
  notes?: string;
  isDemo: boolean;
  createdAt?: string;
}

export interface Feedback {
  id: string;
  restaurantId: string;
  orderId?: string;
  tableNumber?: string;
  displayName: string;
  isAnonymous?: boolean;
  consentToPublish?: boolean;
  overallRating: number;
  foodQuality?: number;
  serviceQuality?: number;
  ambience?: number;
  cleanliness?: number;
  valueForMoney?: number;
  comment?: string;
  dishHighlight?: string;
  approved: boolean;
  isDemo: boolean;
  createdAt?: string;
}

export interface CustomerCRM {
  id: string;
  restaurantId: string;
  name: string;
  phone?: string;
  email?: string;
  firstVisit?: string;
  lastVisit?: string;
  totalVisits: number;
  totalSpending: number;
  segment: 'New' | 'Returning' | 'Frequent' | 'High-Value' | 'Inactive';
  preferredDishes?: string[];
  consentGiven: boolean;
  isDemo: boolean;
}

export interface NotificationItem {
  id: string;
  restaurantId: string;
  targetRole: 'all' | 'owner' | 'kitchen' | 'waiter' | 'cashier' | 'customer';
  eventType: string;
  title: string;
  message?: string;
  tableNumber?: string;
  orderCode?: string;
  read: boolean;
  isDemo: boolean;
  createdAt?: string;
}

export interface GalleryMedia {
  id: string;
  restaurantId: string;
  title: string;
  caption?: string;
  mediaType: 'photo' | 'video';
  zone?: string;
  url?: string;
  published: boolean;
  isDemo: boolean;
}

export interface Offer {
  id: string;
  restaurantId: string;
  code: string;
  title: string;
  discountPercent: number;
  active: boolean;
  isDemo: boolean;
}

export interface StaffAccount {
  id: string;
  restaurantId: string;
  name: string;
  email: string;
  role: 'owner' | 'kitchen' | 'waiter' | 'cashier';
  active: boolean;
}

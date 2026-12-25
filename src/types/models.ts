export type DietaryType = 'veg' | 'non-veg';

export type PageRoute = 'home' | 'menu' | 'cart' | 'order' | 'reception' | 'admin';

export type UserRole = 'admin' | 'reception';

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'served'
  | 'rejected';

export interface RestaurantTheme {
  primaryColor: string;
  primaryHoverColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  mutedTextColor: string;
}

export interface RestaurantContact {
  phone: string;
  email: string;
  address: string;
  website?: string;
}

export interface RestaurantHours {
  weekdays: string;
  weekends: string;
}

export interface RestaurantHighlight {
  title: string;
  text: string;
}

export interface RestaurantSettings {
  id: string;
  name: string;
  tagline: string;
  heroTitle: string;
  description: string;
  logoUrl: string;
  bannerUrl: string;
  currencySymbol: string;
  currencyLocale: string;
  taxRatePercent: number;
  contact: RestaurantContact;
  hours: RestaurantHours;
  highlights: RestaurantHighlight[];
  theme: RestaurantTheme;
  updatedAt?: string;
}

export interface MenuCategory {
  id: string;
  title: string;
  subtitle: string;
  order: number;
  enabled: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  dietary: DietaryType;
  image: string;
  imageAlt: string;
  available: boolean;
  featured: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface DiningTable {
  id: string;
  name: string;
  number: string;
  publicToken: string;
  active: boolean;
  capacity?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderItemSnapshot {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  dietary: DietaryType;
  lineTotal: number;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  timestamp: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  trackingToken: string;
  tableId: string;
  tableName: string;
  tableNumber: string;
  tableToken: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  tax: number;
  taxRatePercent: number;
  total: number;
  notes: string;
  status: OrderStatus;
  statusHistory: OrderStatusHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface StaffUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  active: boolean;
}

export interface PlaceOrderInput {
  tableToken: string;
  items: Array<{ menuItemId: string; quantity: number }>;
  notes?: string;
}

export interface PlaceOrderResult {
  orderId: string;
  orderNumber: string;
  trackingToken: string;
  tableName: string;
  tableNumber: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  tax: number;
  taxRatePercent: number;
  total: number;
  notes: string;
  status: OrderStatus;
}

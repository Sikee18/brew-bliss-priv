import {
  DEFAULT_CATEGORIES,
  DEFAULT_MENU_ITEMS,
  DEFAULT_RESTAURANT_SETTINGS,
  DEFAULT_TABLES,
} from '../config/defaultRestaurant';
import type {
  DiningTable,
  MenuCategory,
  MenuItem,
  Order,
  OrderStatus,
  PlaceOrderInput,
  PlaceOrderResult,
  RestaurantSettings,
  StaffUser,
} from '../types/models';
import { generatePublicToken } from '../utils/table';

const KEYS = {
  settings: 'qr_template_settings_v1',
  categories: 'qr_template_categories_v1',
  menuItems: 'qr_template_menu_items_v1',
  tables: 'qr_template_tables_v1',
  orders: 'qr_template_orders_v1',
  orderSeq: 'qr_template_order_seq_v1',
  demoSession: 'qr_template_demo_session_v1',
} as const;

const EVENT_CHANNEL_NAME = 'qr_template_realtime_v1';
const localEmitter = new EventTarget();
const broadcast =
  typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(EVENT_CHANNEL_NAME) : null;

function notify(topic: string): void {
  localEmitter.dispatchEvent(new CustomEvent(topic));
  broadcast?.postMessage({ topic });
}

if (broadcast) {
  broadcast.addEventListener('message', (event) => {
    const topic = event.data?.topic;
    if (typeof topic === 'string') {
      localEmitter.dispatchEvent(new CustomEvent(topic));
    }
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === KEYS.settings) notify('settings');
    if (event.key === KEYS.categories) notify('categories');
    if (event.key === KEYS.menuItems) notify('menuItems');
    if (event.key === KEYS.tables) notify('tables');
    if (event.key === KEYS.orders) notify('orders');
  });
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T, topic: string): void {
  localStorage.setItem(key, JSON.stringify(value));
  notify(topic);
}

export function subscribeTopic(topic: string, listener: () => void): () => void {
  const handler = () => listener();
  localEmitter.addEventListener(topic, handler);
  return () => localEmitter.removeEventListener(topic, handler);
}

export const localStore = {
  getSettings(): RestaurantSettings {
    return readJson<RestaurantSettings>(KEYS.settings, DEFAULT_RESTAURANT_SETTINGS);
  },

  saveSettings(settings: RestaurantSettings): void {
    writeJson(
      KEYS.settings,
      { ...settings, updatedAt: new Date().toISOString() },
      'settings',
    );
  },

  getCategories(): MenuCategory[] {
    const cats = readJson<MenuCategory[]>(KEYS.categories, DEFAULT_CATEGORIES);
    return [...cats].sort((a, b) => a.order - b.order);
  },

  saveCategories(categories: MenuCategory[]): void {
    writeJson(KEYS.categories, categories, 'categories');
  },

  getMenuItems(): MenuItem[] {
    const items = readJson<MenuItem[]>(KEYS.menuItems, DEFAULT_MENU_ITEMS);
    return [...items].sort((a, b) => a.order - b.order);
  },

  saveMenuItems(items: MenuItem[]): void {
    writeJson(KEYS.menuItems, items, 'menuItems');
  },

  getTables(): DiningTable[] {
    return readJson<DiningTable[]>(KEYS.tables, DEFAULT_TABLES);
  },

  saveTables(tables: DiningTable[]): void {
    writeJson(KEYS.tables, tables, 'tables');
  },

  getOrders(): Order[] {
    const orders = readJson<Order[]>(KEYS.orders, []);
    return [...orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  },

  placeOrder(input: PlaceOrderInput): PlaceOrderResult {
    const tables = this.getTables();
    const token = input.tableToken.trim();
    const matchedTable = tables.find(
      (t) => t.active && (t.publicToken === token || t.number.toLowerCase() === token.toLowerCase()),
    );

    if (!matchedTable) {
      throw new Error(
        'This table QR code is inactive or invalid. Please ask staff for assistance.',
      );
    }

    const categories = this.getCategories();
    const menuItems = this.getMenuItems();
    const settings = this.getSettings();

    const enabledCategoryIds = new Set(categories.filter((c) => c.enabled).map((c) => c.id));

    let subtotal = 0;
    const snapshots = input.items.map(({ menuItemId, quantity }) => {
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
        throw new Error('Invalid item quantity in cart.');
      }
      const item = menuItems.find((m) => m.id === menuItemId);
      if (!item) {
        throw new Error('One of the items in your cart is no longer on the menu.');
      }
      if (!item.available || !enabledCategoryIds.has(item.categoryId)) {
        throw new Error(`"${item.name}" is currently unavailable. Please remove it from your cart.`);
      }
      const lineTotal = Math.round(item.price * quantity * 100) / 100;
      subtotal += lineTotal;
      return {
        menuItemId: item.id,
        name: item.name,
        price: item.price,
        quantity,
        dietary: item.dietary,
        lineTotal,
      };
    });

    subtotal = Math.round(subtotal * 100) / 100;
    const taxRatePercent = settings.taxRatePercent ?? 0;
    const tax = Math.round(subtotal * (taxRatePercent / 100) * 100) / 100;
    const total = Math.round((subtotal + tax) * 100) / 100;

    const currentSeq = Number(localStorage.getItem(KEYS.orderSeq) ?? '1000');
    const nextSeq = currentSeq + 1;
    localStorage.setItem(KEYS.orderSeq, String(nextSeq));

    const orderNumber = `ORD-${String(nextSeq).padStart(4, '0')}`;
    const orderId = `ord-${Date.now()}-${generatePublicToken(6)}`;
    const trackingToken = generatePublicToken(20);
    const now = new Date().toISOString();

    const newOrder: Order = {
      id: orderId,
      orderNumber,
      trackingToken,
      tableId: matchedTable.id,
      tableName: matchedTable.name,
      tableNumber: matchedTable.number,
      tableToken: matchedTable.publicToken,
      items: snapshots,
      subtotal,
      tax,
      taxRatePercent,
      total,
      notes: (input.notes ?? '').trim().slice(0, 500),
      status: 'pending',
      statusHistory: [{ status: 'pending', timestamp: now }],
      createdAt: now,
      updatedAt: now,
    };

    const existing = this.getOrders();
    writeJson(KEYS.orders, [newOrder, ...existing], 'orders');

    return {
      orderId,
      orderNumber,
      trackingToken,
      tableName: matchedTable.name,
      tableNumber: matchedTable.number,
      items: snapshots,
      subtotal,
      tax,
      taxRatePercent,
      total,
      notes: newOrder.notes,
      status: 'pending',
    };
  },

  updateOrderStatus(orderId: string, status: OrderStatus): void {
    const orders = this.getOrders();
    const now = new Date().toISOString();
    const updated = orders.map((order) =>
      order.id === orderId
        ? {
            ...order,
            status,
            statusHistory: [...order.statusHistory, { status, timestamp: now }],
            updatedAt: now,
          }
        : order,
    );
    writeJson(KEYS.orders, updated, 'orders');
  },

  getOrderByTracking(orderId: string, trackingToken: string): Order | null {
    const found = this.getOrders().find((o) => o.id === orderId);
    if (!found || found.trackingToken !== trackingToken) return null;
    return found;
  },

  seedSampleData(): void {
    this.saveSettings(DEFAULT_RESTAURANT_SETTINGS);
    this.saveCategories(DEFAULT_CATEGORIES);
    this.saveMenuItems(DEFAULT_MENU_ITEMS);
    this.saveTables(DEFAULT_TABLES);
  },

  getDemoUser(): StaffUser | null {
    return readJson<StaffUser | null>(KEYS.demoSession, null);
  },

  setDemoUser(user: StaffUser | null): void {
    if (user) {
      localStorage.setItem(KEYS.demoSession, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEYS.demoSession);
    }
    notify('auth');
  },
};

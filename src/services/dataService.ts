import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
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
  UserRole,
} from '../types/models';
import { generatePublicToken } from '../utils/table';
import { auth, db, functions, isFirebaseConfigured, storage, useCloudFunctions } from './firebase';
import { localStore, subscribeTopic } from './localStore';

function toIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function mapOrderDoc(id: string, data: Record<string, unknown>): Order {
  return {
    id,
    orderNumber: String(data.orderNumber ?? ''),
    trackingToken: String(data.trackingToken ?? ''),
    tableId: String(data.tableId ?? ''),
    tableName: String(data.tableName ?? ''),
    tableNumber: String(data.tableNumber ?? ''),
    tableToken: String(data.tableToken ?? ''),
    items: Array.isArray(data.items) ? (data.items as Order['items']) : [],
    subtotal: Number(data.subtotal ?? 0),
    tax: Number(data.tax ?? 0),
    taxRatePercent: Number(data.taxRatePercent ?? 0),
    total: Number(data.total ?? 0),
    notes: String(data.notes ?? ''),
    status: (data.status as OrderStatus) ?? 'pending',
    statusHistory: Array.isArray(data.statusHistory)
      ? (data.statusHistory as Order['statusHistory'])
      : [],
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

// ---------- Restaurant Settings ----------

export function subscribeRestaurantSettings(
  callback: (settings: RestaurantSettings) => void,
): () => void {
  if (!isFirebaseConfigured || !db) {
    callback(localStore.getSettings());
    return subscribeTopic('settings', () => callback(localStore.getSettings()));
  }

  const refDoc = doc(db, 'restaurants', 'main');
  return onSnapshot(
    refDoc,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data() as Partial<RestaurantSettings>;
        callback({
          ...DEFAULT_RESTAURANT_SETTINGS,
          ...data,
          contact: { ...DEFAULT_RESTAURANT_SETTINGS.contact, ...(data.contact ?? {}) },
          hours: { ...DEFAULT_RESTAURANT_SETTINGS.hours, ...(data.hours ?? {}) },
          theme: { ...DEFAULT_RESTAURANT_SETTINGS.theme, ...(data.theme ?? {}) },
          highlights:
            Array.isArray(data.highlights) && data.highlights.length > 0
              ? data.highlights
              : DEFAULT_RESTAURANT_SETTINGS.highlights,
        });
      } else {
        callback(DEFAULT_RESTAURANT_SETTINGS);
      }
    },
    () => callback(DEFAULT_RESTAURANT_SETTINGS),
  );
}

export async function saveRestaurantSettings(
  settings: RestaurantSettings,
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localStore.saveSettings(settings);
    return;
  }
  await setDoc(
    doc(db, 'restaurants', 'main'),
    { ...settings, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

// ---------- Categories ----------

export function subscribeCategories(
  includeDisabled: boolean,
  callback: (categories: MenuCategory[]) => void,
  onError?: (err: Error) => void,
): () => void {
  if (!isFirebaseConfigured || !db) {
    const emit = () => {
      const all = localStore.getCategories();
      callback(includeDisabled ? all : all.filter((c) => c.enabled));
    };
    emit();
    return subscribeTopic('categories', emit);
  }

  const baseRef = collection(db, 'categories');
  const q = includeDisabled
    ? query(baseRef, orderBy('order', 'asc'))
    : query(baseRef, where('enabled', '==', true));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({
          ...(d.data() as Omit<MenuCategory, 'id'>),
          id: d.id,
        }))
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      callback(list);
    },
    (err) => {
      onError?.(err);
      callback([]);
    },
  );
}

export async function saveCategory(
  category: Omit<MenuCategory, 'id'> & { id?: string },
): Promise<string> {
  if (!isFirebaseConfigured || !db) {
    const categories = localStore.getCategories();
    const id = category.id || `cat-${Date.now()}`;
    const existingIndex = categories.findIndex((c) => c.id === id);
    const next: MenuCategory = {
      id,
      title: category.title,
      subtitle: category.subtitle,
      order: category.order,
      enabled: category.enabled,
      updatedAt: new Date().toISOString(),
    };
    if (existingIndex >= 0) {
      categories[existingIndex] = next;
    } else {
      categories.push(next);
    }
    localStore.saveCategories(categories);
    return id;
  }

  if (category.id) {
    await setDoc(
      doc(db, 'categories', category.id),
      {
        title: category.title,
        subtitle: category.subtitle,
        order: category.order,
        enabled: category.enabled,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    return category.id;
  }

  const created = await addDoc(collection(db, 'categories'), {
    title: category.title,
    subtitle: category.subtitle,
    order: category.order,
    enabled: category.enabled,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return created.id;
}

export async function deleteCategory(categoryId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localStore.saveCategories(
      localStore.getCategories().filter((c) => c.id !== categoryId),
    );
    return;
  }
  await deleteDoc(doc(db, 'categories', categoryId));
}

export async function reorderCategories(categories: MenuCategory[]): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localStore.saveCategories(
      categories.map((cat, index) => ({ ...cat, order: index })),
    );
    return;
  }
  const firestore = db;
  const batch = writeBatch(firestore);
  categories.forEach((cat, index) => {
    batch.update(doc(firestore, 'categories', cat.id), {
      order: index,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
}

// ---------- Menu Items ----------

export function subscribeMenuItems(
  callback: (items: MenuItem[]) => void,
  onError?: (err: Error) => void,
): () => void {
  if (!isFirebaseConfigured || !db) {
    callback(localStore.getMenuItems());
    return subscribeTopic('menuItems', () => callback(localStore.getMenuItems()));
  }

  const q = query(collection(db, 'menuItems'), orderBy('order', 'asc'));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        ...(d.data() as Omit<MenuItem, 'id'>),
        id: d.id,
      }));
      callback(list);
    },
    (err) => {
      onError?.(err);
      callback([]);
    },
  );
}

export async function saveMenuItem(
  item: Omit<MenuItem, 'id'> & { id?: string },
): Promise<string> {
  if (!isFirebaseConfigured || !db) {
    const items = localStore.getMenuItems();
    const id = item.id || `item-${Date.now()}`;
    const existingIndex = items.findIndex((m) => m.id === id);
    const next: MenuItem = {
      ...item,
      id,
      updatedAt: new Date().toISOString(),
    };
    if (existingIndex >= 0) {
      items[existingIndex] = next;
    } else {
      items.push(next);
    }
    localStore.saveMenuItems(items);
    return id;
  }

  const payload = {
    categoryId: item.categoryId,
    name: item.name,
    description: item.description,
    price: Number(item.price),
    dietary: item.dietary,
    image: item.image,
    imageAlt: item.imageAlt || item.name,
    available: item.available,
    featured: item.featured,
    order: item.order,
    updatedAt: serverTimestamp(),
  };

  if (item.id) {
    await setDoc(doc(db, 'menuItems', item.id), payload, { merge: true });
    return item.id;
  }

  const created = await addDoc(collection(db, 'menuItems'), {
    ...payload,
    createdAt: serverTimestamp(),
  });
  return created.id;
}

export async function deleteMenuItem(itemId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localStore.saveMenuItems(
      localStore.getMenuItems().filter((m) => m.id !== itemId),
    );
    return;
  }
  await deleteDoc(doc(db, 'menuItems', itemId));
}

// ---------- Tables & QR ----------

export function subscribeTables(
  includeInactive: boolean,
  callback: (tables: DiningTable[]) => void,
  onError?: (err: Error) => void,
): () => void {
  if (!isFirebaseConfigured || !db) {
    const emit = () => {
      const all = localStore.getTables();
      callback(includeInactive ? all : all.filter((t) => t.active));
    };
    emit();
    return subscribeTopic('tables', emit);
  }

  const baseRef = collection(db, 'tables');
  const q = includeInactive
    ? baseRef
    : query(baseRef, where('active', '==', true));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ ...(d.data() as Omit<DiningTable, 'id'>), id: d.id }))
        .sort((a, b) =>
          a.number.localeCompare(b.number, undefined, { numeric: true }),
        );
      callback(list);
    },
    (err) => {
      onError?.(err);
      callback([]);
    },
  );
}

export async function resolveTableByToken(
  token: string,
): Promise<DiningTable | null> {
  if (!token) return null;

  if (!isFirebaseConfigured || !db) {
    const tables = localStore.getTables();
    return (
      tables.find(
        (t) =>
          t.active &&
          (t.publicToken === token ||
            t.number.toLowerCase() === token.toLowerCase()),
      ) ?? null
    );
  }

  const q = query(
    collection(db, 'tables'),
    where('publicToken', '==', token),
    where('active', '==', true),
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const first = snap.docs[0];
  return { ...(first.data() as Omit<DiningTable, 'id'>), id: first.id };
}

export async function saveTable(
  table: Omit<DiningTable, 'id' | 'publicToken'> & {
    id?: string;
    publicToken?: string;
  },
): Promise<string> {
  const publicToken = table.publicToken || generatePublicToken(16);

  if (!isFirebaseConfigured || !db) {
    const tables = localStore.getTables();
    const id = table.id || `tbl-${Date.now()}`;
    const existingIndex = tables.findIndex((t) => t.id === id);
    const next: DiningTable = {
      id,
      name: table.name,
      number: table.number,
      publicToken,
      active: table.active,
      capacity: table.capacity,
      updatedAt: new Date().toISOString(),
    };
    if (existingIndex >= 0) {
      tables[existingIndex] = next;
    } else {
      tables.push(next);
    }
    localStore.saveTables(tables);
    return id;
  }

  const payload = {
    name: table.name,
    number: table.number,
    publicToken,
    active: table.active,
    capacity: table.capacity ?? 4,
    updatedAt: serverTimestamp(),
  };

  if (table.id) {
    await setDoc(doc(db, 'tables', table.id), payload, { merge: true });
    return table.id;
  }

  const created = await addDoc(collection(db, 'tables'), {
    ...payload,
    createdAt: serverTimestamp(),
  });
  return created.id;
}

export async function deleteTable(tableId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localStore.saveTables(localStore.getTables().filter((t) => t.id !== tableId));
    return;
  }
  await deleteDoc(doc(db, 'tables', tableId));
}

// ---------- Orders ----------

function generateOrderNumber(): string {
  const timePart = Date.now().toString().slice(-4);
  const randPart = String(Math.floor(10 + Math.random() * 90));
  return `ORD-${timePart}${randPart}`;
}

export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  if (!isFirebaseConfigured || !db) {
    return localStore.placeOrder(input);
  }

  // Blaze plan: secure server-side Cloud Function
  if (useCloudFunctions && functions) {
    const callable = httpsCallable<PlaceOrderInput, PlaceOrderResult>(
      functions,
      'placeOrder',
    );
    const response = await callable(input);
    return response.data;
  }

  // Spark (free plan) compatible mode: validate against fresh Firestore docs and
  // write both `orders/{orderId}` and `orderStatus/{trackingToken}` atomically.
  const firestore = db;
  const token = input.tableToken.trim();
  const tableSnap = await getDocs(
    query(
      collection(firestore, 'tables'),
      where('publicToken', '==', token),
      where('active', '==', true),
    ),
  );

  if (tableSnap.empty) {
    throw new Error(
      'This table QR code is inactive or invalid. Please ask staff for assistance.',
    );
  }

  const tableDoc = tableSnap.docs[0];
  const tableData = tableDoc.data();

  const restaurantSnap = await getDoc(doc(firestore, 'restaurants', 'main'));
  const restaurantData = restaurantSnap.data() ?? {};
  const taxRatePercent =
    typeof restaurantData.taxRatePercent === 'number' && restaurantData.taxRatePercent >= 0
      ? restaurantData.taxRatePercent
      : 0;

  const qtyByItem = new Map<string, number>();
  for (const entry of input.items) {
    if (!entry.menuItemId || !Number.isInteger(entry.quantity) || entry.quantity < 1 || entry.quantity > 50) {
      throw new Error('Invalid item or quantity in cart.');
    }
    qtyByItem.set(entry.menuItemId, (qtyByItem.get(entry.menuItemId) ?? 0) + entry.quantity);
  }

  if (qtyByItem.size === 0 || qtyByItem.size > 50) {
    throw new Error('Your cart must contain between 1 and 50 items.');
  }

  const itemSnaps = await Promise.all(
    Array.from(qtyByItem.keys()).map((id) => getDoc(doc(firestore, 'menuItems', id))),
  );

  const categoryIds = new Set<string>();
  itemSnaps.forEach((snap) => {
    if (snap.exists() && typeof snap.data()?.categoryId === 'string') {
      categoryIds.add(snap.data()!.categoryId);
    }
  });

  const catEnabledMap = new Map<string, boolean>();
  await Promise.all(
    Array.from(categoryIds).map(async (catId) => {
      const catSnap = await getDoc(doc(firestore, 'categories', catId));
      catEnabledMap.set(catId, catSnap.exists() && catSnap.data()?.enabled !== false);
    }),
  );

  const snapshots: Order['items'] = [];
  let subtotal = 0;

  for (const snap of itemSnaps) {
    if (!snap.exists()) {
      throw new Error('One of the items in your cart is no longer on the menu.');
    }
    const data = snap.data()!;
    const itemName = String(data.name ?? 'Menu item');
    if (data.available === false || catEnabledMap.get(String(data.categoryId)) === false) {
      throw new Error(`"${itemName}" is currently unavailable. Please remove it from your cart.`);
    }
    const price = Number(data.price);
    if (!Number.isFinite(price) || price < 0) {
      throw new Error(`Invalid price configured for "${itemName}".`);
    }
    const quantity = qtyByItem.get(snap.id)!;
    const lineTotal = Math.round(price * quantity * 100) / 100;
    subtotal += lineTotal;
    snapshots.push({
      menuItemId: snap.id,
      name: itemName,
      price,
      quantity,
      dietary: data.dietary === 'non-veg' ? 'non-veg' : 'veg',
      lineTotal,
    });
  }

  subtotal = Math.round(subtotal * 100) / 100;
  const tax = Math.round(subtotal * (taxRatePercent / 100) * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;
  const notes = (input.notes ?? '').trim().slice(0, 500);
  const orderNumber = generateOrderNumber();
  const trackingToken = generatePublicToken(24);
  const orderRef = doc(collection(firestore, 'orders'));
  const statusRef = doc(firestore, 'orderStatus', trackingToken);
  const initialHistory: Order['statusHistory'] = [
    { status: 'pending', timestamp: new Date().toISOString() },
  ];

  const batch = writeBatch(firestore);
  const sharedFields = {
    orderId: orderRef.id,
    orderNumber,
    trackingToken,
    tableId: tableDoc.id,
    tableName: String(tableData.name ?? `Table ${tableData.number ?? ''}`),
    tableNumber: String(tableData.number ?? ''),
    tableToken: token,
    items: snapshots,
    subtotal,
    tax,
    taxRatePercent,
    total,
    notes,
    status: 'pending' as OrderStatus,
    statusHistory: initialHistory,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  batch.set(orderRef, sharedFields);
  batch.set(statusRef, sharedFields);
  await batch.commit();

  return {
    orderId: orderRef.id,
    orderNumber,
    trackingToken,
    tableName: sharedFields.tableName,
    tableNumber: sharedFields.tableNumber,
    items: snapshots,
    subtotal,
    tax,
    taxRatePercent,
    total,
    notes,
    status: 'pending',
  };
}

export async function fetchOrderStatus(
  orderId: string,
  trackingToken: string,
): Promise<Order | null> {
  if (!isFirebaseConfigured || !db) {
    return localStore.getOrderByTracking(orderId, trackingToken);
  }

  if (useCloudFunctions && functions) {
    const callable = httpsCallable<
      { orderId: string; trackingToken: string },
      Order
    >(functions, 'getOrderStatus');
    const response = await callable({ orderId, trackingToken });
    return response.data;
  }

  const snap = await getDoc(doc(db, 'orderStatus', trackingToken));
  if (!snap.exists()) return null;
  const data = snap.data() as Record<string, unknown>;
  return mapOrderDoc(String(data.orderId ?? orderId), data);
}

export function subscribeOrderStatus(
  orderId: string,
  trackingToken: string,
  callback: (order: Order | null) => void,
  onError?: (err: Error) => void,
): () => void {
  if (!isFirebaseConfigured || !db) {
    const emit = () => callback(localStore.getOrderByTracking(orderId, trackingToken));
    emit();
    return subscribeTopic('orders', emit);
  }

  if (useCloudFunctions) {
    let active = true;
    const load = () => {
      void fetchOrderStatus(orderId, trackingToken)
        .then((res) => {
          if (active) callback(res);
        })
        .catch((err) => {
          if (active) onError?.(err instanceof Error ? err : new Error('Failed to load order'));
        });
    };
    load();
    const interval = window.setInterval(load, 8000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }

  return onSnapshot(
    doc(db, 'orderStatus', trackingToken),
    (snap) => {
      if (!snap.exists()) {
        callback(null);
        return;
      }
      const data = snap.data() as Record<string, unknown>;
      callback(mapOrderDoc(String(data.orderId ?? orderId), data));
    },
    (err) => onError?.(err),
  );
}

export function subscribeOrders(
  callback: (orders: Order[]) => void,
  onError?: (err: Error) => void,
): () => void {
  if (!isFirebaseConfigured || !db) {
    callback(localStore.getOrders());
    return subscribeTopic('orders', () => callback(localStore.getOrders()));
  }

  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      callback(snap.docs.map((d) => mapOrderDoc(d.id, d.data() as Record<string, unknown>)));
    },
    (err) => onError?.(err),
  );
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  currentHistory: Order['statusHistory'] = [],
  trackingToken?: string,
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localStore.updateOrderStatus(orderId, status);
    return;
  }

  const nextHistory = [
    ...currentHistory,
    { status, timestamp: new Date().toISOString() },
  ];

  const batch = writeBatch(db);
  batch.update(doc(db, 'orders', orderId), {
    status,
    statusHistory: nextHistory,
    updatedAt: serverTimestamp(),
  });

  if (trackingToken && !useCloudFunctions) {
    batch.update(doc(db, 'orderStatus', trackingToken), {
      status,
      statusHistory: nextHistory,
      updatedAt: serverTimestamp(),
    });
  }

  await batch.commit();
}

// ---------- Image Uploads (Firebase Storage) ----------

export async function uploadImageAsset(
  file: File,
  folder: 'branding' | 'menu-items',
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, or WebP).');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be smaller than 5 MB.');
  }

  if (!isFirebaseConfigured || !storage) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read selected image.'));
      reader.readAsDataURL(file);
    });
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `${folder}/${Date.now()}-${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

// ---------- Auth & Roles ----------

async function resolveFirebaseStaffUser(user: User): Promise<StaffUser | null> {
  if (!db) return null;
  const tokenResult = await user.getIdTokenResult();
  const claimRole = tokenResult.claims.role as UserRole | undefined;

  const userSnap = await getDoc(doc(db, 'users', user.uid));
  const profile = userSnap.data();
  const docRole = profile?.role as UserRole | undefined;
  const isActive = profile ? profile.active !== false : true;

  const role = claimRole ?? (isActive ? docRole : undefined);
  if (!role || (role !== 'admin' && role !== 'reception')) {
    return null;
  }

  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: String(profile?.displayName ?? user.displayName ?? user.email ?? 'Staff'),
    role,
    active: isActive,
  };
}

export function subscribeAuthState(
  callback: (user: StaffUser | null, loading: boolean) => void,
): () => void {
  if (!isFirebaseConfigured || !auth) {
    callback(localStore.getDemoUser(), false);
    return subscribeTopic('auth', () => callback(localStore.getDemoUser(), false));
  }

  return onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) {
      callback(null, false);
      return;
    }
    try {
      const staff = await resolveFirebaseStaffUser(fbUser);
      callback(staff, false);
    } catch {
      callback(null, false);
    }
  });
}

export async function signInStaff(
  email: string,
  password: string,
): Promise<StaffUser> {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase is not configured yet. Use Demo Mode quick sign-in below.');
  }

  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  const staff = await resolveFirebaseStaffUser(cred.user);
  if (!staff) {
    await signOut(auth);
    throw new Error(
      'This account does not have admin or reception access. Please contact the restaurant owner.',
    );
  }
  return staff;
}

export function signInDemoStaff(role: UserRole): StaffUser {
  const user: StaffUser = {
    uid: `demo-${role}`,
    email: role === 'admin' ? 'admin@demo.local' : 'reception@demo.local',
    displayName: role === 'admin' ? 'Demo Owner (Admin)' : 'Demo Reception Staff',
    role,
    active: true,
  };
  localStore.setDemoUser(user);
  return user;
}

export async function signOutStaff(): Promise<void> {
  if (!isFirebaseConfigured || !auth) {
    localStore.setDemoUser(null);
    return;
  }
  await signOut(auth);
}

// ---------- Seeding Helper ----------

export async function seedSampleRestaurantData(): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    localStore.seedSampleData();
    return;
  }

  const firestore = db;
  const batch = writeBatch(firestore);
  batch.set(doc(firestore, 'restaurants', 'main'), {
    ...DEFAULT_RESTAURANT_SETTINGS,
    updatedAt: serverTimestamp(),
  });

  DEFAULT_CATEGORIES.forEach((cat) => {
    batch.set(doc(firestore, 'categories', cat.id), {
      title: cat.title,
      subtitle: cat.subtitle,
      order: cat.order,
      enabled: cat.enabled,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  DEFAULT_MENU_ITEMS.forEach((item) => {
    batch.set(doc(firestore, 'menuItems', item.id), {
      categoryId: item.categoryId,
      name: item.name,
      description: item.description,
      price: item.price,
      dietary: item.dietary,
      image: item.image,
      imageAlt: item.imageAlt,
      available: item.available,
      featured: item.featured,
      order: item.order,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  DEFAULT_TABLES.forEach((tbl) => {
    batch.set(doc(firestore, 'tables', tbl.id), {
      name: tbl.name,
      number: tbl.number,
      publicToken: tbl.publicToken,
      active: tbl.active,
      capacity: tbl.capacity ?? 4,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  await batch.commit();
}

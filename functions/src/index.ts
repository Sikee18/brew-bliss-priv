import * as admin from 'firebase-admin';
import * as crypto from 'crypto';
import { onCall, HttpsError } from 'firebase-functions/v2/https';

admin.initializeApp();
const db = admin.firestore();

const REGION = 'asia-south1';

interface PlaceOrderItemInput {
  menuItemId: string;
  quantity: number;
}

interface PlaceOrderRequest {
  tableToken: string;
  items: PlaceOrderItemInput[];
  notes?: string;
}

interface OrderItemSnapshot {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  dietary: 'veg' | 'non-veg';
  lineTotal: number;
}

function generateTrackingToken(): string {
  return crypto.randomBytes(18).toString('base64url');
}

function formatOrderNumber(sequence: number): string {
  return `ORD-${String(sequence).padStart(4, '0')}`;
}

/**
 * Verifies the caller is an authenticated admin user.
 */
async function assertAdmin(uid: string | undefined, tokenRole: unknown): Promise<void> {
  if (!uid) {
    throw new HttpsError('unauthenticated', 'Please sign in to perform this action.');
  }
  if (tokenRole === 'admin') {
    return;
  }
  const userSnap = await db.collection('users').doc(uid).get();
  const data = userSnap.data();
  if (!data || data.active !== true || data.role !== 'admin') {
    throw new HttpsError('permission-denied', 'Admin access is required.');
  }
}

/**
 * Securely places a customer order:
 * - Verifies the table public token exists and is active.
 * - Fetches authoritative prices & availability from Firestore menuItems.
 * - Rejects unavailable, disabled, or invalid items.
 * - Computes subtotal, tax, and total strictly on the server.
 * - Saves immutable item snapshots and returns a secret trackingToken.
 */
export const placeOrder = onCall({ region: REGION }, async (request) => {
  const payload = (request.data ?? {}) as Partial<PlaceOrderRequest>;
  const tableToken = typeof payload.tableToken === 'string' ? payload.tableToken.trim() : '';
  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  const notes = typeof payload.notes === 'string' ? payload.notes.trim().slice(0, 500) : '';

  if (!tableToken || tableToken.length < 4 || tableToken.length > 64) {
    throw new HttpsError(
      'invalid-argument',
      'A valid table QR code is required to place an order.',
    );
  }

  if (rawItems.length === 0 || rawItems.length > 50) {
    throw new HttpsError('invalid-argument', 'Your cart must contain between 1 and 50 items.');
  }

  // Combine duplicate item IDs and validate quantities
  const quantityByItemId = new Map<string, number>();
  for (const entry of rawItems) {
    const id = typeof entry?.menuItemId === 'string' ? entry.menuItemId.trim() : '';
    const qty = Number(entry?.quantity);
    if (!id || !Number.isInteger(qty) || qty < 1 || qty > 50) {
      throw new HttpsError('invalid-argument', 'Invalid item or quantity in cart.');
    }
    quantityByItemId.set(id, (quantityByItemId.get(id) ?? 0) + qty);
  }

  // 1. Validate table token is active
  const tableQuery = await db
    .collection('tables')
    .where('publicToken', '==', tableToken)
    .where('active', '==', true)
    .limit(1)
    .get();

  if (tableQuery.empty) {
    throw new HttpsError(
      'failed-precondition',
      'This table QR code is inactive or invalid. Please ask staff for assistance.',
    );
  }

  const tableDoc = tableQuery.docs[0];
  const tableData = tableDoc.data();

  // 2. Load restaurant tax settings
  const restaurantSnap = await db.collection('restaurants').doc('main').get();
  const restaurantData = restaurantSnap.data() ?? {};
  const taxRatePercent =
    typeof restaurantData.taxRatePercent === 'number' && restaurantData.taxRatePercent >= 0
      ? restaurantData.taxRatePercent
      : 0;

  // 3. Validate menu items and build authoritative snapshots
  const itemIds = Array.from(quantityByItemId.keys());
  const itemRefs = itemIds.map((id) => db.collection('menuItems').doc(id));
  const itemSnaps = await db.getAll(...itemRefs);

  // Check categories to ensure disabled categories can't be ordered
  const categoryIds = new Set<string>();
  for (const snap of itemSnaps) {
    if (snap.exists) {
      const catId = snap.data()?.categoryId;
      if (typeof catId === 'string') {
        categoryIds.add(catId);
      }
    }
  }
  const categoryEnabledMap = new Map<string, boolean>();
  if (categoryIds.size > 0) {
    const catRefs = Array.from(categoryIds).map((id) => db.collection('categories').doc(id));
    const catSnaps = await db.getAll(...catRefs);
    for (const snap of catSnaps) {
      categoryEnabledMap.set(snap.id, snap.exists && snap.data()?.enabled !== false);
    }
  }

  const snapshots: OrderItemSnapshot[] = [];
  let subtotal = 0;

  for (const snap of itemSnaps) {
    if (!snap.exists) {
      throw new HttpsError('not-found', 'One of the items in your cart is no longer available.');
    }
    const itemData = snap.data()!;
    const itemName = String(itemData.name ?? 'Menu item');
    const isAvailable = itemData.available !== false;
    const isCategoryEnabled = categoryEnabledMap.get(String(itemData.categoryId)) !== false;

    if (!isAvailable || !isCategoryEnabled) {
      throw new HttpsError(
        'failed-precondition',
        `"${itemName}" is currently unavailable. Please remove it from your cart.`,
      );
    }

    const price = Number(itemData.price);
    if (!Number.isFinite(price) || price < 0) {
      throw new HttpsError('internal', `Invalid price configured for "${itemName}".`);
    }

    const quantity = quantityByItemId.get(snap.id)!;
    const lineTotal = Math.round(price * quantity * 100) / 100;
    subtotal += lineTotal;

    snapshots.push({
      menuItemId: snap.id,
      name: itemName,
      price,
      quantity,
      dietary: itemData.dietary === 'non-veg' ? 'non-veg' : 'veg',
      lineTotal,
    });
  }

  subtotal = Math.round(subtotal * 100) / 100;
  const tax = Math.round(subtotal * (taxRatePercent / 100) * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;
  const trackingToken = generateTrackingToken();

  // 4. Atomically increment order number and write order
  const counterRef = db.collection('counters').doc('orders');
  const orderRef = db.collection('orders').doc();

  const orderNumber = await db.runTransaction(async (tx) => {
    const counterSnap = await tx.get(counterRef);
    const currentSeq = counterSnap.exists ? Number(counterSnap.data()?.sequence ?? 1000) : 1000;
    const nextSeq = currentSeq + 1;
    const generatedNumber = formatOrderNumber(nextSeq);
    const now = admin.firestore.FieldValue.serverTimestamp();

    tx.set(counterRef, { sequence: nextSeq, updatedAt: now }, { merge: true });
    tx.set(orderRef, {
      orderNumber: generatedNumber,
      trackingToken,
      tableId: tableDoc.id,
      tableName: String(tableData.name ?? `Table ${tableData.number ?? ''}`),
      tableNumber: String(tableData.number ?? ''),
      tableToken,
      items: snapshots,
      subtotal,
      tax,
      taxRatePercent,
      total,
      notes,
      status: 'pending',
      statusHistory: [
        {
          status: 'pending',
          timestamp: new Date().toISOString(),
        },
      ],
      createdAt: now,
      updatedAt: now,
    });

    return generatedNumber;
  });

  return {
    orderId: orderRef.id,
    orderNumber,
    trackingToken,
    tableName: String(tableData.name ?? `Table ${tableData.number ?? ''}`),
    tableNumber: String(tableData.number ?? ''),
    items: snapshots,
    subtotal,
    tax,
    taxRatePercent,
    total,
    notes,
    status: 'pending',
  };
});

/**
 * Allows a guest to check the live status of their own order
 * using the secret trackingToken returned when the order was placed.
 */
export const getOrderStatus = onCall({ region: REGION }, async (request) => {
  const orderId = typeof request.data?.orderId === 'string' ? request.data.orderId.trim() : '';
  const trackingToken =
    typeof request.data?.trackingToken === 'string' ? request.data.trackingToken.trim() : '';

  if (!orderId || !trackingToken) {
    throw new HttpsError('invalid-argument', 'Missing order tracking details.');
  }

  const orderSnap = await db.collection('orders').doc(orderId).get();
  if (!orderSnap.exists) {
    throw new HttpsError('not-found', 'Order not found.');
  }

  const data = orderSnap.data()!;
  if (data.trackingToken !== trackingToken) {
    throw new HttpsError('permission-denied', 'Invalid tracking link.');
  }

  return {
    id: orderSnap.id,
    orderNumber: data.orderNumber,
    tableName: data.tableName,
    tableNumber: data.tableNumber,
    items: data.items,
    subtotal: data.subtotal,
    tax: data.tax ?? 0,
    taxRatePercent: data.taxRatePercent ?? 0,
    total: data.total,
    notes: data.notes ?? '',
    status: data.status,
    statusHistory: data.statusHistory ?? [],
    createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? null,
    updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() ?? null,
  };
});

/**
 * Admin-only callable to assign a staff role ('admin' | 'reception')
 * both as a Firebase Auth custom claim and in `users/{uid}`.
 */
export const setStaffRole = onCall({ region: REGION }, async (request) => {
  await assertAdmin(request.auth?.uid, request.auth?.token?.role);

  const email = typeof request.data?.email === 'string' ? request.data.email.trim().toLowerCase() : '';
  const role = request.data?.role === 'admin' ? 'admin' : 'reception';
  const displayName =
    typeof request.data?.displayName === 'string' ? request.data.displayName.trim() : '';
  const active = request.data?.active !== false;

  if (!email) {
    throw new HttpsError('invalid-argument', 'Staff email address is required.');
  }

  const userRecord = await admin.auth().getUserByEmail(email);
  await admin.auth().setCustomUserClaims(userRecord.uid, { role: active ? role : null });

  await db.collection('users').doc(userRecord.uid).set(
    {
      uid: userRecord.uid,
      email: userRecord.email,
      displayName: displayName || userRecord.displayName || email.split('@')[0],
      role,
      active,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  return { uid: userRecord.uid, email: userRecord.email, role, active };
});

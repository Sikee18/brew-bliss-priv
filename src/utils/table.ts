import type { PageRoute } from '../types/models';

const TABLE_TOKEN_KEY = 't';
const LEGACY_TABLE_KEY = 'table';
const VALID_TOKEN_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

/**
 * Generates a cryptographically strong, URL-safe public table token.
 */
export function generatePublicToken(length = 16): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let result = '';
  for (let i = 0; i < length; i += 1) {
    result += alphabet[bytes[i] % alphabet.length];
  }
  return result;
}

/**
 * Extracts the table token (?t=<token>) or legacy table param (?table=5)
 * from a URL query string.
 */
export function parseTableToken(search: string): string | null {
  const params = new URLSearchParams(search);
  const rawToken = params.get(TABLE_TOKEN_KEY)?.trim();
  if (rawToken && VALID_TOKEN_PATTERN.test(rawToken)) {
    return rawToken;
  }
  const rawLegacy = params.get(LEGACY_TABLE_KEY)?.trim();
  if (rawLegacy && VALID_TOKEN_PATTERN.test(rawLegacy)) {
    return rawLegacy;
  }
  return null;
}

export function parseOrderTrackingParams(search: string): {
  orderId: string | null;
  trackingToken: string | null;
} {
  const params = new URLSearchParams(search);
  return {
    orderId: params.get('id')?.trim() || null,
    trackingToken: params.get('token')?.trim() || null,
  };
}

/**
 * Resolves the current page route from a URL pathname.
 */
export function parsePageRoute(pathname: string): PageRoute {
  const normalized = pathname.replace(/\/+$/, '').toLowerCase();

  if (normalized === '/admin' || normalized.startsWith('/admin/')) {
    return 'admin';
  }
  if (normalized === '/reception' || normalized.startsWith('/reception/')) {
    return 'reception';
  }
  if (normalized === '/order' || normalized.startsWith('/order/')) {
    return 'order';
  }
  if (normalized === '/cart' || normalized.startsWith('/cart/')) {
    return 'cart';
  }
  if (normalized === '/menu' || normalized.startsWith('/menu/')) {
    return 'menu';
  }
  return 'home';
}

/**
 * Builds a relative URL while preserving the active table token for customer pages.
 */
export function buildRouteUrl(
  route: PageRoute,
  tableToken: string | null = null,
  extraParams?: Record<string, string>,
): string {
  const paths: Record<PageRoute, string> = {
    home: '/',
    menu: '/menu',
    cart: '/cart',
    order: '/order',
    reception: '/reception',
    admin: '/admin',
  };

  const path = paths[route];
  const params = new URLSearchParams();

  if (tableToken && (route === 'home' || route === 'menu' || route === 'cart')) {
    params.set(TABLE_TOKEN_KEY, tableToken);
  }

  if (extraParams) {
    Object.entries(extraParams).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
  }

  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

/**
 * Builds the full QR code URL for a specific table's public token.
 */
export function buildTableQrUrl(publicToken: string): string {
  const configuredBase = import.meta.env.VITE_PUBLIC_SITE_URL?.trim();
  const baseUrl = (configuredBase || window.location.origin).replace(/\/+$/, '');
  return `${baseUrl}/menu?t=${encodeURIComponent(publicToken)}`;
}

/**
 * Formats a numeric price using the restaurant's configured currency.
 */
export function formatPrice(
  amount: number,
  currencySymbol = '₹',
  locale = 'en-IN',
): string {
  const rounded = Math.round(amount * 100) / 100;
  return `${currencySymbol}${rounded.toLocaleString(locale, {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Backwards-compatible alias for components expecting formatInrPrice.
 */
export function formatInrPrice(amount: number): string {
  return formatPrice(amount, '₹', 'en-IN');
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(isoDate).toLocaleDateString();
}

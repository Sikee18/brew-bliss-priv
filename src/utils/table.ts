import type { PageRoute } from "../types/menu";

const TABLE_PARAM_KEY = "table";
const VALID_TABLE_PATTERN = /^[a-zA-Z0-9-]{1,10}$/;

/**
 * Extracts and validates the table identifier from a query string.
 */
export function parseTableNumber(search: string): string | null {
  const params = new URLSearchParams(search);
  const raw = params.get(TABLE_PARAM_KEY)?.trim();

  if (!raw || !VALID_TABLE_PATTERN.test(raw)) {
    return null;
  }

  return raw.toUpperCase();
}

/**
 * Resolves the current page route from a URL pathname.
 */
export function parsePageRoute(pathname: string): PageRoute {
  const normalized = pathname.replace(/\/+$/, "").toLowerCase();

  if (normalized.endsWith("/cart")) {
    return "cart";
  }

  if (normalized.endsWith("/menu")) {
    return "menu";
  }

  return "home";
}

/**
 * Builds a relative URL while preserving the active table number.
 */
export function buildRouteUrl(
  route: PageRoute,
  tableNumber: string | null,
): string {
  const paths: Record<PageRoute, string> = {
    home: "/",
    menu: "/menu",
    cart: "/cart",
  };

  const path = paths[route];

  if (!tableNumber) {
    return path;
  }

  const params = new URLSearchParams({
    [TABLE_PARAM_KEY]: tableNumber,
  });

  return `${path}?${params.toString()}`;
}

/**
 * Formats a numeric price in Indian Rupees.
 */
export function formatInrPrice(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

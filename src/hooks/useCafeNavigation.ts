import { useCallback, useEffect, useState } from 'react';
import { resolveTableByToken } from '../services/dataService';
import type { DiningTable, PageRoute } from '../types/models';
import {
  buildRouteUrl,
  parseOrderTrackingParams,
  parsePageRoute,
  parseTableToken,
} from '../utils/table';

interface CafeNavigationState {
  route: PageRoute;
  tableToken: string | null;
  activeTable: DiningTable | null;
  tableLoading: boolean;
  tableError: string | null;
  orderId: string | null;
  trackingToken: string | null;
  navigate: (nextRoute: PageRoute, extraParams?: Record<string, string>) => void;
}

/**
 * Manages client-side navigation while preserving the table QR token (?t=<token>)
 * across customer route transitions and resolving it securely against the database.
 */
export function useCafeNavigation(): CafeNavigationState {
  const [route, setRoute] = useState<PageRoute>(() =>
    parsePageRoute(window.location.pathname),
  );
  const [tableToken, setTableToken] = useState<string | null>(() =>
    parseTableToken(window.location.search),
  );
  const [trackingParams, setTrackingParams] = useState(() =>
    parseOrderTrackingParams(window.location.search),
  );
  const [activeTable, setActiveTable] = useState<DiningTable | null>(null);
  const [tableLoading, setTableLoading] = useState(false);
  const [tableError, setTableError] = useState<string | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(parsePageRoute(window.location.pathname));
      const nextToken = parseTableToken(window.location.search);
      if (nextToken) {
        setTableToken(nextToken);
      }
      setTrackingParams(parseOrderTrackingParams(window.location.search));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!tableToken) {
      setActiveTable(null);
      setTableError(null);
      setTableLoading(false);
      return;
    }

    setTableLoading(true);
    setTableError(null);

    resolveTableByToken(tableToken)
      .then((table) => {
        if (cancelled) return;
        if (table) {
          setActiveTable(table);
          setTableError(null);
        } else {
          setActiveTable(null);
          setTableError('This table QR code is inactive or invalid.');
        }
      })
      .catch(() => {
        if (cancelled) return;
        setActiveTable(null);
        setTableError('Could not verify table QR code. Please check your connection.');
      })
      .finally(() => {
        if (!cancelled) setTableLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [tableToken]);

  const navigate = useCallback(
    (nextRoute: PageRoute, extraParams?: Record<string, string>) => {
      const targetUrl = buildRouteUrl(nextRoute, tableToken, extraParams);
      const currentUrl = `${window.location.pathname}${window.location.search}`;

      if (targetUrl !== currentUrl) {
        window.history.pushState({}, '', targetUrl);
      }

      if (nextRoute === 'order' && extraParams) {
        setTrackingParams({
          orderId: extraParams.id || null,
          trackingToken: extraParams.token || null,
        });
      }

      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [tableToken],
  );

  return {
    route,
    tableToken,
    activeTable,
    tableLoading,
    tableError,
    orderId: trackingParams.orderId,
    trackingToken: trackingParams.trackingToken,
    navigate,
  };
}

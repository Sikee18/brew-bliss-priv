import { useCallback, useEffect, useState } from 'react';
import type { PageRoute } from '../types/menu';
import { buildRouteUrl, parsePageRoute, parseTableNumber } from '../utils/table';

interface CafeNavigationState {
  route: PageRoute;
  tableNumber: string | null;
  navigate: (nextRoute: PageRoute) => void;
}

/**
 * Manages client-side navigation between Home and Menu while preserving
 * the QR table query parameter (e.g. ?table=5) across route transitions.
 */
export function useCafeNavigation(): CafeNavigationState {
  const [route, setRoute] = useState<PageRoute>(() =>
    parsePageRoute(window.location.pathname),
  );
  const [tableNumber, setTableNumber] = useState<string | null>(() =>
    parseTableNumber(window.location.search),
  );

  useEffect(() => {
    const handlePopState = () => {
      setRoute(parsePageRoute(window.location.pathname));
      setTableNumber(parseTableNumber(window.location.search));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback(
    (nextRoute: PageRoute) => {
      const targetUrl = buildRouteUrl(nextRoute, tableNumber);
      const currentUrl = `${window.location.pathname}${window.location.search}`;

      if (targetUrl !== currentUrl) {
        window.history.pushState({}, '', targetUrl);
      }

      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [tableNumber],
  );

  return { route, tableNumber, navigate };
}

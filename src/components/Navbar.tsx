import type { MouseEvent } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import type { DiningTable, PageRoute } from '../types/models';
import { buildRouteUrl } from '../utils/table';
import { BrandLogo } from './BrandLogo';
import { TableBadge } from './TableBadge';
import './Navbar.css';

interface NavbarProps {
  activeRoute: PageRoute;
  tableToken: string | null;
  activeTable: DiningTable | null;
  onNavigate: (route: PageRoute) => void;
  cartCount: number;
}

export function Navbar({
  activeRoute,
  tableToken,
  activeTable,
  onNavigate,
  cartCount,
}: NavbarProps) {
  const { settings } = useRestaurant();

  const handleLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    route: PageRoute,
  ) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();
    onNavigate(route);
  };

  return (
    <header className="bb-navbar">
      <div className="bb-container bb-navbar__inner">
        <a
          href={buildRouteUrl('home', tableToken)}
          className="bb-navbar__brand"
          onClick={(event) => handleLinkClick(event, 'home')}
          aria-label={`${settings.name} Home`}
        >
          <BrandLogo tone="dark" />
        </a>

        <nav className="bb-navbar__nav" aria-label="Primary navigation">
          <a
            href={buildRouteUrl('home', tableToken)}
            className={`bb-navbar__link ${
              activeRoute === 'home' ? 'bb-navbar__link--active' : ''
            }`}
            aria-current={activeRoute === 'home' ? 'page' : undefined}
            onClick={(event) => handleLinkClick(event, 'home')}
          >
            Home
          </a>

          <a
            href={buildRouteUrl('menu', tableToken)}
            className={`bb-navbar__link ${
              activeRoute === 'menu' ? 'bb-navbar__link--active' : ''
            }`}
            aria-current={activeRoute === 'menu' ? 'page' : undefined}
            onClick={(event) => handleLinkClick(event, 'menu')}
          >
            Menu
          </a>

          <a
            href={buildRouteUrl('cart', tableToken)}
            className={`bb-navbar__link bb-navbar__cart-link ${
              activeRoute === 'cart' ? 'bb-navbar__link--active' : ''
            }`}
            aria-current={activeRoute === 'cart' ? 'page' : undefined}
            aria-label={`Shopping cart, ${cartCount} items`}
            onClick={(event) => handleLinkClick(event, 'cart')}
          >
            Cart
            <span className="bb-navbar__cart-count">{cartCount}</span>
          </a>
        </nav>

        <div className="bb-navbar__status">
          {activeTable ? (
            <TableBadge tableNumber={activeTable.number} variant="compact" />
          ) : (
            <span className="bb-navbar__guest-note">General Menu</span>
          )}
        </div>
      </div>
    </header>
  );
}

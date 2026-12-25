import type { MouseEvent } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import type { DiningTable, PageRoute } from '../types/models';
import { buildRouteUrl } from '../utils/table';
import { BrandLogo } from './BrandLogo';
import './Footer.css';

interface FooterProps {
  tableToken: string | null;
  activeTable: DiningTable | null;
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ tableToken, activeTable, onNavigate }: FooterProps) {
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
    <footer className="bb-footer">
      <div className="bb-container bb-footer__inner">
        <div className="bb-footer__brand">
          <BrandLogo tone="light" />
          <p className="bb-footer__tagline">{settings.description}</p>
          {(settings.contact.phone || settings.contact.address) && (
            <div style={{ marginTop: '0.75rem', fontSize: '0.875rem', opacity: 0.8 }}>
              {settings.contact.address && <p>{settings.contact.address}</p>}
              {settings.contact.phone && <p>{settings.contact.phone}</p>}
            </div>
          )}
        </div>

        <div className="bb-footer__meta">
          <div className="bb-footer__col">
            <h2 className="bb-footer__heading">Explore</h2>
            <a
              href={buildRouteUrl('home', tableToken)}
              className="bb-footer__link"
              onClick={(event) => handleLinkClick(event, 'home')}
            >
              Home
            </a>
            <a
              href={buildRouteUrl('menu', tableToken)}
              className="bb-footer__link"
              onClick={(event) => handleLinkClick(event, 'menu')}
            >
              Menu
            </a>
            <a
              href={buildRouteUrl('cart', tableToken)}
              className="bb-footer__link"
              onClick={(event) => handleLinkClick(event, 'cart')}
            >
              Cart
            </a>
          </div>

          <div className="bb-footer__col">
            <h2 className="bb-footer__heading">Hours</h2>
            <p className="bb-footer__text">{settings.hours.weekdays}</p>
            <p className="bb-footer__text">{settings.hours.weekends}</p>
          </div>

          <div className="bb-footer__col">
            <h2 className="bb-footer__heading">Staff</h2>
            <a
              href={buildRouteUrl('reception')}
              className="bb-footer__link"
              onClick={(event) => handleLinkClick(event, 'reception')}
            >
              Reception
            </a>
            <a
              href={buildRouteUrl('admin')}
              className="bb-footer__link"
              onClick={(event) => handleLinkClick(event, 'admin')}
            >
              Admin
            </a>
          </div>
        </div>
      </div>

      <div className="bb-container bb-footer__bottom">
        <p>© {new Date().getFullYear()} {settings.name}</p>
        <p>
          {activeTable
            ? `Viewing digital menu for ${activeTable.name}`
            : 'Scan the QR code on your table to place an order'}
        </p>
      </div>
    </footer>
  );
}

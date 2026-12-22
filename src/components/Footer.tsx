import type { MouseEvent } from 'react';
import type { PageRoute } from '../types/menu';
import { buildRouteUrl } from '../utils/table';
import { BrandLogo } from './BrandLogo';
import './Footer.css';

interface FooterProps {
  tableNumber: string | null;
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ tableNumber, onNavigate }: FooterProps) {
  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, route: PageRoute) => {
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
          <p className="bb-footer__tagline">
            Small-batch roasted coffee, handcrafted beverages, and freshly plated
            comforts crafted to slow down your day.
          </p>
        </div>

        <div className="bb-footer__meta">
          <div className="bb-footer__col">
            <h2 className="bb-footer__heading">Explore</h2>
            <a
              href={buildRouteUrl('home', tableNumber)}
              className="bb-footer__link"
              onClick={(event) => handleLinkClick(event, 'home')}
            >
              Home
            </a>
            <a
              href={buildRouteUrl('menu', tableNumber)}
              className="bb-footer__link"
              onClick={(event) => handleLinkClick(event, 'menu')}
            >
              Menu
            </a>
          </div>

          <div className="bb-footer__col">
            <h2 className="bb-footer__heading">Hours</h2>
            <p className="bb-footer__text">Mon – Fri: 8:00 AM – 10:30 PM</p>
            <p className="bb-footer__text">Sat – Sun: 8:30 AM – 11:30 PM</p>
          </div>
        </div>
      </div>

      <div className="bb-container bb-footer__bottom">
        <p>© {new Date().getFullYear()} Brew &amp; Bliss Cafe</p>
        <p>
          {tableNumber
            ? `Viewing digital menu for Table ${tableNumber}`
            : 'Scan the QR code on your table to personalize your visit'}
        </p>
      </div>
    </footer>
  );
}

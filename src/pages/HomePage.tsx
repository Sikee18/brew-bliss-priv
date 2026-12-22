import heroCafeImage from '../assets/images/hero-cafe.jpg';
import { FoodCard } from '../components/FoodCard';
import { TableBadge } from '../components/TableBadge';
import { FEATURED_MENU_ITEMS } from '../data/menuData';
import type { PageRoute } from '../types/menu';
import './HomePage.css';

interface HomePageProps {
  tableNumber: string | null;
  onNavigate: (route: PageRoute) => void;
}

export function HomePage({ tableNumber, onNavigate }: HomePageProps) {
  return (
    <div className="bb-home">
      <section className="bb-hero" aria-labelledby="hero-heading">
        <img
          src={heroCafeImage}
          alt="Warm sunlit espresso bar interior at Brew & Bliss"
          className="bb-hero__bg"
        />
        <div className="bb-hero__overlay" aria-hidden="true" />

        <div className="bb-container bb-hero__content">
          {tableNumber ? (
            <TableBadge tableNumber={tableNumber} variant="banner" />
          ) : (
            <span className="bb-hero__eyebrow">Artisan Cafe &amp; Roastery</span>
          )}

          <h1 id="hero-heading" className="bb-hero__title">
            Your Perfect Coffee Moment
          </h1>

          <p className="bb-hero__description">
            Welcome to Brew &amp; Bliss — where single-origin roasts, velvety
            espresso pours, and handcrafted cafe plates come together in a warm,
            unhurried space made for every conversation.
          </p>

          <div className="bb-hero__actions">
            <button
              type="button"
              className="bb-btn bb-btn--primary"
              onClick={() => onNavigate('menu')}
            >
              Explore Our Menu
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M5 12H19M13 6L19 12L13 18"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </section>

      <section className="bb-highlights" aria-label="Cafe philosophy">
        <div className="bb-container bb-highlights__grid">
          <div className="bb-highlights__item">
            <span className="bb-highlights__num">01</span>
            <h2 className="bb-highlights__title">Small-Batch Roasted</h2>
            <p className="bb-highlights__text">
              Specialty Arabica beans roasted fresh each week for balanced notes
              of caramel, toasted nut, and dark cocoa.
            </p>
          </div>
          <div className="bb-highlights__item">
            <span className="bb-highlights__num">02</span>
            <h2 className="bb-highlights__title">Crafted to Order</h2>
            <p className="bb-highlights__text">
              From 18-hour cold brew to wood-fired sourdough and brioche, every
              cup and plate is prepared when you visit.
            </p>
          </div>
          <div className="bb-highlights__item">
            <span className="bb-highlights__num">03</span>
            <h2 className="bb-highlights__title">Warm Table Hospitality</h2>
            <p className="bb-highlights__text">
              {tableNumber
                ? `Welcome to Table ${tableNumber} — browse our curated menu at your own pace.`
                : 'Take a seat, unwind, and explore our full digital menu right from your table.'}
            </p>
          </div>
        </div>
      </section>

      <section className="bb-featured" aria-labelledby="featured-heading">
        <div className="bb-container">
          <div className="bb-section-head">
            <span className="bb-section-head__eyebrow">Signature Picks</span>
            <h2 id="featured-heading" className="bb-section-head__title">
              Featured Menu
            </h2>
            <p className="bb-section-head__subtitle">
              A handpicked glimpse of our most-loved coffees, chilled refreshers,
              savory plates, and house desserts.
            </p>
          </div>

          <div className="bb-menu-grid">
            {FEATURED_MENU_ITEMS.map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>

          <div className="bb-featured__cta">
            <button
              type="button"
              className="bb-btn bb-btn--secondary"
              onClick={() => onNavigate('menu')}
            >
              View Full Menu
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

import { FoodCard } from '../components/FoodCard';
import { TableBadge } from '../components/TableBadge';
import { useRestaurant } from '../context/RestaurantContext';
import type { DiningTable, PageRoute } from '../types/models';
import './HomePage.css';

interface HomePageProps {
  activeTable: DiningTable | null;
  onNavigate: (route: PageRoute) => void;
}

export function HomePage({ activeTable, onNavigate }: HomePageProps) {
  const { settings, categories, menuItems } = useRestaurant();

  const enabledCategoryIds = new Set(
    categories.filter((c) => c.enabled).map((c) => c.id),
  );
  const featuredItems = menuItems
    .filter((item) => item.featured && enabledCategoryIds.has(item.categoryId))
    .slice(0, 6);

  return (
    <div className="bb-home">
      <section className="bb-hero" aria-labelledby="hero-heading">
        {settings.bannerUrl && (
          <img
            src={settings.bannerUrl}
            alt={`${settings.name} interior`}
            className="bb-hero__bg"
          />
        )}
        <div className="bb-hero__overlay" aria-hidden="true" />

        <div className="bb-container bb-hero__content">
          {activeTable ? (
            <TableBadge tableNumber={activeTable.number} variant="banner" />
          ) : (
            <span className="bb-hero__eyebrow">{settings.tagline}</span>
          )}

          <h1 id="hero-heading" className="bb-hero__title">
            {settings.heroTitle}
          </h1>

          <p className="bb-hero__description">{settings.description}</p>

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

      {settings.highlights.length > 0 && (
        <section className="bb-highlights" aria-label="Restaurant philosophy">
          <div className="bb-container bb-highlights__grid">
            {settings.highlights.slice(0, 3).map((highlight, idx) => (
              <div className="bb-highlights__item" key={`${highlight.title}-${idx}`}>
                <span className="bb-highlights__num">0{idx + 1}</span>
                <h2 className="bb-highlights__title">{highlight.title}</h2>
                <p className="bb-highlights__text">
                  {idx === 2 && activeTable
                    ? `Welcome to ${activeTable.name} — browse our curated menu and place your order directly from your table.`
                    : highlight.text}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {featuredItems.length > 0 && (
        <section className="bb-featured" aria-labelledby="featured-heading">
          <div className="bb-container">
            <div className="bb-section-head">
              <span className="bb-section-head__eyebrow">Signature Picks</span>
              <h2 id="featured-heading" className="bb-section-head__title">
                Featured Menu
              </h2>
              <p className="bb-section-head__subtitle">
                A handpicked glimpse of our most-loved items, prepared fresh to order.
              </p>
            </div>

            <div className="bb-menu-grid">
              {featuredItems.map((item) => (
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
      )}
    </div>
  );
}

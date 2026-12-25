import { useState } from 'react';
import { FoodCard } from '../components/FoodCard';
import { TableBadge } from '../components/TableBadge';
import { VegIndicator } from '../components/VegIndicator';
import { useRestaurant } from '../context/RestaurantContext';
import type { DiningTable } from '../types/models';
import './MenuPage.css';

interface MenuPageProps {
  activeTable: DiningTable | null;
  tableError: string | null;
}

type DietaryFilter = 'all' | 'veg' | 'non-veg';
type PriceFilter = 'all' | 'under-200' | '200-300' | '301-400' | 'above-400';

export function MenuPage({ activeTable, tableError }: MenuPageProps) {
  const { settings, categories, menuItems, loading } = useRestaurant();
  const [searchQuery, setSearchQuery] = useState('');
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>('all');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');

  const enabledCategories = categories.filter((c) => c.enabled);
  const enabledCategoryIds = new Set(enabledCategories.map((c) => c.id));
  const visibleItems = menuItems.filter((item) =>
    enabledCategoryIds.has(item.categoryId),
  );

  const filteredItems = visibleItems.filter((item) => {
    const queryLower = searchQuery.toLowerCase();
    const matchesSearch =
      item.name.toLowerCase().includes(queryLower) ||
      item.description.toLowerCase().includes(queryLower);

    const matchesDietary =
      dietaryFilter === 'all' || item.dietary === dietaryFilter;

    let matchesPrice = true;
    switch (priceFilter) {
      case 'under-200':
        matchesPrice = item.price < 200;
        break;
      case '200-300':
        matchesPrice = item.price >= 200 && item.price <= 300;
        break;
      case '301-400':
        matchesPrice = item.price >= 301 && item.price <= 400;
        break;
      case 'above-400':
        matchesPrice = item.price > 400;
        break;
    }

    return matchesSearch && matchesDietary && matchesPrice;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setDietaryFilter('all');
    setPriceFilter('all');
  };

  const hasActiveFilters =
    searchQuery !== '' || dietaryFilter !== 'all' || priceFilter !== 'all';

  return (
    <div className="bb-menu-page">
      <section className="bb-menu-hero" aria-labelledby="menu-heading">
        <div className="bb-container bb-menu-hero__inner">
          <div className="bb-menu-hero__text">
            {activeTable ? (
              <TableBadge tableNumber={activeTable.number} variant="banner" />
            ) : (
              <span className="bb-menu-hero__eyebrow">{settings.name}</span>
            )}
            <h1 id="menu-heading" className="bb-menu-hero__title">
              Our Menu
            </h1>
            <p className="bb-menu-hero__subtitle">
              {activeTable
                ? `Welcome to ${activeTable.name}. Browse our menu, add items to your cart, and order straight to your table.`
                : settings.tagline}
            </p>
          </div>

          <div className="bb-menu-legend" aria-label="Dietary legend">
            <VegIndicator dietary="veg" showLabel />
            <VegIndicator dietary="non-veg" showLabel />
          </div>
        </div>
      </section>

      <div className="bb-container bb-menu-sections">
        {tableError && (
          <div className="qr-alert qr-alert--warning" role="alert" style={{ marginBottom: '1.5rem' }}>
            {tableError} You can browse the menu, or scan an active table QR code to place an order.
          </div>
        )}

        <section
          className="bb-menu-filters"
          aria-label="Menu search and filters"
        >
          <div className="bb-menu-search">
            <input
              id="menu-search"
              name="search"
              type="search"
              placeholder="Search dishes, drinks, desserts..."
              aria-label="Search menu items"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <div className="bb-menu-filter-controls">
            <select
              id="menu-dietary-filter"
              name="dietary"
              aria-label="Filter by dietary preference"
              value={dietaryFilter}
              onChange={(event) =>
                setDietaryFilter(event.target.value as DietaryFilter)
              }
            >
              <option value="all">All Items</option>
              <option value="veg">Vegetarian</option>
              <option value="non-veg">Non-Vegetarian</option>
            </select>

            <select
              id="menu-price-filter"
              name="price"
              aria-label="Filter by price"
              value={priceFilter}
              onChange={(event) =>
                setPriceFilter(event.target.value as PriceFilter)
              }
            >
              <option value="all">Any Price</option>
              <option value="under-200">Under {settings.currencySymbol}200</option>
              <option value="200-300">
                {settings.currencySymbol}200 – {settings.currencySymbol}300
              </option>
              <option value="301-400">
                {settings.currencySymbol}301 – {settings.currencySymbol}400
              </option>
              <option value="above-400">Above {settings.currencySymbol}400</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                className="bb-menu-clear-filters"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            )}
          </div>

          <p className="bb-menu-result-count" aria-live="polite">
            Showing {filteredItems.length} of {visibleItems.length} items
          </p>
        </section>

        {loading ? (
          <div className="bb-menu-empty">
            <h2>Loading menu...</h2>
            <p>Fetching today&apos;s fresh offerings.</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bb-menu-empty">
            <h2>{visibleItems.length === 0 ? 'Menu coming soon' : 'No items found'}</h2>
            <p>
              {visibleItems.length === 0
                ? 'The restaurant is currently updating its menu.'
                : 'Try another search or change your filters.'}
            </p>
            {hasActiveFilters && (
              <button type="button" onClick={clearFilters}>
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          enabledCategories.map((category) => {
            const items = filteredItems.filter(
              (item) => item.categoryId === category.id,
            );

            if (items.length === 0) return null;

            return (
              <section
                key={category.id}
                id={category.id}
                className="bb-menu-category"
                aria-labelledby={`heading-${category.id}`}
              >
                <header className="bb-menu-category__header">
                  <h2
                    id={`heading-${category.id}`}
                    className="bb-menu-category__title"
                  >
                    {category.title}
                  </h2>
                  {category.subtitle && (
                    <p className="bb-menu-category__subtitle">
                      {category.subtitle}
                    </p>
                  )}
                </header>

                <div className="bb-menu-grid">
                  {items.map((item) => (
                    <FoodCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}

import { useState } from "react";
import { FoodCard } from "../components/FoodCard";
import { TableBadge } from "../components/TableBadge";
import { VegIndicator } from "../components/VegIndicator";
import { MENU_CATEGORIES, MENU_ITEMS } from "../data/menuData";
import "./MenuPage.css";

interface MenuPageProps {
  tableNumber: string | null;
}

type DietaryFilter = "all" | "veg" | "non-veg";
type PriceFilter = "all" | "under-200" | "200-300" | "301-400" | "above-400";

export function MenuPage({ tableNumber }: MenuPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>("all");
  const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");

  const filteredItems = MENU_ITEMS.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDietary =
      dietaryFilter === "all" || item.dietary === dietaryFilter;

    let matchesPrice = true;

    switch (priceFilter) {
      case "under-200":
        matchesPrice = item.price < 200;
        break;
      case "200-300":
        matchesPrice = item.price >= 200 && item.price <= 300;
        break;
      case "301-400":
        matchesPrice = item.price >= 301 && item.price <= 400;
        break;
      case "above-400":
        matchesPrice = item.price > 400;
        break;
    }

    return matchesSearch && matchesDietary && matchesPrice;
  });

  const clearFilters = () => {
    setSearchQuery("");
    setDietaryFilter("all");
    setPriceFilter("all");
  };

  const hasActiveFilters =
    searchQuery !== "" || dietaryFilter !== "all" || priceFilter !== "all";

  return (
    <div className="bb-menu-page">
      <section className="bb-menu-hero" aria-labelledby="menu-heading">
        <div className="bb-container bb-menu-hero__inner">
          <div className="bb-menu-hero__text">
            {tableNumber ? (
              <TableBadge tableNumber={tableNumber} variant="banner" />
            ) : (
              <span className="bb-menu-hero__eyebrow">
                Brew &amp; Bliss Collection
              </span>
            )}
            <h1 id="menu-heading" className="bb-menu-hero__title">
              Our Menu
            </h1>
            <p className="bb-menu-hero__subtitle">
              {tableNumber
                ? `Welcome to Table ${tableNumber}. Explore our handcrafted beverages, savory cafe classics, and freshly made desserts.`
                : "Explore our handcrafted coffees, chilled refreshers, savory cafe classics, and freshly made desserts."}
            </p>
          </div>

          <div className="bb-menu-legend" aria-label="Dietary legend">
            <VegIndicator dietary="veg" showLabel />
            <VegIndicator dietary="non-veg" showLabel />
          </div>
        </div>
      </section>

      <div className="bb-container bb-menu-sections">
        <section
          className="bb-menu-filters"
          aria-label="Menu search and filters"
        >
          <div className="bb-menu-search">
            <input
              type="search"
              placeholder="Search coffee, pasta, desserts..."
              aria-label="Search menu items"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <div className="bb-menu-filter-controls">
            <select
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
              aria-label="Filter by price"
              value={priceFilter}
              onChange={(event) =>
                setPriceFilter(event.target.value as PriceFilter)
              }
            >
              <option value="all">Any Price</option>
              <option value="under-200">Under ₹200</option>
              <option value="200-300">₹200 – ₹300</option>
              <option value="301-400">₹301 – ₹400</option>
              <option value="above-400">Above ₹400</option>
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
            Showing {filteredItems.length} of {MENU_ITEMS.length} items
          </p>
        </section>

        {filteredItems.length === 0 ? (
          <div className="bb-menu-empty">
            <h2>No items found</h2>
            <p>Try another search or change your filters.</p>
            <button type="button" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        ) : (
          MENU_CATEGORIES.map((category) => {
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
                  <p className="bb-menu-category__subtitle">
                    {category.subtitle}
                  </p>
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

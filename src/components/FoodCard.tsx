import { useCart } from '../context/CartContext';
import { useRestaurant } from '../context/RestaurantContext';
import type { MenuItem } from '../types/models';
import { VegIndicator } from './VegIndicator';
import './FoodCard.css';

interface FoodCardProps {
  item: MenuItem;
}

export function FoodCard({ item }: FoodCardProps) {
  const { addToCart, cartItems } = useCart();
  const { formatMoney } = useRestaurant();

  const cartItem = cartItems.find((entry) => entry.item.id === item.id);
  const isAvailable = item.available !== false;

  return (
    <article
      className="bb-food-card"
      style={!isAvailable ? { opacity: 0.72 } : undefined}
    >
      <div className="bb-food-card__media" style={{ position: 'relative' }}>
        {item.image ? (
          <img
            src={item.image}
            alt={item.imageAlt || item.name}
            className="bb-food-card__image"
            loading="lazy"
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              minHeight: 190,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--color-beige)',
              color: 'var(--color-text-muted)',
              fontWeight: 600,
            }}
          >
            {item.name}
          </div>
        )}
        {!isAvailable && (
          <span
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              background: 'rgba(30, 20, 15, 0.85)',
              color: '#fff',
              fontSize: '0.75rem',
              fontWeight: 600,
              padding: '0.28rem 0.65rem',
              borderRadius: '999px',
            }}
          >
            Unavailable
          </span>
        )}
      </div>

      <div className="bb-food-card__body">
        <div className="bb-food-card__header">
          <h3 className="bb-food-card__title">{item.name}</h3>
          <VegIndicator dietary={item.dietary} />
        </div>

        <p className="bb-food-card__description">{item.description}</p>

        <div className="bb-food-card__footer">
          <span className="bb-food-card__price">{formatMoney(item.price)}</span>
          <span className="bb-food-card__diet-text">
            {item.dietary === 'veg' ? 'Veg' : 'Non-Veg'}
          </span>
        </div>

        <button
          type="button"
          className="bb-food-card__add-button"
          disabled={!isAvailable}
          onClick={() => addToCart(item)}
          style={
            !isAvailable
              ? { cursor: 'not-allowed', opacity: 0.6 }
              : undefined
          }
        >
          {!isAvailable
            ? 'Currently Unavailable'
            : cartItem
              ? `Add More (${cartItem.quantity})`
              : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
}

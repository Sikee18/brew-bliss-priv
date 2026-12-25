import { useState } from 'react';
import { TableBadge } from '../components/TableBadge';
import { useCart } from '../context/CartContext';
import { useRestaurant } from '../context/RestaurantContext';
import { placeOrder } from '../services/dataService';
import type { DiningTable, PageRoute } from '../types/models';
import './CartPage.css';

interface CartPageProps {
  tableToken: string | null;
  activeTable: DiningTable | null;
  tableError: string | null;
  onContinueShopping: () => void;
  onOrderPlaced: (route: PageRoute, params: Record<string, string>) => void;
}

export function CartPage({
  tableToken,
  activeTable,
  tableError,
  onContinueShopping,
  onOrderPlaced,
}: CartPageProps) {
  const { settings, formatMoney } = useRestaurant();
  const {
    cartItems,
    orderNotes,
    setOrderNotes,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    cartTotal,
    cartCount,
    clearCart,
  } = useCart();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const taxRate = settings.taxRatePercent ?? 0;
  const estimatedTax = Math.round(cartTotal * (taxRate / 100) * 100) / 100;
  const estimatedTotal = Math.round((cartTotal + estimatedTax) * 100) / 100;

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0 || submitting) return;
    setError(null);

    if (!activeTable || !tableToken) {
      setError(
        tableError ||
          'Please scan the QR code on your table before placing an order so our staff know where to serve you.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await placeOrder({
        tableToken: activeTable.publicToken || tableToken,
        items: cartItems.map((entry) => ({
          menuItemId: entry.item.id,
          quantity: entry.quantity,
        })),
        notes: orderNotes,
      });

      clearCart();
      onOrderPlaced('order', {
        id: result.orderId,
        token: result.trackingToken,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to place your order right now. Please try again.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bb-cart-page">
      <section className="bb-cart-hero">
        <div className="bb-container">
          {activeTable && (
            <TableBadge tableNumber={activeTable.number} variant="banner" />
          )}
          <h1>Your Cart</h1>
          <p>
            Review your selections, add any special requests, and send your order to the kitchen.
          </p>
        </div>
      </section>

      <div className="bb-container bb-cart-content">
        {cartItems.length === 0 ? (
          <div className="bb-cart-empty">
            <h2>Your cart is empty</h2>
            <p>Looks like you haven&apos;t added anything yet.</p>
            <button type="button" onClick={onContinueShopping}>
              Explore Menu
            </button>
          </div>
        ) : (
          <>
            <div className="bb-cart-items">
              {cartItems.map(({ item, quantity }) => (
                <article className="bb-cart-item" key={item.id}>
                  <img
                    src={item.image}
                    alt={item.imageAlt || item.name}
                    className="bb-cart-item__image"
                  />

                  <div className="bb-cart-item__details">
                    <h2>{item.name}</h2>
                    <p>{formatMoney(item.price)}</p>

                    <div className="bb-cart-item__actions">
                      <div className="bb-cart-quantity">
                        <button
                          type="button"
                          onClick={() => decreaseQuantity(item.id)}
                          aria-label={`Decrease ${item.name} quantity`}
                        >
                          −
                        </button>

                        <span>{quantity}</span>

                        <button
                          type="button"
                          onClick={() => increaseQuantity(item.id)}
                          aria-label={`Increase ${item.name} quantity`}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="bb-cart-remove"
                        onClick={() => removeFromCart(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <strong className="bb-cart-item__subtotal">
                    {formatMoney(item.price * quantity)}
                  </strong>
                </article>
              ))}

              <div
                style={{
                  marginTop: '1rem',
                  padding: '1rem',
                  background: 'var(--color-white)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-beige-border)',
                }}
              >
                <label
                  htmlFor="order-notes"
                  style={{
                    display: 'block',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    marginBottom: '0.45rem',
                  }}
                >
                  Order Notes (optional)
                </label>
                <textarea
                  id="order-notes"
                  rows={3}
                  maxLength={500}
                  placeholder="E.g. less sugar, oat milk, no ice, allergy info..."
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--color-beige-border)',
                    fontFamily: 'inherit',
                    fontSize: '0.95rem',
                    resize: 'vertical',
                  }}
                />
              </div>
            </div>

            <aside className="bb-cart-summary">
              <h2>Order Summary</h2>

              <div>
                <span>Total Items</span>
                <strong>{cartCount}</strong>
              </div>

              <div>
                <span>Subtotal</span>
                <strong>{formatMoney(cartTotal)}</strong>
              </div>

              {taxRate > 0 && (
                <div>
                  <span>Tax ({taxRate}%)</span>
                  <strong>{formatMoney(estimatedTax)}</strong>
                </div>
              )}

              <div className="bb-cart-summary__total">
                <span>Estimated Total</span>
                <strong>{formatMoney(estimatedTotal)}</strong>
              </div>

              {activeTable ? (
                <p style={{ fontSize: '0.85rem', color: '#2e7d32', fontWeight: 600 }}>
                  Ordering for {activeTable.name} (No account required)
                </p>
              ) : (
                <p style={{ fontSize: '0.85rem', color: '#a14b00', fontWeight: 600 }}>
                  No active table detected. Scan your table QR code to order.
                </p>
              )}

              {error && (
                <div className="qr-alert qr-alert--error" role="alert">
                  {error}
                </div>
              )}

              <p style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                Final prices and totals are verified securely when your order is placed.
              </p>

              <button
                type="button"
                disabled={submitting || !activeTable}
                onClick={() => void handlePlaceOrder()}
                style={
                  submitting || !activeTable
                    ? { opacity: 0.6, cursor: 'not-allowed' }
                    : undefined
                }
              >
                {submitting ? 'Placing Order...' : 'Place Order'}
              </button>
            </aside>

            <button
              type="button"
              className="bb-cart-continue"
              onClick={onContinueShopping}
            >
              Continue Shopping
            </button>
          </>
        )}
      </div>
    </div>
  );
}

import { useState } from "react";
import { TableBadge } from "../components/TableBadge";
import { useCart } from "../context/CartContext";
import { formatInrPrice } from "../utils/table";
import "./CartPage.css";

interface CartPageProps {
  tableNumber: string | null;
  onContinueShopping: () => void;
}

export function CartPage({ tableNumber, onContinueShopping }: CartPageProps) {
  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    cartTotal,
    cartCount,
    clearCart,
  } = useCart();

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState("");

  const handlePlaceOrder = () => {
    if (cartItems.length === 0) return;

    const newOrderId = `BB${Date.now().toString().slice(-8)}`;

    setOrderId(newOrderId);
    setOrderPlaced(true);
    clearCart();
  };

  return (
    <div className="bb-cart-page">
      <section className="bb-cart-hero">
        <div className="bb-container">
          {tableNumber && (
            <TableBadge tableNumber={tableNumber} variant="banner" />
          )}
          <h1>{orderPlaced ? "Order Confirmation" : "Your Cart"}</h1>
          <p>
            {orderPlaced
              ? "Your coffee moment is getting ready!"
              : "Review your selections before placing your order."}
          </p>
        </div>
      </section>

      <div className="bb-container bb-cart-content">
        {orderPlaced ? (
          <div className="bb-order-success">
            <div className="bb-order-success__icon">✓</div>

            <h2>Order Placed Successfully!</h2>

            <p>Thank you for ordering with Brew & Bliss.</p>

            <div className="bb-order-success__details">
              <span>Order ID</span>
              <strong>{orderId}</strong>

              {tableNumber && (
                <>
                  <span>Table Number</span>
                  <strong>{tableNumber}</strong>
                </>
              )}
            </div>

            <p>Your order has been received in this demo.</p>

            <button
              type="button"
              onClick={() => {
                setOrderPlaced(false);
                onContinueShopping();
              }}
            >
              Order More
            </button>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="bb-cart-empty">
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added anything yet.</p>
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
                    alt={item.imageAlt}
                    className="bb-cart-item__image"
                  />

                  <div className="bb-cart-item__details">
                    <h2>{item.name}</h2>
                    <p>{formatInrPrice(item.price)}</p>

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
                    {formatInrPrice(item.price * quantity)}
                  </strong>
                </article>
              ))}
            </div>

            <aside className="bb-cart-summary">
              <h2>Order Summary</h2>

              <div>
                <span>Total Items</span>
                <strong>{cartCount}</strong>
              </div>

              <div className="bb-cart-summary__total">
                <span>Subtotal</span>
                <strong>{formatInrPrice(cartTotal)}</strong>
              </div>

              <p>
                Taxes and other charges, if applicable, will be calculated
                later.
              </p>

              <button type="button" onClick={handlePlaceOrder}>
                Place Order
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

import { useEffect, useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { subscribeOrderStatus } from '../services/dataService';
import type { Order, OrderStatus } from '../types/models';
import './OrderTrackingPage.css';

interface OrderTrackingPageProps {
  orderId: string | null;
  trackingToken: string | null;
  onOrderMore: () => void;
}

const PROGRESS_STEPS: Array<{ key: OrderStatus; label: string; desc: string }> = [
  { key: 'pending', label: 'Order Received', desc: 'Waiting for reception confirmation' },
  {
    key: 'accepted',
    label: 'Accepted',
    desc: 'Confirmed by our team — your order will be brought to your table shortly!',
  },
];

export function OrderTrackingPage({
  orderId,
  trackingToken,
  onOrderMore,
}: OrderTrackingPageProps) {
  const { settings, formatMoney } = useRestaurant();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId || !trackingToken) {
      setError('Order tracking link is missing or incomplete.');
      setLoading(false);
      return;
    }

    const unsub = subscribeOrderStatus(
      orderId,
      trackingToken,
      (result) => {
        if (!result) {
          setError('Order not found or invalid tracking link.');
        } else {
          setOrder(result);
          setError(null);
        }
        setLoading(false);
      },
      (err) => {
        setError(err.message || 'Unable to fetch order status right now.');
        setLoading(false);
      },
    );

    return unsub;
  }, [orderId, trackingToken]);

  if (loading) {
    return (
      <div className="bb-container qr-track-page">
        <div className="qr-track-card">
          <h1>Loading your order...</h1>
          <p>Fetching the latest update from {settings.name}.</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bb-container qr-track-page">
        <div className="qr-track-card">
          <h1>Order Not Found</h1>
          <p>{error || 'We could not load this order.'}</p>
          <button type="button" className="qr-btn qr-btn--primary" onClick={onOrderMore}>
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  const isRejected = order.status === 'rejected';
  const rawStepIdx = PROGRESS_STEPS.findIndex((s) => s.key === order.status);
  // Treat any legacy post-accepted statuses (preparing/ready/served) as Accepted
  const currentStepIdx = !isRejected && rawStepIdx === -1 ? PROGRESS_STEPS.length - 1 : rawStepIdx;
  const displayBadge = isRejected
    ? 'Order Rejected'
    : order.status === 'pending'
      ? 'PENDING'
      : 'ACCEPTED';

  return (
    <div className="bb-container qr-track-page">
      <div className="qr-track-card">
        <div className="qr-track-header">
          <div className={`qr-track-badge ${isRejected ? 'qr-track-badge--rejected' : ''}`}>
            {displayBadge}
          </div>
          <h1>Thank you for ordering!</h1>
          <p className="qr-track-order-num">
            Order <strong>{order.orderNumber}</strong> · {order.tableName}
          </p>
        </div>

        {isRejected ? (
          <div className="qr-alert qr-alert--error">
            Sorry, the restaurant was unable to accept this order. Please speak with our staff at the counter for assistance.
          </div>
        ) : (
          <ol className="qr-track-steps">
            {PROGRESS_STEPS.map((step, index) => {
              const completed = index <= currentStepIdx;
              const isCurrent = index === currentStepIdx;
              return (
                <li
                  key={step.key}
                  className={`qr-track-step ${completed ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`}
                >
                  <span className="qr-track-dot">{completed ? '✓' : index + 1}</span>
                  <div>
                    <strong>{step.label}</strong>
                    <p>{step.desc}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        <div className="qr-track-summary">
          <h2>Order Details</h2>
          <ul>
            {order.items.map((item) => (
              <li key={item.menuItemId}>
                <span>
                  {item.quantity} × {item.name}
                </span>
                <strong>{formatMoney(item.lineTotal)}</strong>
              </li>
            ))}
          </ul>

          {order.notes && (
            <div className="qr-track-notes">
              <strong>Notes:</strong> {order.notes}
            </div>
          )}

          <div className="qr-track-totals">
            <div>
              <span>Subtotal</span>
              <span>{formatMoney(order.subtotal)}</span>
            </div>
            {order.tax > 0 && (
              <div>
                <span>Tax ({order.taxRatePercent}%)</span>
                <span>{formatMoney(order.tax)}</span>
              </div>
            )}
            <div className="qr-track-grand-total">
              <span>Total</span>
              <strong>{formatMoney(order.total)}</strong>
            </div>
          </div>
        </div>

        <p className="qr-track-live-note">
          This page updates automatically as our team updates your order status.
        </p>

        <button type="button" className="qr-btn qr-btn--primary" onClick={onOrderMore}>
          Order More Items
        </button>
      </div>
    </div>
  );
}

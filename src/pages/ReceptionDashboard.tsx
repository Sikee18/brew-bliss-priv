import { useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmModal } from '../components/ConfirmModal';
import { StaffLogin } from '../components/StaffLogin';
import { useAuth } from '../context/AuthContext';
import { useRestaurant } from '../context/RestaurantContext';
import { subscribeOrders, updateOrderStatus } from '../services/dataService';
import { isFirebaseConfigured } from '../services/firebase';
import type { Order, OrderStatus, PageRoute } from '../types/models';
import { playNewOrderChime } from '../utils/sound';
import { formatRelativeTime } from '../utils/table';

interface ReceptionDashboardProps {
  onNavigate: (route: PageRoute) => void;
}

type OrderFilter = 'pending' | 'accepted' | 'rejected' | 'all';

export function ReceptionDashboard({ onNavigate }: ReceptionDashboardProps) {
  const { user, loading: authLoading, isStaff, isAdmin, signOut } = useAuth();
  const { settings, formatMoney } = useRestaurant();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<OrderFilter>('pending');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Order | null>(null);

  const initialLoadDoneRef = useRef(false);
  const notifiedOrderIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!isStaff) return;

    setLoading(true);
    const unsub = subscribeOrders(
      (nextOrders) => {
        if (!initialLoadDoneRef.current) {
          // Seed notified IDs with existing orders so we don't chime on page load.
          nextOrders.forEach((order) => notifiedOrderIdsRef.current.add(order.id));
          initialLoadDoneRef.current = true;
        } else {
          let hasNewPending = false;
          nextOrders.forEach((order) => {
            if (order.status === 'pending' && !notifiedOrderIdsRef.current.has(order.id)) {
              notifiedOrderIdsRef.current.add(order.id);
              hasNewPending = true;
            }
          });
          if (hasNewPending && soundEnabled) {
            playNewOrderChime();
          }
        }
        setOrders(nextOrders);
        setError(null);
        setLoading(false);
      },
      (err) => {
        setError(err.message || 'Unable to load live orders.');
        setLoading(false);
      },
    );

    return unsub;
  }, [isStaff, soundEnabled]);

  const counts = useMemo(() => {
    const map: Record<OrderFilter, number> = {
      pending: 0,
      accepted: 0,
      rejected: 0,
      all: orders.length,
    };
    orders.forEach((o) => {
      if (o.status === 'pending') map.pending += 1;
      else if (o.status === 'rejected') map.rejected += 1;
      else map.accepted += 1;
    });
    return map;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (filter === 'all') return orders;
    if (filter === 'pending') return orders.filter((o) => o.status === 'pending');
    if (filter === 'rejected') return orders.filter((o) => o.status === 'rejected');
    return orders.filter((o) => o.status !== 'pending' && o.status !== 'rejected');
  }, [orders, filter]);

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    setUpdatingId(order.id);
    setError(null);
    try {
      await updateOrderStatus(order.id, nextStatus, order.statusHistory, order.trackingToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (authLoading) {
    return <div className="qr-login-screen">Checking staff session...</div>;
  }

  if (!isStaff || !user) {
    return (
      <StaffLogin
        title="Reception Dashboard"
        requiredRole="reception"
        onNavigate={onNavigate}
      />
    );
  }

  const filterTabs: Array<{ key: OrderFilter; label: string }> = [
    { key: 'pending', label: `Pending (${counts.pending})` },
    { key: 'accepted', label: `Accepted (${counts.accepted})` },
    { key: 'rejected', label: `Rejected (${counts.rejected})` },
    { key: 'all', label: `All History (${counts.all})` },
  ];

  return (
    <div className="qr-portal-shell">
      <header className="qr-portal-topbar">
        <div className="qr-portal-brand">
          <div>
            <h1>{settings.name} — Reception</h1>
            <span>Signed in as {user.displayName} ({user.role})</span>
          </div>
        </div>

        <div className="qr-portal-topbar-actions">
          <button
            type="button"
            className="qr-btn qr-btn--ghost qr-btn--sm"
            onClick={() => setSoundEnabled((prev) => !prev)}
          >
            {soundEnabled ? '🔔 Sound On' : '🔕 Muted'}
          </button>
          <button
            type="button"
            className="qr-btn qr-btn--ghost qr-btn--sm"
            onClick={() => playNewOrderChime()}
          >
            Test Chime
          </button>
          {isAdmin && (
            <button
              type="button"
              className="qr-btn qr-btn--primary qr-btn--sm"
              onClick={() => onNavigate('admin')}
            >
              Admin Dashboard
            </button>
          )}
          <button
            type="button"
            className="qr-btn qr-btn--ghost qr-btn--sm"
            onClick={() => onNavigate('home')}
          >
            Customer Site
          </button>
          <button
            type="button"
            className="qr-btn qr-btn--danger qr-btn--sm"
            onClick={() => void signOut()}
          >
            Sign Out
          </button>
        </div>
      </header>

      <main className="qr-portal-main">
        {!isFirebaseConfigured && (
          <div className="qr-demo-banner">
            <strong>Demo Mode:</strong> Live orders are synced across browser tabs using local storage. Connect your client&apos;s Firebase project in <code>.env</code> for production.
          </div>
        )}

        {error && (
          <div className="qr-alert qr-alert--error" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
          <div className="qr-pill-tabs" role="tablist" aria-label="Filter orders by status">
            {filterTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={filter === tab.key}
                className={`qr-pill-tab ${filter === tab.key ? 'is-active' : ''}`}
                onClick={() => setFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="qr-card qr-empty-state">
            <h3>Connecting to live order feed...</h3>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="qr-card qr-empty-state">
            <h3>No orders in this view</h3>
            <p>New orders placed from table QR codes will appear here automatically.</p>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))',
              gap: '1rem',
            }}
          >
            {filteredOrders.map((order) => {
              const busy = updatingId === order.id;
              return (
                <article
                  key={order.id}
                  className="qr-card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.85rem',
                    borderColor: order.status === 'pending' ? '#e3a829' : undefined,
                    borderWidth: order.status === 'pending' ? 2 : 1,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <div>
                      <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                        {order.orderNumber}
                      </h2>
                      <p style={{ fontSize: '0.88rem', color: '#5c4e44' }}>
                        <strong>{order.tableName}</strong> · {formatRelativeTime(order.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`qr-status-pill qr-status-pill--${
                        order.status === 'pending' || order.status === 'rejected'
                          ? order.status
                          : 'accepted'
                      }`}
                    >
                      {order.status === 'pending' || order.status === 'rejected'
                        ? order.status
                        : 'accepted'}
                    </span>
                  </div>

                  <ul style={{ listStyle: 'none', margin: 0, padding: '0.6rem 0', borderTop: '1px solid #efe7de', borderBottom: '1px solid #efe7de', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {order.items.map((item) => (
                      <li
                        key={item.menuItemId}
                        style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.92rem' }}
                      >
                        <span>
                          <strong>{item.quantity}×</strong> {item.name}
                        </span>
                        <span>{formatMoney(item.lineTotal)}</span>
                      </li>
                    ))}
                  </ul>

                  {order.notes && (
                    <div
                      style={{
                        background: '#fff8e1',
                        border: '1px solid #f0d78c',
                        borderRadius: 8,
                        padding: '0.55rem 0.75rem',
                        fontSize: '0.86rem',
                      }}
                    >
                      <strong>Customer Note:</strong> {order.notes}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.98rem' }}>
                    <span>Total</span>
                    <span>{formatMoney(order.total)}</span>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: 'auto' }}>
                    {order.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          className="qr-btn qr-btn--success qr-btn--sm"
                          disabled={busy}
                          onClick={() => void handleStatusChange(order, 'accepted')}
                        >
                          Accept Order
                        </button>
                        <button
                          type="button"
                          className="qr-btn qr-btn--danger qr-btn--sm"
                          disabled={busy}
                          onClick={() => setRejectTarget(order)}
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <ConfirmModal
        open={Boolean(rejectTarget)}
        title={`Reject ${rejectTarget?.orderNumber ?? 'Order'}?`}
        message={`Are you sure you want to reject this order for ${rejectTarget?.tableName ?? 'this table'}? The customer will see the order as rejected.`}
        confirmLabel="Reject Order"
        danger
        onCancel={() => setRejectTarget(null)}
        onConfirm={() => {
          if (rejectTarget) {
            void handleStatusChange(rejectTarget, 'rejected');
          }
          setRejectTarget(null);
        }}
      />
    </div>
  );
}

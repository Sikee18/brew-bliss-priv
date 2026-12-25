import { useEffect, useMemo, useState } from 'react';
import { AdminMenuTab } from '../components/admin/AdminMenuTab';
import { AdminOrdersTab } from '../components/admin/AdminOrdersTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';
import { AdminTablesTab } from '../components/admin/AdminTablesTab';
import { StaffLogin } from '../components/StaffLogin';
import { useAuth } from '../context/AuthContext';
import { useRestaurant } from '../context/RestaurantContext';
import {
  seedSampleRestaurantData,
  subscribeOrders,
  subscribeTables,
} from '../services/dataService';
import { isFirebaseConfigured } from '../services/firebase';
import type { DiningTable, Order, PageRoute } from '../types/models';

interface AdminDashboardProps {
  onNavigate: (route: PageRoute) => void;
}

type AdminTab = 'overview' | 'orders' | 'menu' | 'tables' | 'settings';

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const { user, loading: authLoading, isAdmin, signOut } = useAuth();
  const { settings, categories, menuItems, formatMoney } = useRestaurant();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [tables, setTables] = useState<DiningTable[]>([]);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    const unsubOrders = subscribeOrders(setOrders);
    const unsubTables = subscribeTables(true, setTables);
    return () => {
      unsubOrders();
      unsubTables();
    };
  }, [isAdmin]);

  const metrics = useMemo(() => {
    const today = new Date().toDateString();
    const todayOrders = orders.filter(
      (o) => new Date(o.createdAt).toDateString() === today && o.status !== 'rejected',
    );
    const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
    const pendingCount = orders.filter((o) => o.status === 'pending').length;
    return {
      todayOrders: todayOrders.length,
      todayRevenue,
      pendingCount,
      activeTables: tables.filter((t) => t.active).length,
      availableItems: menuItems.filter((i) => i.available).length,
    };
  }, [orders, tables, menuItems]);

  if (authLoading) {
    return <div className="qr-login-screen">Checking admin session...</div>;
  }

  if (!isAdmin || !user) {
    return (
      <StaffLogin
        title="Admin Dashboard"
        requiredRole="admin"
        onNavigate={onNavigate}
      />
    );
  }

  const tabs: Array<{ key: AdminTab; label: string }> = [
    { key: 'overview', label: 'Overview' },
    { key: 'orders', label: `Orders (${orders.length})` },
    { key: 'menu', label: `Menu (${menuItems.length})` },
    { key: 'tables', label: `Tables & QR (${tables.length})` },
    { key: 'settings', label: 'Settings' },
  ];

  return (
    <div className="qr-portal-shell">
      <header className="qr-portal-topbar">
        <div className="qr-portal-brand">
          <div>
            <h1>{settings.name} — Admin</h1>
            <span>Signed in as {user.displayName}</span>
          </div>
        </div>

        <div className="qr-portal-topbar-actions">
          <button
            type="button"
            className="qr-btn qr-btn--primary qr-btn--sm"
            onClick={() => onNavigate('reception')}
          >
            Reception View
          </button>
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
            <strong>Demo Mode:</strong> Changes are saved in browser local storage so you can test everything before connecting a client&apos;s Firebase project.
          </div>
        )}

        <nav className="qr-pill-tabs" style={{ marginBottom: '1.25rem' }} aria-label="Admin sections">
          {tabs.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`qr-pill-tab ${tab === item.key ? 'is-active' : ''}`}
              onClick={() => setTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {tab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: '1rem',
              }}
            >
              <div className="qr-card">
                <div style={{ fontSize: '0.82rem', color: '#6b5b51' }}>Today&apos;s Orders</div>
                <div style={{ fontSize: '1.85rem', fontWeight: 700 }}>{metrics.todayOrders}</div>
              </div>
              <div className="qr-card">
                <div style={{ fontSize: '0.82rem', color: '#6b5b51' }}>Today&apos;s Sales</div>
                <div style={{ fontSize: '1.85rem', fontWeight: 700 }}>{formatMoney(metrics.todayRevenue)}</div>
              </div>
              <div className="qr-card">
                <div style={{ fontSize: '0.82rem', color: '#6b5b51' }}>Pending Now</div>
                <div style={{ fontSize: '1.85rem', fontWeight: 700 }}>{metrics.pendingCount}</div>
              </div>
              <div className="qr-card">
                <div style={{ fontSize: '0.82rem', color: '#6b5b51' }}>Available Menu Items</div>
                <div style={{ fontSize: '1.85rem', fontWeight: 700 }}>{metrics.availableItems}</div>
              </div>
              <div className="qr-card">
                <div style={{ fontSize: '0.82rem', color: '#6b5b51' }}>Active Tables</div>
                <div style={{ fontSize: '1.85rem', fontWeight: 700 }}>{metrics.activeTables}</div>
              </div>
            </div>

            {categories.length === 0 && (
              <section className="qr-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3>Fresh Restaurant Setup</h3>
                  <p style={{ fontSize: '0.9rem', color: '#6a5b51' }}>
                    Load realistic sample categories, menu items, and tables in one click — then edit them to match your client.
                  </p>
                </div>
                <button
                  type="button"
                  className="qr-btn qr-btn--primary"
                  disabled={seeding}
                  onClick={() => {
                    setSeeding(true);
                    void seedSampleRestaurantData().finally(() => setSeeding(false));
                  }}
                >
                  {seeding ? 'Loading Sample Data...' : 'Seed Sample Data'}
                </button>
              </section>
            )}

            <section className="qr-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h2 style={{ fontSize: '1.1rem' }}>Recent Orders</h2>
                <button
                  type="button"
                  className="qr-btn qr-btn--ghost qr-btn--sm"
                  onClick={() => setTab('orders')}
                >
                  View All
                </button>
              </div>

              {orders.length === 0 ? (
                <p style={{ color: '#6b5b51', fontSize: '0.92rem' }}>
                  No orders yet. Go to <strong>Tables &amp; QR</strong>, open a table link, and place a test order!
                </p>
              ) : (
                <div className="qr-table-wrap">
                  <table className="qr-table">
                    <thead>
                      <tr>
                        <th>Order #</th>
                        <th>Table</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 6).map((order) => (
                        <tr key={order.id}>
                          <td><strong>{order.orderNumber}</strong></td>
                          <td>{order.tableName}</td>
                          <td>{formatMoney(order.total)}</td>
                          <td>
                            <span className={`qr-status-pill qr-status-pill--${order.status}`}>
                              {order.status}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.82rem', color: '#6b5b51' }}>
                            {new Date(order.createdAt).toLocaleTimeString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}

        {tab === 'orders' && <AdminOrdersTab orders={orders} />}
        {tab === 'menu' && <AdminMenuTab />}
        {tab === 'tables' && <AdminTablesTab />}
        {tab === 'settings' && <AdminSettingsTab />}
      </main>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import { updateOrderStatus } from '../../services/dataService';
import type { Order, OrderStatus } from '../../types/models';

interface AdminOrdersTabProps {
  orders: Order[];
}

export function AdminOrdersTab({ orders }: AdminOrdersTabProps) {
  const { formatMoney } = useRestaurant();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      const matchesQuery =
        !q ||
        order.orderNumber.toLowerCase().includes(q) ||
        order.tableName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, search, statusFilter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <section className="qr-card" style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div className="qr-field" style={{ flex: '1 1 220px' }}>
          <label htmlFor="admin-order-search">Search Orders</label>
          <input
            id="admin-order-search"
            placeholder="Order # or table name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="qr-field" style={{ minWidth: 180 }}>
          <label htmlFor="admin-order-status">Status</label>
          <select
            id="admin-order-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </section>

      <section className="qr-card">
        {filtered.length === 0 ? (
          <div className="qr-empty-state">
            <h3>No matching orders</h3>
            <p>Orders placed through customer QR codes will show up here.</p>
          </div>
        ) : (
          <div className="qr-table-wrap">
            <table className="qr-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Table</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Placed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id}>
                    <td><strong>{order.orderNumber}</strong></td>
                    <td>{order.tableName}</td>
                    <td>{order.items.reduce((sum, i) => sum + i.quantity, 0)} items</td>
                    <td><strong>{formatMoney(order.total)}</strong></td>
                    <td>
                      <span className={`qr-status-pill qr-status-pill--${order.status}`}>
                        {order.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.82rem', color: '#6b5b51' }}>
                      {new Date(order.createdAt).toLocaleString()}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="qr-btn qr-btn--ghost qr-btn--sm"
                        onClick={() => setSelectedOrder(order)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedOrder && (
        <div className="qr-modal-backdrop" role="dialog" aria-modal="true">
          <div className="qr-modal-card" style={{ maxWidth: 520 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ margin: 0 }}>{selectedOrder.orderNumber} · {selectedOrder.tableName}</h3>
              <span className={`qr-status-pill qr-status-pill--${selectedOrder.status}`}>
                {selectedOrder.status}
              </span>
            </div>

            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1rem', borderTop: '1px solid #ece3d9' }}>
              {selectedOrder.items.map((item) => (
                <li
                  key={item.menuItemId}
                  style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #ece3d9', fontSize: '0.92rem' }}
                >
                  <span>
                    {item.quantity} × {item.name} ({formatMoney(item.price)})
                  </span>
                  <strong>{formatMoney(item.lineTotal)}</strong>
                </li>
              ))}
            </ul>

            {selectedOrder.notes && (
              <p style={{ background: '#fff8e1', padding: '0.6rem 0.75rem', borderRadius: 8, fontSize: '0.88rem' }}>
                <strong>Notes:</strong> {selectedOrder.notes}
              </p>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: '1rem' }}>
              <span>Total</span>
              <span>{formatMoney(selectedOrder.total)}</span>
            </div>

            <div className="qr-field" style={{ marginBottom: '1rem' }}>
              <label htmlFor="detail-status-select">Update Status</label>
              <select
                id="detail-status-select"
                value={selectedOrder.status}
                onChange={(e) => {
                  const nextStatus = e.target.value as OrderStatus;
                  void updateOrderStatus(
                    selectedOrder.id,
                    nextStatus,
                    selectedOrder.statusHistory,
                    selectedOrder.trackingToken,
                  );
                  setSelectedOrder({ ...selectedOrder, status: nextStatus });
                }}
              >
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className="qr-modal-actions">
              <button
                type="button"
                className="qr-btn qr-btn--primary"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

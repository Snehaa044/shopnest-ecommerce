import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';

const STATUS_COLORS = {
  PENDING: '#f59e0b', CONFIRMED: '#3b82f6', SHIPPED: '#8b5cf6',
  DELIVERED: '#10b981', CANCELLED: '#f43f5e'
};
const STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    const res = await api.get('/orders/admin/all');
    setOrders(res.data);
  };

  const updateStatus = async (id, status) => {
    await api.put(`/orders/admin/${id}/status?status=${status}`);
    fetchOrders();
  };

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.content}>
        <h2 style={s.heading}>🧾 All Orders</h2>
        {orders.length === 0 ? (
          <p style={s.empty}>No orders yet</p>
        ) : orders.map(order => (
          <div key={order.id} style={s.card}>
            <div style={s.cardHeader}>
              <div>
                <span style={s.orderId}>Order #{order.id}</span>
                <span style={s.customer}>{order.customerName} — {order.customerEmail}</span>
              </div>
              <div style={s.right}>
                <select style={{ ...s.select, borderColor: STATUS_COLORS[order.status] }}
                  value={order.status} onChange={e => updateStatus(order.id, e.target.value)}>
                  {STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
                </select>
                <span style={s.total}>₹{parseFloat(order.totalAmount).toLocaleString()}</span>
              </div>
            </div>
            <p style={s.address}>📍 {order.shippingAddress}</p>
            <p style={s.date}>🕐 {new Date(order.createdAt).toLocaleString()}</p>
            <div style={s.items}>
              {order.items.map(item => (
                <div key={item.id} style={s.item}>
                  <span>{item.productName}</span>
                  <span style={s.qty}>x{item.quantity}</span>
                  <span style={s.price}>₹{parseFloat(item.subtotal).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#0f172a' },
  content: { padding: '2rem', maxWidth: '1000px', margin: '0 auto' },
  heading: { fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' },
  empty: { color: '#64748b', textAlign: 'center', padding: '3rem' },
  card: { background: '#1e293b', borderRadius: '12px', border: '1px solid #334155', marginBottom: '1rem', overflow: 'hidden' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderBottom: '1px solid #334155', flexWrap: 'wrap', gap: '0.5rem' },
  orderId: { fontWeight: 700, marginRight: '0.75rem' },
  customer: { color: '#94a3b8', fontSize: '0.85rem' },
  right: { display: 'flex', alignItems: 'center', gap: '1rem' },
  select: { padding: '0.4rem 0.75rem', borderRadius: '6px', border: '2px solid', background: '#0f172a', color: '#f1f5f9', fontSize: '0.85rem', cursor: 'pointer' },
  total: { fontWeight: 700, color: '#10b981', fontSize: '1.1rem' },
  address: { padding: '0.5rem 1.5rem', color: '#64748b', fontSize: '0.85rem' },
  date: { padding: '0 1.5rem 0.5rem', color: '#475569', fontSize: '0.8rem', borderBottom: '1px solid #334155' },
  items: { padding: '1rem 1.5rem' },
  item: { display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid #1e3a5f', fontSize: '0.9rem' },
  qty: { color: '#64748b' },
  price: { color: '#10b981', fontWeight: 600 },
};
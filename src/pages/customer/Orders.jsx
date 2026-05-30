import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';

const STATUS_COLORS = {
  PENDING: '#f59e0b', CONFIRMED: '#3b82f6', SHIPPED: '#8b5cf6',
  DELIVERED: '#10b981', CANCELLED: '#f43f5e'
};

export default function Orders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/orders/my').then(res => setOrders(res.data));
  }, []);

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.content}>
        <h2 style={s.heading}>📦 My Orders</h2>
        {orders.length === 0 ? (
          <p style={s.empty}>No orders yet</p>
        ) : orders.map(order => (
          <div key={order.id} style={s.card}>
            <div style={s.cardHeader}>
              <div>
                <span style={s.orderId}>Order #{order.id}</span>
                <span style={s.date}>{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
              <div style={s.right}>
                <span style={{ ...s.status, background: STATUS_COLORS[order.status] + '22', color: STATUS_COLORS[order.status] }}>
                  {order.status}
                </span>
                <span style={s.total}>₹{parseFloat(order.totalAmount).toLocaleString()}</span>
              </div>
            </div>
            <p style={s.address}>📍 {order.shippingAddress}</p>
            <div style={s.items}>
              {order.items.map(item => (
                <div key={item.id} style={s.item}>
                  <span>{item.productName}</span>
                  <span style={s.itemQty}>x{item.quantity}</span>
                  <span style={s.itemPrice}>₹{parseFloat(item.subtotal).toLocaleString()}</span>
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
  content: { padding: '2rem', maxWidth: '900px', margin: '0 auto' },
  heading: { fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' },
  empty: { color: '#64748b', textAlign: 'center', padding: '3rem' },
  card: { background: '#1e293b', borderRadius: '12px', border: '1px solid #334155', marginBottom: '1rem', overflow: 'hidden' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderBottom: '1px solid #334155' },
  orderId: { fontWeight: 700, marginRight: '1rem' },
  date: { color: '#64748b', fontSize: '0.85rem' },
  right: { display: 'flex', alignItems: 'center', gap: '1rem' },
  status: { padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600 },
  total: { fontWeight: 700, color: '#10b981', fontSize: '1.1rem' },
  address: { padding: '0.75rem 1.5rem', color: '#64748b', fontSize: '0.9rem', borderBottom: '1px solid #334155' },
  items: { padding: '1rem 1.5rem' },
  item: { display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid #1e3a5f', fontSize: '0.9rem' },
  itemQty: { color: '#64748b' },
  itemPrice: { color: '#10b981', fontWeight: 600 },
};
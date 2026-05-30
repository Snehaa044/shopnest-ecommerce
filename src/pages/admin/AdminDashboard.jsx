import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/dashboard').then(res => setData(res.data));
  }, []);

  if (!data) return <div style={{ padding: '2rem', color: '#f1f5f9' }}>Loading...</div>;

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.content}>
        <h2 style={s.heading}>📊 Admin Dashboard</h2>

        <div style={s.cards}>
          {[
            { label: 'Total Orders', value: data.totalOrders, color: '#6366f1' },
            { label: 'Pending Orders', value: data.pendingOrders, color: '#f59e0b' },
            { label: 'Total Products', value: data.totalProducts, color: '#3b82f6' },
            { label: 'Total Customers', value: data.totalCustomers, color: '#10b981' },
          ].map(card => (
            <div key={card.label} style={{ ...s.card, borderTop: `3px solid ${card.color}` }}>
              <p style={s.cardLabel}>{card.label}</p>
              <p style={{ ...s.cardValue, color: card.color }}>{card.value}</p>
            </div>
          ))}
        </div>

        <div style={s.revenueCard}>
          <p style={s.cardLabel}>Total Revenue</p>
          <p style={{ ...s.cardValue, color: '#10b981', fontSize: '2.5rem' }}>
            ₹{parseFloat(data.totalRevenue || 0).toLocaleString()}
          </p>
        </div>

        {data.topProducts?.length > 0 && (
          <div style={s.chartBox}>
            <h3 style={s.chartTitle}>Top Selling Products</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.topProducts}>
                <XAxis dataKey="productName" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', color: '#f1f5f9' }} />
                <Bar dataKey="totalSold" fill="#6366f1" radius={[4, 4, 0, 0]} name="Units Sold" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#0f172a' },
  content: { padding: '2rem', maxWidth: '1100px', margin: '0 auto' },
  heading: { fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' },
  cards: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1rem' },
  card: { background: '#1e293b', padding: '1.5rem', borderRadius: '12px', border: '1px solid #334155' },
  revenueCard: { background: '#1e293b', padding: '1.5rem', borderRadius: '12px', border: '1px solid #334155', marginBottom: '1.5rem' },
  cardLabel: { color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' },
  cardValue: { fontSize: '2rem', fontWeight: 700, margin: 0 },
  chartBox: { background: '#1e293b', borderRadius: '12px', padding: '1.5rem', border: '1px solid #334155' },
  chartTitle: { fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: '#f1f5f9' },
};
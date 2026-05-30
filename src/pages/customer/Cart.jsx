import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [address, setAddress] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => { fetchCart(); }, []);

  const fetchCart = async () => {
    try {
      const res = await api.get('/cart');
      setCart(res.data);
    } catch {}
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) { removeItem(itemId); return; }
    await api.put(`/cart/update/${itemId}`, { productId: 0, quantity });
    fetchCart();
  };

  const removeItem = async (itemId) => {
    await api.delete(`/cart/remove/${itemId}`);
    fetchCart();
  };

  const placeOrder = async () => {
    if (!address.trim()) { setMessage('Please enter shipping address'); return; }
    setLoading(true);
    try {
      await api.post('/orders/place', { shippingAddress: address });
      setMessage('Order placed successfully!');
      setTimeout(() => navigate('/orders'), 1500);
    } catch (err) {
      setMessage(err.response?.data?.error || 'Order failed');
    } finally {
      setLoading(false);
    }
  };

  if (!cart) return <div style={{ padding: '2rem', color: '#f1f5f9' }}>Loading cart...</div>;

  return (
    <div style={s.page}>
      <Navbar cartCount={cart.items?.length || 0} />
      <div style={s.content}>
        <h2 style={s.heading}>🛒 Your Cart</h2>

        {message && <div style={s.toast}>{message}</div>}

        {cart.items?.length === 0 ? (
          <div style={s.empty}>
            <p>Your cart is empty</p>
            <button style={s.btn} onClick={() => navigate('/products')}>Browse Products</button>
          </div>
        ) : (
          <div style={s.layout}>
            <div style={s.items}>
              {cart.items.map(item => (
                <div key={item.id} style={s.item}>
                  <div style={s.itemImage}>
                    {item.imageUrl
                      ? <img src={item.imageUrl} alt={item.productName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <span style={{ fontSize: '2rem' }}>📦</span>}
                  </div>
                  <div style={s.itemDetails}>
                    <h3 style={s.itemName}>{item.productName}</h3>
                    <p style={s.itemPrice}>₹{parseFloat(item.price).toLocaleString()} each</p>
                  </div>
                  <div style={s.qtyBox}>
                    <button style={s.qtyBtn} onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                    <span style={s.qty}>{item.quantity}</span>
                    <button style={s.qtyBtn} onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                  </div>
                  <p style={s.subtotal}>₹{parseFloat(item.subtotal).toLocaleString()}</p>
                  <button style={s.removeBtn} onClick={() => removeItem(item.id)}>✕</button>
                </div>
              ))}
            </div>

            <div style={s.summary}>
              <h3 style={s.summaryTitle}>Order Summary</h3>
              <div style={s.summaryRow}>
                <span>Items ({cart.items.length})</span>
                <span>₹{parseFloat(cart.totalPrice).toLocaleString()}</span>
              </div>
              <div style={s.summaryRow}>
                <span>Shipping</span>
                <span style={{ color: '#10b981' }}>Free</span>
              </div>
              <div style={{ ...s.summaryRow, borderTop: '1px solid #334155', paddingTop: '0.75rem', fontWeight: 700, fontSize: '1.1rem' }}>
                <span>Total</span>
                <span style={{ color: '#10b981' }}>₹{parseFloat(cart.totalPrice).toLocaleString()}</span>
              </div>

              {!showCheckout ? (
                <button style={s.btn} onClick={() => setShowCheckout(true)}>Proceed to Checkout</button>
              ) : (
                <div>
                  <label style={s.label}>Shipping Address</label>
                  <textarea style={s.textarea} rows={3}
                    placeholder="Enter your full address..."
                    value={address} onChange={e => setAddress(e.target.value)} />
                  <button style={s.btn} onClick={placeOrder} disabled={loading}>
                    {loading ? 'Placing Order...' : '✅ Place Order'}
                  </button>
                  <button style={s.cancelBtn} onClick={() => setShowCheckout(false)}>Cancel</button>
                </div>
              )}
            </div>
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
  toast: { position: 'fixed', top: '80px', right: '20px', background: '#10b981', color: 'white', padding: '0.75rem 1.5rem', borderRadius: '8px', fontWeight: 600, zIndex: 999 },
  empty: { textAlign: 'center', padding: '4rem', color: '#64748b' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem' },
  items: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  item: { display: 'flex', alignItems: 'center', gap: '1rem', background: '#1e293b', padding: '1rem', borderRadius: '12px', border: '1px solid #334155' },
  itemImage: { width: '70px', height: '70px', borderRadius: '8px', background: '#0f172a', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  itemDetails: { flex: 1 },
  itemName: { fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' },
  itemPrice: { color: '#64748b', fontSize: '0.85rem' },
  qtyBox: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  qtyBtn: { width: '28px', height: '28px', background: '#334155', border: 'none', color: '#f1f5f9', borderRadius: '6px', cursor: 'pointer', fontSize: '1rem' },
  qty: { minWidth: '24px', textAlign: 'center', fontWeight: 600 },
  subtotal: { fontWeight: 700, color: '#10b981', minWidth: '80px', textAlign: 'right' },
  removeBtn: { background: 'transparent', border: 'none', color: '#f43f5e', cursor: 'pointer', fontSize: '1rem', padding: '0.25rem' },
  summary: { background: '#1e293b', padding: '1.5rem', borderRadius: '12px', border: '1px solid #334155', height: 'fit-content' },
  summaryTitle: { fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', color: '#94a3b8', fontSize: '0.95rem' },
  btn: { width: '100%', padding: '0.85rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: 600, cursor: 'pointer', marginTop: '1rem' },
  cancelBtn: { width: '100%', padding: '0.75rem', background: '#334155', color: '#f1f5f9', border: 'none', borderRadius: '8px', fontSize: '0.95rem', cursor: 'pointer', marginTop: '0.5rem' },
  label: { display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.4rem', marginTop: '1rem' },
  textarea: { width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #334155', background: '#0f172a', color: '#f1f5f9', fontSize: '0.95rem', resize: 'vertical', boxSizing: 'border-box' },
};
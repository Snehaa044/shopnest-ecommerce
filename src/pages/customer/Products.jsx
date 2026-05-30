import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchCartCount();
  }, []);

  const fetchProducts = async () => {
    const res = await api.get('/products');
    setProducts(res.data);
  };

  const fetchCategories = async () => {
    const res = await api.get('/categories');
    setCategories(res.data);
  };

  const fetchCartCount = async () => {
    try {
      const res = await api.get('/cart');
      setCartCount(res.data.items.length);
    } catch {}
  };

  const handleSearch = async () => {
    if (!keyword.trim()) { fetchProducts(); return; }
    const res = await api.get(`/products/search?keyword=${keyword}`);
    setProducts(res.data);
  };

  const handleCategoryFilter = async (catId) => {
    setSelectedCategory(catId);
    if (!catId) { fetchProducts(); return; }
    const res = await api.get(`/products/category/${catId}`);
    setProducts(res.data);
  };

  const addToCart = async (productId) => {
    try {
      await api.post('/cart/add', { productId, quantity: 1 });
      setMessage('Added to cart!');
      fetchCartCount();
      setTimeout(() => setMessage(''), 2000);
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to add');
      setTimeout(() => setMessage(''), 2000);
    }
  };

  return (
    <div style={s.page}>
      <Navbar cartCount={cartCount} />
      <div style={s.content}>
        <h2 style={s.heading}>🛍️ All Products</h2>

        {message && <div style={s.toast}>{message}</div>}

        {/* Search and Filter */}
        <div style={s.filters}>
          <div style={s.searchBox}>
            <input style={s.searchInput} placeholder="Search products..."
              value={keyword} onChange={e => setKeyword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()} />
            <button style={s.searchBtn} onClick={handleSearch}>Search</button>
          </div>
          <select style={s.select} value={selectedCategory}
            onChange={e => handleCategoryFilter(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {/* Products Grid */}
        <div style={s.grid}>
          {products.length === 0 ? (
            <p style={s.empty}>No products found</p>
          ) : products.map(p => (
            <div key={p.id} style={s.card}>
              <div style={s.imageBox}>
                {p.imageUrl
                  ? <img src={p.imageUrl} alt={p.name} style={s.image} />
                  : <div style={s.imagePlaceholder}>📦</div>}
              </div>
              <div style={s.cardBody}>
                <p style={s.categoryTag}>{p.categoryName}</p>
                <h3 style={s.productName}>{p.name}</h3>
                <p style={s.description}>{p.description?.slice(0, 80)}...</p>
                <div style={s.footer}>
                  <span style={s.price}>₹{parseFloat(p.price).toLocaleString()}</span>
                  <span style={s.stock}>Stock: {p.stock}</span>
                </div>
                <button
                  style={{ ...s.addBtn, opacity: p.stock === 0 ? 0.5 : 1 }}
                  onClick={() => addToCart(p.id)}
                  disabled={p.stock === 0}
                >
                  {p.stock === 0 ? 'Out of Stock' : '+ Add to Cart'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#0f172a' },
  content: { padding: '2rem', maxWidth: '1200px', margin: '0 auto' },
  heading: { fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem', color: '#f1f5f9' },
  toast: { position: 'fixed', top: '80px', right: '20px', background: '#10b981', color: 'white', padding: '0.75rem 1.5rem', borderRadius: '8px', fontWeight: 600, zIndex: 999 },
  filters: { display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' },
  searchBox: { display: 'flex', gap: '0.5rem', flex: 1 },
  searchInput: { flex: 1, padding: '0.75rem', borderRadius: '8px', border: '1px solid #334155', background: '#1e293b', color: '#f1f5f9', fontSize: '0.95rem' },
  searchBtn: { padding: '0.75rem 1.5rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 },
  select: { padding: '0.75rem', borderRadius: '8px', border: '1px solid #334155', background: '#1e293b', color: '#f1f5f9', fontSize: '0.95rem', minWidth: '180px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' },
  card: { background: '#1e293b', borderRadius: '12px', border: '1px solid #334155', overflow: 'hidden', transition: 'transform 0.2s' },
  imageBox: { height: '180px', overflow: 'hidden', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%', objectFit: 'cover' },
  imagePlaceholder: { fontSize: '4rem' },
  cardBody: { padding: '1rem' },
  categoryTag: { color: '#6366f1', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.4rem' },
  productName: { fontSize: '1rem', fontWeight: 700, marginBottom: '0.4rem', color: '#f1f5f9' },
  description: { color: '#64748b', fontSize: '0.85rem', marginBottom: '0.75rem' },
  footer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' },
  price: { fontSize: '1.2rem', fontWeight: 700, color: '#10b981' },
  stock: { fontSize: '0.8rem', color: '#64748b' },
  addBtn: { width: '100%', padding: '0.65rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' },
  empty: { color: '#64748b', gridColumn: '1/-1', textAlign: 'center', padding: '3rem' },
};
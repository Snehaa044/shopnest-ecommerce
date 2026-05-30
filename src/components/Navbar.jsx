import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Navbar({ cartCount = 0 }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={s.nav}>
      <Link to={isAdmin() ? '/admin/dashboard' : '/products'} style={s.logo}>
        🛍️ ShopNest
      </Link>
      <div style={s.links}>
        {!isAdmin() && (
          <>
            <Link to="/products" style={s.link}>Products</Link>
            <Link to="/cart" style={s.link}>
              🛒 Cart {cartCount > 0 && <span style={s.badge}>{cartCount}</span>}
            </Link>
            <Link to="/orders" style={s.link}>My Orders</Link>
          </>
        )}
        {isAdmin() && (
          <>
            <Link to="/admin/dashboard" style={s.link}>Dashboard</Link>
            <Link to="/admin/products" style={s.link}>Products</Link>
            <Link to="/admin/categories" style={s.link}>Categories</Link>
            <Link to="/admin/orders" style={s.link}>Orders</Link>
          </>
        )}
      </div>
      <div style={s.right}>
        <span style={s.name}>Hi, {user?.name}</span>
        <span style={{ ...s.role, background: isAdmin() ? '#7c3aed' : '#0369a1' }}>
          {isAdmin() ? 'Admin' : 'Customer'}
        </span>
        <button onClick={handleLogout} style={s.logoutBtn}>Logout</button>
      </div>
    </nav>
  );
}

const s = {
  nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem', background: '#1e293b', borderBottom: '1px solid #334155', position: 'sticky', top: 0, zIndex: 100 },
  logo: { fontSize: '1.4rem', fontWeight: 700, color: '#6366f1', textDecoration: 'none' },
  links: { display: 'flex', gap: '1.5rem', alignItems: 'center' },
  link: { color: '#94a3b8', textDecoration: 'none', fontSize: '0.95rem', position: 'relative' },
  badge: { background: '#f43f5e', color: 'white', borderRadius: '999px', padding: '0.1rem 0.4rem', fontSize: '0.7rem', marginLeft: '0.3rem' },
  right: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  name: { color: '#94a3b8', fontSize: '0.9rem' },
  role: { color: 'white', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600 },
  logoutBtn: { background: 'transparent', border: '1px solid #475569', color: '#94a3b8', padding: '0.4rem 1rem', borderRadius: '6px', cursor: 'pointer' },
};
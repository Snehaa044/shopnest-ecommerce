import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';

const emptyForm = { name: '', description: '', price: '', stock: '', imageUrl: '', categoryId: '' };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    const [p, c] = await Promise.all([api.get('/products'), api.get('/categories')]);
    setProducts(p.data);
    setCategories(c.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, price: parseFloat(form.price), stock: parseInt(form.stock), categoryId: parseInt(form.categoryId) };
      if (editId) await api.put(`/products/admin/${editId}`, payload);
      else await api.post('/products/admin', payload);
      setShowForm(false);
      setEditId(null);
      setForm(emptyForm);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed');
    }
  };

  const handleEdit = (p) => {
    setForm({ name: p.name, description: p.description || '', price: p.price, stock: p.stock, imageUrl: p.imageUrl || '', categoryId: p.categoryId });
    setEditId(p.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`/products/admin/${id}`);
    fetchAll();
  };

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.content}>
        <div style={s.header}>
          <h2 style={s.heading}>📦 Products</h2>
          <button style={s.addBtn} onClick={() => { setShowForm(!showForm); setEditId(null); setForm(emptyForm); }}>
            {showForm ? '✕ Cancel' : '+ Add Product'}
          </button>
        </div>

        {showForm && (
          <div style={s.formBox}>
            <h3 style={s.formTitle}>{editId ? 'Edit Product' : 'New Product'}</h3>
            {error && <div style={s.error}>{error}</div>}
            <form onSubmit={handleSubmit} style={s.form}>
              {[
                { label: 'Product Name', name: 'name', type: 'text', placeholder: 'iPhone 15' },
                { label: 'Price (₹)', name: 'price', type: 'number', placeholder: '999.99' },
                { label: 'Stock', name: 'stock', type: 'number', placeholder: '100' },
                { label: 'Image URL', name: 'imageUrl', type: 'text', placeholder: 'https://...' },
              ].map(field => (
                <div key={field.name} style={s.formField}>
                  <label style={s.label}>{field.label}</label>
                  <input style={s.input} type={field.type} placeholder={field.placeholder}
                    value={form[field.name]} onChange={e => setForm({ ...form, [field.name]: e.target.value })}
                    required={field.name !== 'imageUrl'} />
                </div>
              ))}
              <div style={s.formField}>
                <label style={s.label}>Category</label>
                <select style={s.input} value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })} required>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div style={{ ...s.formField, gridColumn: '1/-1' }}>
                <label style={s.label}>Description</label>
                <textarea style={{ ...s.input, resize: 'vertical' }} rows={2}
                  placeholder="Product description..."
                  value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div style={s.formField}>
                <label style={s.label}>&nbsp;</label>
                <button style={s.addBtn} type="submit">{editId ? 'Update' : 'Add Product'}</button>
              </div>
            </form>
          </div>
        )}

        <div style={s.tableBox}>
          <table style={s.table}>
            <thead>
              <tr>{['Name', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} style={s.tr}>
                  <td style={s.td}>{p.name}</td>
                  <td style={s.td}><span style={s.badge}>{p.categoryName}</span></td>
                  <td style={s.td}>₹{parseFloat(p.price).toLocaleString()}</td>
                  <td style={s.td}>{p.stock}</td>
                  <td style={s.td}><span style={{ color: p.active ? '#10b981' : '#f43f5e', fontWeight: 600 }}>{p.active ? 'Active' : 'Inactive'}</span></td>
                  <td style={s.td}>
                    <button style={s.editBtn} onClick={() => handleEdit(p)}>Edit</button>
                    <button style={s.delBtn} onClick={() => handleDelete(p.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#0f172a' },
  content: { padding: '2rem', maxWidth: '1100px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  heading: { fontSize: '1.5rem', fontWeight: 700 },
  addBtn: { background: '#6366f1', color: 'white', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 },
  formBox: { background: '#1e293b', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid #334155' },
  formTitle: { marginBottom: '1rem', fontSize: '1rem', fontWeight: 600 },
  error: { background: '#7f1d1d', color: '#fca5a5', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem' },
  form: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' },
  formField: { display: 'flex', flexDirection: 'column' },
  label: { color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.4rem' },
  input: { padding: '0.65rem', borderRadius: '7px', border: '1px solid #334155', background: '#0f172a', color: '#f1f5f9', fontSize: '0.95rem', boxSizing: 'border-box', width: '100%' },
  tableBox: { background: '#1e293b', borderRadius: '12px', overflow: 'hidden', border: '1px solid #334155' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '1rem', color: '#94a3b8', textAlign: 'left', borderBottom: '1px solid #334155', fontSize: '0.85rem', background: '#0f172a' },
  tr: { borderBottom: '1px solid #334155' },
  td: { padding: '0.9rem 1rem', color: '#f1f5f9', fontSize: '0.9rem' },
  badge: { background: '#1e3a5f', color: '#93c5fd', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.75rem' },
  editBtn: { background: '#334155', color: '#f1f5f9', border: 'none', padding: '0.3rem 0.7rem', borderRadius: '5px', cursor: 'pointer', marginRight: '0.4rem', fontSize: '0.8rem' },
  delBtn: { background: '#7f1d1d', color: '#fca5a5', border: 'none', padding: '0.3rem 0.7rem', borderRadius: '5px', cursor: 'pointer', fontSize: '0.8rem' },
};
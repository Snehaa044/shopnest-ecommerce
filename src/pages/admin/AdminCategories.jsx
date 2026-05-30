import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    const res = await api.get('/categories');
    setCategories(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) await api.put(`/categories/admin/${editId}`, form);
      else await api.post('/categories/admin', form);
      setShowForm(false);
      setEditId(null);
      setForm({ name: '', description: '' });
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    await api.delete(`/categories/admin/${id}`);
    fetchCategories();
  };

  return (
    <div style={s.page}>
      <Navbar />
      <div style={s.content}>
        <div style={s.header}>
          <h2 style={s.heading}>🏷️ Categories</h2>
          <button style={s.addBtn} onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ name: '', description: '' }); }}>
            {showForm ? '✕ Cancel' : '+ Add Category'}
          </button>
        </div>

        {showForm && (
          <div style={s.formBox}>
            <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>{editId ? 'Edit Category' : 'New Category'}</h3>
            {error && <div style={s.error}>{error}</div>}
            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
              <div style={{ flex: 1 }}>
                <label style={s.label}>Category Name</label>
                <input style={s.input} placeholder="Electronics" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div style={{ flex: 2 }}>
                <label style={s.label}>Description</label>
                <input style={s.input} placeholder="Description..." value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <button style={s.addBtn} type="submit">{editId ? 'Update' : 'Add'}</button>
            </form>
          </div>
        )}

        <div style={s.grid}>
          {categories.map(c => (
            <div key={c.id} style={s.card}>
              <div>
                <h3 style={s.catName}>{c.name}</h3>
                <p style={s.catDesc}>{c.description || 'No description'}</p>
                <p style={s.productCount}>{c.productCount} products</p>
              </div>
              <div style={s.actions}>
                <button style={s.editBtn} onClick={() => { setForm({ name: c.name, description: c.description || '' }); setEditId(c.id); setShowForm(true); }}>Edit</button>
                <button style={s.delBtn} onClick={() => handleDelete(c.id)}>Delete</button>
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
  content: { padding: '2rem', maxWidth: '1000px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  heading: { fontSize: '1.5rem', fontWeight: 700 },
  addBtn: { background: '#6366f1', color: 'white', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 },
  formBox: { background: '#1e293b', padding: '1.5rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid #334155' },
  error: { background: '#7f1d1d', color: '#fca5a5', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem' },
  label: { display: 'block', color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.4rem' },
  input: { width: '100%', padding: '0.65rem', borderRadius: '7px', border: '1px solid #334155', background: '#0f172a', color: '#f1f5f9', fontSize: '0.95rem', boxSizing: 'border-box' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' },
  card: { background: '#1e293b', padding: '1.5rem', borderRadius: '12px', border: '1px solid #334155', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' },
  catName: { fontSize: '1rem', fontWeight: 700, marginBottom: '0.4rem' },
  catDesc: { color: '#64748b', fontSize: '0.85rem', marginBottom: '0.4rem' },
  productCount: { color: '#6366f1', fontSize: '0.8rem', fontWeight: 600 },
  actions: { display: 'flex', gap: '0.5rem' },
  editBtn: { flex: 1, background: '#334155', color: '#f1f5f9', border: 'none', padding: '0.4rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' },
  delBtn: { flex: 1, background: '#7f1d1d', color: '#fca5a5', border: 'none', padding: '0.4rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' },
};
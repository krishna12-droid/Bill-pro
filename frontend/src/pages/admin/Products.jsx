import React, { useEffect, useState, useRef } from 'react';
import { api } from '../../api';
import { useToast } from '../../ToastContext';
import { Plus, Search, Pencil, Trash2, Package, ToggleLeft, ToggleRight, X, Check } from 'lucide-react';

const GST_RATES = [0, 3, 5, 12, 18, 28];
const UNITS = ['pcs', 'kg', 'g', 'ltr', 'ml', 'box', 'pack', 'set', 'pair', 'nos', 'm', 'cm'];

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ width: '100%', maxWidth: 560 }}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

const EMPTY_FORM = { name: '', description: '', price: '', hsnCode: '', gstRate: 18, category: '', unit: 'pcs' };

export default function AdminProducts() {
  const { success, error } = useToast();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showInactive, setShowInactive] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/products', { search: search || undefined })
      .then(setProducts)
      .catch(() => error('Failed to load products'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search, showInactive]);

  const openAdd = () => {
    setEditProduct(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditProduct(p);
    setForm({
      name: p.name,
      description: p.description || '',
      price: p.price,
      hsnCode: p.hsnCode || '',
      gstRate: p.gstRate,
      category: p.category || '',
      unit: p.unit || 'pcs',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { ...form, price: parseFloat(form.price), gstRate: parseFloat(form.gstRate) };
      if (editProduct) {
        await api.put(`/products/${editProduct.id}`, payload);
        success('Product updated successfully!');
      } else {
        await api.post('/products', payload);
        success('Product added successfully!');
      }
      setShowModal(false);
      load();
    } catch (e) {
      error(editProduct ? 'Failed to update product' : 'Failed to add product');
    }
    setSubmitting(false);
  };

  const handleToggle = async (p) => {
    try {
      await api.put(`/products/${p.id}`, { isActive: !p.isActive });
      success(p.isActive ? 'Product deactivated' : 'Product activated');
      load();
    } catch {
      error('Failed to update product status');
    }
  };

  const handleDelete = async (p) => {
    if (!confirm(`Permanently delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${p.id}/permanent`);
      success('Product permanently deleted');
      load();
    } catch {
      error('Failed to delete product');
    }
  };

  const visibleProducts = products.filter(p => showInactive ? true : p.isActive);

  return (
    <div className="anim-fade-in">
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Products & Services</h1>
          <p className="page-subtitle">{visibleProducts.length} product{visibleProducts.length !== 1 ? 's' : ''} listed</p>
        </div>
        <button id="add-product-btn" className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="glass mb-20 p-20" style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: '1 1 200px' }}>
          <Search size={15} className="search-icon" />
          <input
            id="product-search"
            placeholder="Search by name, category, HSN code..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button
          className={`btn ${showInactive ? 'btn-secondary' : 'btn-ghost'}`}
          style={{ gap: 8 }}
          onClick={() => setShowInactive(!showInactive)}
        >
          {showInactive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
          {showInactive ? 'Hide Inactive' : 'Show All'}
        </button>
      </div>

      {/* Table */}
      <div className="glass table-container">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>HSN Code</th>
              <th>Unit</th>
              <th>Price</th>
              <th>GST Rate</th>
              <th>Price + GST</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40 }}>
                <div className="spinner" style={{ margin: '0 auto' }} />
              </td></tr>
            ) : visibleProducts.length === 0 ? (
              <tr><td colSpan={9}>
                <div className="empty-state">
                  <div className="empty-state-icon"><Package size={28} /></div>
                  <h3 className="empty-state-title">No products found</h3>
                  <p className="empty-state-desc">Add your first product to get started.</p>
                </div>
              </td></tr>
            ) : (
              visibleProducts.map(p => {
                const priceWithGst = p.price * (1 + p.gstRate / 100);
                return (
                  <tr key={p.id} style={{ opacity: p.isActive ? 1 : 0.5 }}>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{p.name}</div>
                      {p.description && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{p.description}</div>}
                    </td>
                    <td>
                      <span className="badge badge-primary" style={{ fontSize: 11 }}>{p.category || '—'}</span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace', fontSize: 13 }}>{p.hsnCode || '—'}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{p.unit}</td>
                    <td style={{ fontWeight: 700, fontSize: 15 }}>₹{p.price.toFixed(2)}</td>
                    <td>
                      <span className="badge badge-accent">{p.gstRate}%</span>
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--accent)', fontSize: 14 }}>
                      ₹{priceWithGst.toFixed(2)}
                    </td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm"
                        style={{ gap: 5, color: p.isActive ? 'var(--success)' : 'var(--text-muted)' }}
                        onClick={() => handleToggle(p)}
                        title={p.isActive ? 'Deactivate' : 'Activate'}
                      >
                        {p.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                        <span style={{ fontSize: 12 }}>{p.isActive ? 'Active' : 'Inactive'}</span>
                      </button>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button id={`edit-product-${p.id}`} className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(p)} title="Edit">
                          <Pencil size={14} />
                        </button>
                        <button id={`delete-product-${p.id}`} className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(p)} title="Delete permanently">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title={editProduct ? 'Edit Product' : 'Add New Product'}>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input id="product-name-input" className="form-input" placeholder="e.g. Premium Widget" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <input id="product-category-input" className="form-input" placeholder="e.g. Electronics" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Price (₹) *</label>
                <input id="product-price-input" type="number" step="0.01" min="0" className="form-input" placeholder="0.00" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">GST Rate *</label>
                <select id="product-gst-input" className="form-select" value={form.gstRate} onChange={e => setForm({ ...form, gstRate: e.target.value })}>
                  {GST_RATES.map(r => <option key={r} value={r}>{r}% GST</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">HSN Code</label>
                <input id="product-hsn-input" className="form-input" placeholder="e.g. 8517" value={form.hsnCode} onChange={e => setForm({ ...form, hsnCode: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Unit</label>
                <select id="product-unit-input" className="form-select" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                  {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea id="product-desc-input" className="form-textarea" placeholder="Optional description..." rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>

            {/* Price Preview */}
            {form.price && (
              <div style={{ background: 'var(--primary-bg)', border: '1px solid rgba(108,99,255,0.2)', borderRadius: 'var(--radius-md)', padding: '12px 16px' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Price Summary</div>
                <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                  <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Base Price: </span><span style={{ fontWeight: 700 }}>₹{parseFloat(form.price || 0).toFixed(2)}</span></div>
                  <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>GST ({form.gstRate}%): </span><span style={{ fontWeight: 700, color: 'var(--warning)' }}>₹{(parseFloat(form.price || 0) * parseFloat(form.gstRate) / 100).toFixed(2)}</span></div>
                  <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Total: </span><span style={{ fontWeight: 700, color: 'var(--accent)' }}>₹{(parseFloat(form.price || 0) * (1 + parseFloat(form.gstRate) / 100)).toFixed(2)}</span></div>
                </div>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
            <button id="save-product-btn" type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Saving...</> : <><Check size={16} /> {editProduct ? 'Update Product' : 'Add Product'}</>}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

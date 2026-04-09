import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');

    const load = () => api.get('/products').then(setProducts).catch(console.error);
    useEffect(() => { load(); }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        await api.post('/products', { name, price });
        setName(''); setPrice('');
        load();
    };

    const handleDelete = async (id) => {
        if (confirm('Delete product?')) {
            await api.delete(`/products/${id}`);
            load();
        }
    };

    return (
        <div>
            <h1 className="page-title">Products & Services</h1>

            <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px' }}>
                <h2 style={{ marginBottom: '16px', fontSize: '18px' }}>Add Product</h2>
                <form onSubmit={handleAdd} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '16px', alignItems: 'end' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px' }}>Name</label>
                        <input value={name} onChange={e => setName(e.target.value)} required />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px' }}>Price ($)</label>
                        <input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn">Add Product</button>
                </form>
            </div>

            <div className="glass-panel table-container">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Price</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(p => (
                            <tr key={p.id}>
                                <td>#{p.id}</td>
                                <td style={{ fontWeight: '500' }}>{p.name}</td>
                                <td>${p.price.toFixed(2)}</td>
                                <td>
                                    <button className="btn btn-danger" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleDelete(p.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                        {products.length === 0 && (
                            <tr><td colSpan="4" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>No products found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

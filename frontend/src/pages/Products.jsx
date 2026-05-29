import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { PackageSearch, Plus, Trash2, Package } from 'lucide-react';

export default function Products() {
    const [products, setProducts] = useState([]);
    
    // Form State
    const [isCreating, setIsCreating] = useState(false);
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const load = () => api.get('/products').then(setProducts).catch(console.error);
    useEffect(() => { load(); }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/products', { name, price: parseFloat(price) });
            setName(''); 
            setPrice('');
            setIsCreating(false);
            load();
        } catch (err) {
            console.error('Failed to add product:', err);
            alert("Failed to save product to database. Please make sure the price is a valid number.");
        }
        setIsSubmitting(false);
    };

    const handleDelete = async (id) => {
        if (confirm('Are you sure you want to delete this product?')) {
            await api.delete(`/products/${id}`);
            load();
        }
    };

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <h1 className="page-title" style={{ margin: 0 }}>Products & Services</h1>
                <button className="btn" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', fontSize: '15px' }} onClick={() => setIsCreating(!isCreating)}>
                    {isCreating ? 'Cancel' : <><Plus size={18} /> New Product</>}
                </button>
            </div>

            {isCreating && (
                <div className="glass-panel" style={{ padding: '32px', marginBottom: '40px', borderTop: '4px solid var(--primary-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                        <Package size={24} color="var(--primary-color)" />
                        <h2 style={{ fontSize: '20px', fontWeight: 600, margin: 0 }}>Create Product</h2>
                    </div>
                    
                    <form onSubmit={handleAdd}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginBottom: '32px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    Product Name
                                </label>
                                <input 
                                    value={name} 
                                    onChange={e => setName(e.target.value)} 
                                    placeholder="e.g. Website Design"
                                    style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', fontSize: '16px' }}
                                    required 
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    Price ($)
                                </label>
                                <input 
                                    type="number" 
                                    step="0.01" 
                                    min="0"
                                    value={price} 
                                    onChange={e => setPrice(e.target.value)} 
                                    placeholder="0.00"
                                    style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', fontSize: '16px' }}
                                    required 
                                />
                            </div>
                        </div>
                        
                        <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--panel-border)', paddingTop: '24px' }}>
                            <button type="submit" className="btn" disabled={isSubmitting} style={{ padding: '14px 40px', fontSize: '16px', fontWeight: 'bold', boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)' }}>
                                {isSubmitting ? 'Saving...' : 'Save Product'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="glass-panel table-container" style={{ padding: '0' }}>
                <table style={{ margin: 0 }}>
                    <thead>
                        <tr>
                            <th style={{ padding: '20px 24px' }}>ID</th>
                            <th>Product Name</th>
                            <th>Price</th>
                            <th style={{ textAlign: 'right', paddingRight: '24px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(p => (
                            <tr key={p.id} style={{ transition: 'background 0.2s' }}>
                                <td style={{ padding: '16px 24px', color: 'var(--text-muted)' }}>PRD-{p.id.toString().padStart(4, '0')}</td>
                                <td style={{ fontWeight: '600', fontSize: '15px' }}>{p.name}</td>
                                <td style={{ fontWeight: '700', fontSize: '16px' }}>${p.price.toFixed(2)}</td>
                                <td style={{ textAlign: 'right', paddingRight: '24px' }}>
                                    <button className="btn btn-danger" style={{ padding: '8px 12px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }} onClick={() => handleDelete(p.id)}>
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {products.length === 0 && (
                            <tr>
                                <td colSpan="4" style={{ textAlign: 'center', padding: '64px', color: 'var(--text-muted)' }}>
                                    <PackageSearch size={48} style={{ opacity: 0.2, margin: '0 auto 16px' }} />
                                    <div style={{ fontSize: '16px' }}>No products available. Create a new product to start billing.</div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { Plus, Trash2, Receipt, CheckCircle, Clock } from 'lucide-react';

export default function Invoices() {
    const [invoices, setInvoices] = useState([]);
    const [products, setProducts] = useState([]);

    // Form State
    const [clientName, setClientName] = useState('');
    const [items, setItems] = useState([{ productId: '', quantity: 1 }]);
    const [isCreating, setIsCreating] = useState(false);

    const loadData = () => {
        api.get('/invoices').then(setInvoices).catch(console.error);
        api.get('/products').then(setProducts).catch(console.error);
    };

    useEffect(() => { loadData(); }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        // Map items to include price
        const mappedItems = items.map(item => {
            const p = products.find(prod => prod.id.toString() === item.productId.toString());
            return { ...item, price: p.price };
        });
        await api.post('/invoices', { clientName: clientName || "Guest", items: mappedItems });
        setClientName('');
        setItems([{ productId: '', quantity: 1 }]);
        setIsCreating(false);
        loadData();
    };

    const toggleStatus = async (id, currentStatus) => {
        const status = currentStatus === 'Pending' ? 'Paid' : 'Pending';
        await api.put(`/invoices/${id}/status`, { status });
        loadData();
    };

    const handleDelete = async (id) => {
        if (confirm('Are you sure you want to delete this invoice?')) {
            await api.delete(`/invoices/${id}`);
            loadData();
        }
    };

    const calculateSubtotal = () => {
        return items.reduce((sum, item) => {
            const p = products.find(prod => prod.id.toString() === item.productId.toString());
            return sum + (p ? p.price * item.quantity : 0);
        }, 0);
    };

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <h1 className="page-title" style={{ margin: 0 }}>Invoices</h1>
                <button className="btn" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', fontSize: '15px' }} onClick={() => setIsCreating(!isCreating)}>
                    {isCreating ? 'Cancel' : <><Plus size={18} /> New Invoice</>}
                </button>
            </div>

            {isCreating && (
                <div className="glass-panel" style={{ padding: '32px', marginBottom: '40px', borderTop: '4px solid var(--primary-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                        <Receipt size={24} color="var(--primary-color)" />
                        <h2 style={{ fontSize: '20px', fontWeight: 600, margin: 0 }}>Create New Bill</h2>
                    </div>
                    <form onSubmit={handleCreate}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px', marginBottom: '24px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Bill To (Optional)</label>
                                <input 
                                    type="text" 
                                    placeholder="Enter client name or leave blank for Guest"
                                    value={clientName} 
                                    onChange={e => setClientName(e.target.value)} 
                                    style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', fontSize: '16px' }}
                                />
                            </div>
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', color: 'var(--text-muted)', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                <span>Items</span>
                                <span style={{ color: 'var(--text-main)' }}>Subtotal: ${calculateSubtotal().toFixed(2)}</span>
                            </label>
                            
                            <div style={{ background: 'rgba(0,0,0,0.1)', borderRadius: '12px', padding: '16px' }}>
                                {items.map((item, idx) => (
                                    <div key={idx} style={{ display: 'flex', gap: '16px', marginBottom: idx !== items.length - 1 ? '16px' : '0' }}>
                                        <select
                                            style={{ flex: 1, padding: '12px' }}
                                            value={item.productId}
                                            onChange={e => {
                                                const newItems = [...items];
                                                newItems[idx].productId = e.target.value;
                                                setItems(newItems);
                                            }}
                                            required
                                        >
                                            <option value="">Select a Product or Service...</option>
                                            {products.map(p => <option key={p.id} value={p.id}>{p.name} — ${p.price}</option>)}
                                        </select>
                                        <div style={{ position: 'relative', width: '120px' }}>
                                            <span style={{ position: 'absolute', top: '12px', left: '12px', color: 'var(--text-muted)', fontSize: '14px' }}>Qty</span>
                                            <input
                                                type="number"
                                                min="1"
                                                style={{ width: '100%', padding: '12px 12px 12px 45px' }}
                                                value={item.quantity}
                                                onChange={e => {
                                                    const newItems = [...items];
                                                    newItems[idx].quantity = e.target.value;
                                                    setItems(newItems);
                                                }}
                                                required
                                            />
                                        </div>
                                        <button 
                                            type="button" 
                                            className="btn btn-danger" 
                                            style={{ padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} 
                                            onClick={() => setItems(items.filter((_, i) => i !== idx))}
                                            disabled={items.length === 1}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                ))}
                                <button type="button" className="btn" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--primary-color)', marginTop: '16px', width: '100%', padding: '12px', border: '1px dashed rgba(59, 130, 246, 0.5)' }} onClick={() => setItems([...items, { productId: '', quantity: 1 }])}>
                                    + Add Another Item
                                </button>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '24px', borderTop: '1px solid var(--panel-border)', paddingTop: '24px' }}>
                            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
                                <span style={{ color: 'var(--text-muted)', fontSize: '16px', marginRight: '8px', fontWeight: 'normal' }}>Total</span>
                                ${calculateSubtotal().toFixed(2)}
                            </div>
                            <button type="submit" className="btn" style={{ padding: '14px 40px', fontSize: '16px', fontWeight: 'bold', boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)' }}>
                                Generate Bill
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="glass-panel table-container" style={{ padding: '0' }}>
                <table style={{ margin: 0 }}>
                    <thead>
                        <tr>
                            <th style={{ padding: '20px 24px' }}>Invoice ID</th>
                            <th>Bill To</th>
                            <th>Date</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th style={{ textAlign: 'right', paddingRight: '24px' }}>Manage</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.map(inv => (
                            <tr key={inv.id} style={{ transition: 'background 0.2s' }}>
                                <td style={{ padding: '16px 24px', color: 'var(--text-muted)' }}>INV-{inv.id.toString().padStart(4, '0')}</td>
                                <td style={{ fontWeight: '600', fontSize: '15px' }}>{inv.clientName || 'Guest'}</td>
                                <td style={{ color: 'var(--text-muted)' }}>{new Date(inv.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                                <td style={{ fontWeight: '700', fontSize: '16px' }}>${inv.totalAmount.toFixed(2)}</td>
                                <td>
                                    <div style={{
                                        display: 'inline-flex', alignItems: 'center', gap: '6px',
                                        padding: '6px 12px', borderRadius: '40px', fontSize: '13px', fontWeight: '600',
                                        background: inv.status === 'Paid' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                        color: inv.status === 'Paid' ? '#10b981' : '#f59e0b',
                                        border: `1px solid ${inv.status === 'Paid' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`
                                    }}>
                                        {inv.status === 'Paid' ? <CheckCircle size={14} /> : <Clock size={14} />}
                                        {inv.status}
                                    </div>
                                </td>
                                <td style={{ textAlign: 'right', paddingRight: '24px' }}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                        <button className="btn" style={{ padding: '6px 14px', fontSize: '13px', background: 'transparent', border: '1px solid var(--panel-border)', color: 'var(--text-main)' }} onClick={() => toggleStatus(inv.id, inv.status)}>
                                            Mark {inv.status === 'Paid' ? 'Pending' : 'Paid'}
                                        </button>
                                        <button className="btn btn-danger" style={{ padding: '6px 10px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }} onClick={() => handleDelete(inv.id)}>
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {invoices.length === 0 && (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '64px', color: 'var(--text-muted)' }}>
                                    <Receipt size={48} style={{ opacity: 0.2, margin: '0 auto 16px' }} />
                                    <div style={{ fontSize: '16px' }}>No invoices found. Create a new bill to get started.</div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function Invoices() {
    const [invoices, setInvoices] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);

    // Form State
    const [customerId, setCustomerId] = useState('');
    const [items, setItems] = useState([{ productId: '', quantity: 1 }]);

    const loadData = () => {
        api.get('/invoices').then(setInvoices).catch(console.error);
        api.get('/customers').then(setCustomers).catch(console.error);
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
        await api.post('/invoices', { customerId, items: mappedItems });
        setCustomerId('');
        setItems([{ productId: '', quantity: 1 }]);
        loadData();
    };

    const toggleStatus = async (id, currentStatus) => {
        const status = currentStatus === 'Pending' ? 'Paid' : 'Pending';
        await api.put(`/invoices/${id}/status`, { status });
        loadData();
    };

    const handleDelete = async (id) => {
        if (confirm('Delete invoice?')) {
            await api.delete(`/invoices/${id}`);
            loadData();
        }
    };

    return (
        <div>
            <h1 className="page-title">Invoices</h1>

            <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px' }}>
                <h2 style={{ marginBottom: '16px', fontSize: '18px' }}>Create Invoice</h2>
                <form onSubmit={handleCreate}>
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px' }}>Customer</label>
                        <select value={customerId} onChange={e => setCustomerId(e.target.value)} required>
                            <option value="">Select Customer</option>
                            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px' }}>Items</label>
                        {items.map((item, idx) => (
                            <div key={idx} style={{ display: 'flex', gap: '16px', marginBottom: '8px' }}>
                                <select
                                    style={{ flex: 1 }}
                                    value={item.productId}
                                    onChange={e => {
                                        const newItems = [...items];
                                        newItems[idx].productId = e.target.value;
                                        setItems(newItems);
                                    }}
                                    required
                                >
                                    <option value="">Select Product...</option>
                                    {products.map(p => <option key={p.id} value={p.id}>{p.name} - ${p.price}</option>)}
                                </select>
                                <input
                                    type="number"
                                    min="1"
                                    style={{ width: '100px' }}
                                    value={item.quantity}
                                    onChange={e => {
                                        const newItems = [...items];
                                        newItems[idx].quantity = e.target.value;
                                        setItems(newItems);
                                    }}
                                    required
                                />
                                <button type="button" className="btn btn-danger" onClick={() => setItems(items.filter((_, i) => i !== idx))}>X</button>
                            </div>
                        ))}
                        <button type="button" className="btn" style={{ background: 'var(--panel-border)', marginTop: '8px' }} onClick={() => setItems([...items, { productId: '', quantity: 1 }])}>+ Add Item</button>
                    </div>

                    <button type="submit" className="btn" style={{ width: '100%' }}>Create Invoice</button>
                </form>
            </div>

            <div className="glass-panel table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Invoice ID</th>
                            <th>Customer</th>
                            <th>Date</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.map(inv => (
                            <tr key={inv.id}>
                                <td>#{inv.id}</td>
                                <td style={{ fontWeight: '500' }}>{inv.customer?.name}</td>
                                <td>{new Date(inv.date).toLocaleDateString()}</td>
                                <td style={{ fontWeight: '700' }}>${inv.totalAmount.toFixed(2)}</td>
                                <td>
                                    <span style={{
                                        padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600',
                                        background: inv.status === 'Paid' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                                        color: inv.status === 'Paid' ? '#10b981' : '#f59e0b'
                                    }}>
                                        {inv.status}
                                    </span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button className="btn" style={{ padding: '6px 12px', fontSize: '12px', background: 'var(--panel-border)' }} onClick={() => toggleStatus(inv.id, inv.status)}>Mark {inv.status === 'Paid' ? 'Pending' : 'Paid'}</button>
                                        <button className="btn btn-danger" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleDelete(inv.id)}>Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {invoices.length === 0 && (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>No invoices found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

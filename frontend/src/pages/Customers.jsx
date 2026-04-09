import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function Customers() {
    const [customers, setCustomers] = useState([]);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');

    const load = () => api.get('/customers').then(setCustomers).catch(console.error);
    useEffect(() => { load(); }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        await api.post('/customers', { name, email });
        setName(''); setEmail('');
        load();
    };

    const handleDelete = async (id) => {
        if (confirm('Delete customer?')) {
            await api.delete(`/customers/${id}`);
            load();
        }
    };

    return (
        <div>
            <h1 className="page-title">Customers</h1>

            <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px' }}>
                <h2 style={{ marginBottom: '16px', fontSize: '18px' }}>Add Customer</h2>
                <form onSubmit={handleAdd} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '16px', alignItems: 'end' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px' }}>Name</label>
                        <input value={name} onChange={e => setName(e.target.value)} required />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px' }}>Email</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn">Add Customer</button>
                </form>
            </div>

            <div className="glass-panel table-container">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {customers.map(c => (
                            <tr key={c.id}>
                                <td>#{c.id}</td>
                                <td style={{ fontWeight: '500' }}>{c.name}</td>
                                <td>{c.email}</td>
                                <td>
                                    <button className="btn btn-danger" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleDelete(c.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                        {customers.length === 0 && (
                            <tr><td colSpan="4" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>No customers found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

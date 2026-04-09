import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DollarSign, FileText, Users, Package } from 'lucide-react';

export default function Dashboard() {
    const [data, setData] = useState(null);

    useEffect(() => {
        api.get('/analytics').then(setData).catch(console.error);
    }, []);

    if (!data) return <div className="page-title">Loading Dashboard...</div>;

    const chartData = [
        { name: 'Revenue', amount: data.revenue },
        { name: 'Outstanding', amount: data.outstanding }
    ];

    return (
        <div>
            <h1 className="page-title">Dashboard</h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '32px' }}>
                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ padding: '16px', background: 'rgba(59, 130, 246, 0.2)', borderRadius: '12px', color: '#3b82f6' }}>
                        <DollarSign size={28} />
                    </div>
                    <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px' }}>Total Revenue</div>
                        <div style={{ fontSize: '24px', fontWeight: '700' }}>${data.revenue.toFixed(2)}</div>
                    </div>
                </div>

                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ padding: '16px', background: 'rgba(245, 158, 11, 0.2)', borderRadius: '12px', color: '#f59e0b' }}>
                        <FileText size={28} />
                    </div>
                    <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px' }}>Outstanding</div>
                        <div style={{ fontSize: '24px', fontWeight: '700' }}>${data.outstanding.toFixed(2)}</div>
                    </div>
                </div>

                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ padding: '16px', background: 'rgba(16, 185, 129, 0.2)', borderRadius: '12px', color: '#10b981' }}>
                        <Users size={28} />
                    </div>
                    <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px' }}>Customers</div>
                        <div style={{ fontSize: '24px', fontWeight: '700' }}>{data.customerCount}</div>
                    </div>
                </div>

                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ padding: '16px', background: 'rgba(139, 92, 246, 0.2)', borderRadius: '12px', color: '#8b5cf6' }}>
                        <Package size={28} />
                    </div>
                    <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px' }}>Products</div>
                        <div style={{ fontSize: '24px', fontWeight: '700' }}>{data.productCount}</div>
                    </div>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '24px', height: '400px' }}>
                <h2 style={{ marginBottom: '24px', fontSize: '18px' }}>Financial Overview</h2>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                        <XAxis dataKey="name" stroke="var(--text-muted)" />
                        <YAxis stroke="var(--text-muted)" tickFormatter={(val) => `$${val}`} />
                        <Tooltip
                            contentStyle={{ background: 'var(--panel-bg)', border: '1px solid var(--panel-border)', borderRadius: '8px' }}
                            itemStyle={{ color: 'var(--text-main)' }}
                        />
                        <Bar dataKey="amount" fill="var(--primary-color)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

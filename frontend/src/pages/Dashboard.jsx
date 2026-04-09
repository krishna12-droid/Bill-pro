import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DollarSign, FileText, Package, TrendingUp } from 'lucide-react';

export default function Dashboard() {
    const [data, setData] = useState(null);

    useEffect(() => {
        api.get('/analytics').then(setData).catch(console.error);
    }, []);

    if (!data) return <div className="page-title" style={{ animation: 'pulse 2s infinite' }}>Loading Dashboard...</div>;

    const chartData = [
        { name: 'Revenue', amount: data.revenue },
        { name: 'Outstanding', amount: data.outstanding }
    ];

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <h1 className="page-title">Dashboard Overview</h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '32px' }}>
                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid #3b82f6' }}>
                    <div style={{ padding: '16px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '12px', color: '#3b82f6' }}>
                        <DollarSign size={28} />
                    </div>
                    <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Revenue</div>
                        <div style={{ fontSize: '28px', fontWeight: '800', background: 'linear-gradient(45deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            ${data.revenue.toFixed(2)}
                        </div>
                    </div>
                </div>

                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid #f59e0b' }}>
                    <div style={{ padding: '16px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px', color: '#f59e0b' }}>
                        <FileText size={28} />
                    </div>
                    <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Outstanding</div>
                        <div style={{ fontSize: '28px', fontWeight: '800', background: 'linear-gradient(45deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            ${data.outstanding.toFixed(2)}
                        </div>
                    </div>
                </div>

                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid #10b981' }}>
                    <div style={{ padding: '16px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', color: '#10b981' }}>
                        <TrendingUp size={28} />
                    </div>
                    <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Invoices</div>
                        <div style={{ fontSize: '28px', fontWeight: '800', color: '#fff' }}>{data.totalInvoices}</div>
                    </div>
                </div>

                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid #8b5cf6' }}>
                    <div style={{ padding: '16px', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '12px', color: '#8b5cf6' }}>
                        <Package size={28} />
                    </div>
                    <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Products</div>
                        <div style={{ fontSize: '28px', fontWeight: '800', color: '#fff' }}>{data.productCount}</div>
                    </div>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '32px', height: '400px', display: 'flex', flexDirection: 'column' }}>
                <h2 style={{ marginBottom: '24px', fontSize: '20px', fontWeight: 600 }}>Financial Overview</h2>
                <div style={{ flex: 1 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                            <XAxis dataKey="name" stroke="var(--text-muted)" axisLine={false} tickLine={false} dy={10} />
                            <YAxis stroke="var(--text-muted)" axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} dx={-10} />
                            <Tooltip
                                cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                                contentStyle={{ background: 'var(--panel-bg)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '12px', backdropFilter: 'blur(10px)' }}
                                itemStyle={{ color: 'var(--text-main)', fontWeight: 'bold' }}
                            />
                            <Bar dataKey="amount" fill="url(#colorGradient)" radius={[6, 6, 0, 0]} maxBarSize={60} />
                            <defs>
                                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={1} />
                                    <stop offset="100%" stopColor="#2563eb" stopOpacity={0.6} />
                                </linearGradient>
                            </defs>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}

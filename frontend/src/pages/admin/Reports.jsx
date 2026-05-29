import React, { useEffect, useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../AuthContext';
import { useToast } from '../../ToastContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';
import { Download, CalendarRange, TrendingUp } from 'lucide-react';
import { generateReportPDF } from '../../generateReportPDF';

const COLORS = ['#6c63ff', '#00d4ff', '#00e676', '#ffd740', '#ff5252'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#0d1535', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '10px 16px' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 6 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color, fontSize: 13, fontWeight: 600 }}>
            {p.name}: {p.name === 'Invoices' ? p.value : `₹${p.value?.toFixed ? p.value.toFixed(2) : p.value}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AdminReports() {
  const { settings } = useAuth();
  const { success, error } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [generating, setGenerating] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/analytics', { from: from || undefined, to: to || undefined })
      .then(setData)
      .catch(() => error('Failed to load analytics'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [from, to]);

  const handleDownload = () => {
    if (!data) return;
    setGenerating(true);
    try {
      generateReportPDF(data, settings, { from: from || 'All', to: to || 'Today' });
      success('Report PDF downloaded!');
    } catch {
      error('Failed to generate PDF');
    }
    setGenerating(false);
  };

  const sym = settings?.currencySymbol || '₹';

  const monthlyData = (data?.monthlyData || []).map(m => {
    const [y, mo] = m.month.split('-');
    const label = new Date(parseInt(y), parseInt(mo) - 1).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    return { ...m, label };
  });

  const pmData = Object.entries(data?.paymentModes || {}).map(([name, value]) => ({ name, value }));

  return (
    <div className="anim-fade-in">
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Sales & Analytics Reports</h1>
          <p className="page-subtitle">Detailed insights into your business performance</p>
        </div>
        <button id="download-report-pdf-btn" className="btn btn-primary" onClick={handleDownload} disabled={generating || !data}>
          <Download size={16} />
          {generating ? 'Generating...' : 'Download PDF Report'}
        </button>
      </div>

      {/* Date Filter */}
      <div className="glass mb-24 p-20" style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <CalendarRange size={18} color="var(--text-muted)" />
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <label className="form-label">From Date</label>
            <input id="report-from-date" type="date" className="form-input" style={{ width: 170 }} value={from} onChange={e => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="form-label">To Date</label>
            <input id="report-to-date" type="date" className="form-input" style={{ width: 170 }} value={to} onChange={e => setTo(e.target.value)} />
          </div>
          {(from || to) && (
            <button className="btn btn-ghost btn-sm" onClick={() => { setFrom(''); setTo(''); }}>
              Clear Filter
            </button>
          )}
        </div>
        {(from || to) && (
          <span style={{ fontSize: 13, color: 'var(--primary-light)', marginLeft: 'auto' }}>
            Filtered: {from || 'Start'} → {to || 'Today'}
          </span>
        )}
      </div>

      {loading ? (
        <div className="empty-state" style={{ padding: 80 }}>
          <div className="spinner" style={{ width: 40, height: 40 }} />
          <p style={{ color: 'var(--text-muted)', marginTop: 16 }}>Loading report data...</p>
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid-4 mb-24">
            {[
              { label: 'Total Revenue', value: `${sym}${(data?.revenue || 0).toFixed(2)}`, color: 'var(--primary-light)', bg: 'var(--primary-bg)' },
              { label: 'Net Revenue', value: `${sym}${((data?.revenue || 0) - (data?.totalGstCollected || 0)).toFixed(2)}`, color: 'var(--success)', bg: 'var(--success-bg)' },
              { label: 'GST Collected', value: `${sym}${(data?.totalGstCollected || 0).toFixed(2)}`, color: 'var(--warning)', bg: 'var(--warning-bg)' },
              { label: 'Total Bills', value: data?.totalInvoices || 0, color: 'var(--accent)', bg: 'var(--accent-bg)' },
            ].map(card => (
              <div key={card.label} className="glass p-20" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 8 }}>{card.label}</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: card.color }}>{card.value}</div>
              </div>
            ))}
          </div>

          {/* Monthly Revenue Chart */}
          <div className="chart-card mb-24">
            <div className="chart-header">
              <div>
                <div className="chart-title">Monthly Revenue & GST</div>
                <div className="chart-subtitle">12-month breakdown</div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthlyData} margin={{ top: 0, right: 0, left: -10, bottom: 0 }} barGap={4}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6c63ff" stopOpacity={1} />
                    <stop offset="100%" stopColor="#6c63ff" stopOpacity={0.3} />
                  </linearGradient>
                  <linearGradient id="gstGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffd740" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#ffd740" stopOpacity={0.2} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--text-faint)" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <YAxis stroke="var(--text-faint)" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} tickFormatter={v => `${sym}${v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v}`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(v) => <span style={{ color: 'var(--text)', fontSize: 12 }}>{v}</span>} />
                <Bar dataKey="revenue" name="Revenue" fill="url(#revGrad)" radius={[3, 3, 0, 0]} maxBarSize={28} />
                <Bar dataKey="gst" name="GST" fill="url(#gstGrad)" radius={[3, 3, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Bottom Row */}
          <div className="grid-2 mb-24">
            {/* Invoice Trend */}
            <div className="chart-card">
              <div className="chart-header">
                <div className="chart-title">Invoice Volume Trend</div>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={monthlyData} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="label" stroke="var(--text-faint)" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                  <YAxis stroke="var(--text-faint)" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="invoices" name="Invoices" stroke="#00e676" strokeWidth={2.5} dot={{ fill: '#00e676', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Payment Mode Breakdown */}
            <div className="chart-card">
              <div className="chart-header">
                <div className="chart-title">Payment Mode Distribution</div>
              </div>
              {pmData.length === 0 ? (
                <div className="empty-state" style={{ padding: 40 }}>
                  <TrendingUp size={32} color="var(--text-faint)" />
                  <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 10 }}>No payment data</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pmData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                      {pmData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#0d1535', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                    <Legend formatter={(v) => <span style={{ color: 'var(--text)', fontSize: 12 }}>{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Top Products Table */}
          <div className="glass">
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: 17, fontWeight: 700 }}>Top Selling Products</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>By revenue earned</div>
            </div>
            <div className="table-container">
              <table style={{ margin: 0 }}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Product Name</th>
                    <th>Units Sold</th>
                    <th>Revenue</th>
                    <th>Share</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.topProducts || []).length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No product sales data yet</td></tr>
                  ) : (
                    (() => {
                      const totalRev = (data?.topProducts || []).reduce((s, p) => s + p.revenue, 0) || 1;
                      return (data?.topProducts || []).map((p, i) => (
                        <tr key={p.id}>
                          <td style={{ color: 'var(--text-muted)', width: 40 }}>#{i + 1}</td>
                          <td style={{ fontWeight: 600 }}>{p.name}</td>
                          <td>{p.quantity}</td>
                          <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{sym}{p.revenue.toFixed(2)}</td>
                          <td style={{ width: 180 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ flex: 1, height: 6, background: 'var(--bg-glass)', borderRadius: 3 }}>
                                <div style={{ width: `${(p.revenue / totalRev) * 100}%`, height: '100%', background: `hsl(${240 - i * 25}, 80%, 65%)`, borderRadius: 3 }} />
                              </div>
                              <span style={{ fontSize: 12, color: 'var(--text-muted)', width: 36 }}>{((p.revenue / totalRev) * 100).toFixed(0)}%</span>
                            </div>
                          </td>
                        </tr>
                      ));
                    })()
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

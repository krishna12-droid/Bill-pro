import React, { useEffect, useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../AuthContext';
import { useToast } from '../../ToastContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';
import { DollarSign, FileText, Package, TrendingUp, ShoppingCart, AlertCircle, Download } from 'lucide-react';
import { generateReportPDF } from '../../generateReportPDF';

const COLORS = ['#6c63ff', '#00d4ff', '#00e676', '#ffd740', '#ff5252', '#ff9500'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#0d1535', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '10px 16px' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 6 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color || 'var(--text)', fontSize: 13, fontWeight: 600 }}>
            {p.name}: {typeof p.value === 'number' ? (p.name.toLowerCase().includes('invoice') ? p.value : `₹${p.value.toFixed(2)}`) : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AdminDashboard() {
  const { settings } = useAuth();
  const { success: showSuccess, error: showError } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    api.get('/analytics')
      .then(setData)
      .catch(() => showError('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  const handleDownloadReport = () => {
    if (!data) return;
    setGenerating(true);
    try {
      generateReportPDF(data, settings);
      showSuccess('Report downloaded successfully!');
    } catch (e) {
      showError('Failed to generate report');
    }
    setGenerating(false);
  };

  if (loading) return (
    <div className="empty-state">
      <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
      <p style={{ color: 'var(--text-muted)', marginTop: 16 }}>Loading dashboard...</p>
    </div>
  );

  if (!data) return (
    <div className="empty-state">
      <AlertCircle size={48} color="var(--danger)" />
      <h3 className="empty-state-title">Failed to load</h3>
    </div>
  );

  const sym = settings?.currencySymbol || '₹';

  const monthlyChartData = (data.monthlyData || []).map(m => {
    const [y, mo] = m.month.split('-');
    const label = new Date(parseInt(y), parseInt(mo) - 1).toLocaleDateString('en-IN', { month: 'short' });
    return { ...m, label };
  });

  const pmData = Object.entries(data.paymentModes || {}).map(([name, value]) => ({ name, value }));

  return (
    <div className="anim-fade-in">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-subtitle">Welcome back! Here's what's happening with your store.</p>
        </div>
        <button
          id="download-report-btn"
          className="btn btn-primary"
          onClick={handleDownloadReport}
          disabled={generating}
        >
          <Download size={16} />
          {generating ? 'Generating...' : 'Export Report PDF'}
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid-4 mb-24">
        {[
          { label: 'Total Revenue', value: `${sym}${(data.revenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, icon: <DollarSign size={22} />, type: 'primary', change: `${data.paidInvoices} paid invoices` },
          { label: 'Outstanding', value: `${sym}${(data.outstanding || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, icon: <AlertCircle size={22} />, type: 'warning', change: `${data.pendingInvoices} pending` },
          { label: 'Total Invoices', value: data.totalInvoices, icon: <FileText size={22} />, type: 'accent', change: 'All time' },
          { label: 'GST Collected', value: `${sym}${(data.totalGstCollected || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, icon: <TrendingUp size={22} />, type: 'success', change: 'Taxes collected' },
        ].map((card) => (
          <div key={card.label} className={`stat-card ${card.type}`}>
            <div className={`stat-icon ${card.type}`}>{card.icon}</div>
            <div className="stat-info">
              <div className="stat-label">{card.label}</div>
              <div className="stat-value">{card.value}</div>
              <div className="stat-change">{card.change}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid-2 mb-24">
        {/* Monthly Revenue Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Monthly Revenue</div>
              <div className="chart-subtitle">Last 12 months performance</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthlyChartData} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6c63ff" stopOpacity={1} />
                  <stop offset="100%" stopColor="#6c63ff" stopOpacity={0.3} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="label" stroke="var(--text-faint)" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
              <YAxis stroke="var(--text-faint)" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} tickFormatter={v => `${sym}${v >= 1000 ? (v/1000).toFixed(0)+'k' : v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" name="Revenue" fill="url(#barGrad)" radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* GST vs Subtotal Line Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">GST Trend</div>
              <div className="chart-subtitle">Monthly GST collection</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={monthlyChartData} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="label" stroke="var(--text-faint)" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
              <YAxis stroke="var(--text-faint)" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} tickFormatter={v => `${sym}${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="gst" name="GST" stroke="#00d4ff" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
              <Line type="monotone" dataKey="invoices" name="Invoices" stroke="#6c63ff" strokeWidth={2} dot={false} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid-2">
        {/* Top Products */}
        <div className="glass p-24">
          <div className="chart-header">
            <div className="chart-title">Top Products</div>
          </div>
          {(data.topProducts || []).length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 0' }}>
              <Package size={32} color="var(--text-faint)" />
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 10 }}>No sales data yet</p>
            </div>
          ) : (
            <div>
              {(data.topProducts || []).slice(0, 6).map((p, i) => {
                const maxRev = data.topProducts[0]?.revenue || 1;
                const pct = ((p.revenue / maxRev) * 100).toFixed(0);
                return (
                  <div key={p.id} style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>
                        <span style={{ color: 'var(--text-muted)', marginRight: 8 }}>#{i + 1}</span>
                        {p.name}
                      </span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>
                        {sym}{p.revenue.toFixed(2)}
                      </span>
                    </div>
                    <div style={{ height: 5, background: 'var(--bg-glass)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${pct}%`,
                        background: `hsl(${240 - i * 30}, 80%, 65%)`,
                        borderRadius: 3,
                        transition: 'width 0.8s ease'
                      }} />
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>{p.quantity} units sold</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Payment Mode Pie + Recent Invoices */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {pmData.length > 0 && (
            <div className="chart-card" style={{ flex: 1 }}>
              <div className="chart-header">
                <div className="chart-title">Payment Modes</div>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={pmData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    dataKey="value"
                    paddingAngle={3}
                  >
                    {pmData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#0d1535', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                  <Legend formatter={(v) => <span style={{ color: 'var(--text)', fontSize: 12 }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Recent invoices */}
          <div className="glass p-20" style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 14 }}>Recent Invoices</div>
            {(data.recentInvoices || []).length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No invoices yet.</p>
            ) : (
              (data.recentInvoices || []).map(inv => (
                <div key={inv.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{inv.clientName || 'Guest'}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{inv.invoiceNumber}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>{sym}{(inv.totalAmount || 0).toFixed(2)}</div>
                    <span className={`badge ${inv.status === 'Paid' ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: 10 }}>
                      {inv.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

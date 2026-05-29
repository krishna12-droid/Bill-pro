import React, { useEffect, useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../AuthContext';
import { useToast } from '../../ToastContext';
import { Save, Store, Lock, CreditCard, Check } from 'lucide-react';

export default function AdminSettings() {
  const { settings: ctxSettings, refreshSettings } = useAuth();
  const { success, error } = useToast();
  const [form, setForm] = useState({
    shopName: '',
    shopAddress: '',
    shopPhone: '',
    shopEmail: '',
    gstin: '',
    stateCode: '',
    adminPassword: '',
    billingPassword: '',
    currency: 'INR',
    currencySymbol: '₹',
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get('/settings')
      .then(s => setForm(f => ({ ...f, ...s })))
      .catch(() => error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/settings', form);
      await refreshSettings();
      success('Settings saved successfully!');
    } catch {
      error('Failed to save settings');
    }
    setSaving(false);
  };

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  if (loading) return (
    <div className="empty-state" style={{ padding: 80 }}>
      <div className="spinner" style={{ width: 36, height: 36 }} />
      <p style={{ color: 'var(--text-muted)', marginTop: 16 }}>Loading settings...</p>
    </div>
  );

  return (
    <div className="anim-fade-in">
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">System Settings</h1>
          <p className="page-subtitle">Configure your store and system preferences</p>
        </div>
      </div>

      <form onSubmit={handleSave}>
        {/* Store Info */}
        <div className="glass mb-24">
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Store size={18} color="var(--primary-light)" />
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Store Information</h2>
          </div>
          <div style={{ padding: 24 }}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Shop / Business Name *</label>
                <input id="settings-shop-name" className="form-input" placeholder="e.g. ABC Traders" value={form.shopName} onChange={e => set('shopName', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">GSTIN</label>
                <input id="settings-gstin" className="form-input" placeholder="e.g. 27AABCU9603R1ZX" value={form.gstin} onChange={e => set('gstin', e.target.value)} style={{ fontFamily: 'monospace', letterSpacing: '1px' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input id="settings-phone" className="form-input" placeholder="+91 98765 43210" value={form.shopPhone} onChange={e => set('shopPhone', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input id="settings-email" type="email" className="form-input" placeholder="store@example.com" value={form.shopEmail} onChange={e => set('shopEmail', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">State Code (for GST)</label>
                <input id="settings-state-code" className="form-input" placeholder="e.g. 27 for Maharashtra" value={form.stateCode} onChange={e => set('stateCode', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Currency Symbol</label>
                <select id="settings-currency" className="form-select" value={form.currencySymbol} onChange={e => set('currencySymbol', e.target.value)}>
                  <option value="₹">₹ Indian Rupee (INR)</option>
                  <option value="$">$ US Dollar (USD)</option>
                  <option value="€">€ Euro (EUR)</option>
                  <option value="£">£ British Pound (GBP)</option>
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Shop Address</label>
                <textarea id="settings-address" className="form-textarea" rows={3} placeholder="Full address for invoices..." value={form.shopAddress} onChange={e => set('shopAddress', e.target.value)} />
              </div>
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="glass mb-24">
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Lock size={18} color="var(--warning)" />
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>Access Passwords</h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Passwords for Admin and Billing logins</p>
            </div>
          </div>
          <div style={{ padding: 24 }}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Admin Password</label>
                <input id="settings-admin-pwd" type="text" className="form-input" placeholder="Admin password" value={form.adminPassword} onChange={e => set('adminPassword', e.target.value)} />
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Full access: products, reports, settings</p>
              </div>
              <div className="form-group">
                <label className="form-label">Billing Password</label>
                <input id="settings-billing-pwd" type="text" className="form-input" placeholder="Billing password" value={form.billingPassword} onChange={e => set('billingPassword', e.target.value)} />
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Can only create bills and generate invoices</p>
              </div>
            </div>

            <div style={{ padding: '14px 18px', background: 'var(--warning-bg)', border: '1px solid rgba(255,215,64,0.25)', borderRadius: 'var(--radius-md)' }}>
              <p style={{ fontSize: 13, color: 'var(--warning)' }}>
                ⚠️ Passwords are stored in the database. Change default passwords before production use.
              </p>
            </div>
          </div>
        </div>

        {/* GST Info Box */}
        <div className="glass mb-24" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <CreditCard size={18} color="var(--accent)" />
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>GST Rate Reference</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
            {[
              { rate: '0%', desc: 'Exempted goods' },
              { rate: '3%', desc: 'Gold, Silver' },
              { rate: '5%', desc: 'Essential items' },
              { rate: '12%', desc: 'Standard goods' },
              { rate: '18%', desc: 'Most services' },
              { rate: '28%', desc: 'Luxury goods' },
            ].map(g => (
              <div key={g.rate} style={{ padding: '12px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent)' }}>{g.rate}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{g.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Save Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button id="save-settings-btn" type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            {saving ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Saving...</> : <><Check size={18} /> Save Settings</>}
          </button>
        </div>
      </form>
    </div>
  );
}

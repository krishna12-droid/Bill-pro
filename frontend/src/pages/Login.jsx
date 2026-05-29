import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import { useToast } from '../ToastContext';
import { ShieldCheck, Receipt, Lock, Eye, EyeOff, BarChart3, Package } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const { error: showError } = useToast();
  const [role, setRole] = useState('admin');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password.trim()) return;
    setLoading(true);
    const ok = await login(role, password);
    if (!ok) {
      showError('Invalid password. Please try again.');
      setPassword('');
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-container anim-slide-up">
        {/* Header */}
        <div className="login-header">
          <div className="login-logo">🧾</div>
          <h1 className="login-title">BillPro</h1>
          <p className="login-subtitle">Professional Billing & Invoicing System</p>
        </div>

        {/* Login Card */}
        <div className="login-card">
          <p style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--text-muted)', marginBottom: 14 }}>
            Select Role
          </p>

          {/* Role Selector */}
          <div className="role-selector" style={{ marginBottom: 28 }}>
            <button
              type="button"
              className={`role-btn ${role === 'admin' ? 'active' : ''}`}
              onClick={() => setRole('admin')}
              id="role-admin-btn"
            >
              <div className="role-btn-icon">
                <ShieldCheck size={22} />
              </div>
              <span className="role-btn-label">Admin</span>
              <span className="role-btn-desc" style={{ color: 'var(--text-faint)', fontSize: 11 }}>
                Products, Reports & Settings
              </span>
            </button>
            <button
              type="button"
              className={`role-btn ${role === 'billing' ? 'active' : ''}`}
              onClick={() => setRole('billing')}
              id="role-billing-btn"
            >
              <div className="role-btn-icon">
                <Receipt size={22} />
              </div>
              <span className="role-btn-label">Billing</span>
              <span className="role-btn-desc" style={{ color: 'var(--text-faint)', fontSize: 11 }}>
                Create Bills & Invoices
              </span>
            </button>
          </div>

          {/* Selected Role Info */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            background: role === 'admin' ? 'var(--primary-bg)' : 'var(--accent-bg)',
            border: `1px solid ${role === 'admin' ? 'rgba(108,99,255,0.25)' : 'rgba(0,212,255,0.25)'}`,
            marginBottom: 24,
          }}>
            {role === 'admin' ? (
              <>
                <BarChart3 size={16} color="var(--primary-light)" />
                <span style={{ fontSize: 13, color: role === 'admin' ? 'var(--primary-light)' : 'var(--accent)' }}>
                  Admin: Full access to products, analytics, reports & settings
                </span>
              </>
            ) : (
              <>
                <Package size={16} color="var(--accent)" />
                <span style={{ fontSize: 13, color: 'var(--accent)' }}>
                  Billing: Create bills, generate invoices & download PDFs
                </span>
              </>
            )}
          </div>

          {/* Password Form */}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-icon-wrap" style={{ position: 'relative' }}>
                <Lock size={16} className="input-icon" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  id="login-password"
                  type={showPwd ? 'text' : 'password'}
                  className="form-input"
                  style={{ paddingLeft: 44, paddingRight: 44 }}
                  placeholder={`Enter ${role} password`}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  style={{
                    position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex'
                  }}
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              className={`btn ${role === 'admin' ? 'btn-primary' : 'btn-accent'} w-full btn-lg`}
              style={{ marginTop: 8 }}
              disabled={loading}
            >
              {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Signing in...</> : `Sign in as ${role === 'admin' ? 'Admin' : 'Billing User'}`}
            </button>
          </form>

          <div className="separator" style={{ marginTop: 24 }}>
            <span>Default Credentials</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              { label: 'Admin Password', value: 'admin123', icon: <ShieldCheck size={13} /> },
              { label: 'Billing Password', value: 'billing123', icon: <Receipt size={13} /> },
            ].map(item => (
              <div key={item.label} style={{
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-glass)',
                border: '1px solid var(--border)',
                cursor: 'pointer',
              }}
                onClick={() => setPassword(item.value)}
                title="Click to use this password"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: 11, marginBottom: 4 }}>
                  {item.icon} {item.label}
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: 13, color: 'var(--text)' }}>{item.value}</div>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-faint)', textAlign: 'center', marginTop: 12 }}>
            Click a credential to fill it in. Change passwords in Admin → Settings.
          </p>
        </div>
      </div>
    </div>
  );
}

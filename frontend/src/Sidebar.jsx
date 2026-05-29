import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import {
  LayoutDashboard, Package, FileText, BarChart3, Settings,
  Receipt, History, LogOut, ShieldCheck
} from 'lucide-react';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const adminLinks = [
    { to: '/', icon: <LayoutDashboard size={18} />, label: 'Dashboard', end: true },
    { to: '/products', icon: <Package size={18} />, label: 'Products' },
    { to: '/bills', icon: <FileText size={18} />, label: 'All Bills' },
    { to: '/reports', icon: <BarChart3 size={18} />, label: 'Reports' },
    { to: '/settings', icon: <Settings size={18} />, label: 'Settings' },
  ];

  const billingLinks = [
    { to: '/', icon: <Receipt size={18} />, label: 'New Bill', end: true },
    { to: '/history', icon: <History size={18} />, label: 'Bill History' },
  ];

  const links = user?.role === 'admin' ? adminLinks : billingLinks;

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="logo-icon">🧾</div>
          <span className="logo-text">BillPro</span>
        </div>
        <div className={`sidebar-role-badge ${user?.role === 'admin' ? 'role-admin' : 'role-billing'}`}>
          <ShieldCheck size={10} />
          {user?.role === 'admin' ? 'Administrator' : 'Billing User'}
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">
          {user?.role === 'admin' ? 'Management' : 'Billing'}
        </div>
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            id={`nav-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <button id="logout-btn" className="logout-btn" onClick={handleLogout}>
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

import React from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Package, FileText } from 'lucide-react';

import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Products from './pages/Products';
import Invoices from './pages/Invoices';

function App() {
    return (
        <div className="app-container">
            <aside className="sidebar glass-panel" style={{ margin: '16px', borderRadius: '16px' }}>
                <div className="sidebar-logo">
                    <div style={{ width: 32, height: 32, background: 'var(--primary-color)', borderRadius: 8 }}></div>
                    BillingPro
                </div>
                <nav className="nav-links">
                    <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} end>
                        <LayoutDashboard size={20} /> Dashboard
                    </NavLink>
                    <NavLink to="/customers" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                        <Users size={20} /> Customers
                    </NavLink>
                    <NavLink to="/products" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                        <Package size={20} /> Products/Services
                    </NavLink>
                    <NavLink to="/invoices" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                        <FileText size={20} /> Invoices
                    </NavLink>
                </nav>
            </aside>

            <main className="main-content">
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/customers" element={<Customers />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/invoices" element={<Invoices />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;

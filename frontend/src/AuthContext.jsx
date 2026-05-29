import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { role: 'admin' | 'billing' }
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore session
    const saved = localStorage.getItem('billing_user');
    if (saved) {
      try { setUser(JSON.parse(saved)); } catch {}
    }
    // Load settings
    api.get('/settings').then(s => setSettings(s)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const login = async (role, password) => {
    const s = settings || await api.get('/settings');
    if (!settings) setSettings(s);
    const correct = role === 'admin' ? s.adminPassword : s.billingPassword;
    if (password === correct) {
      const u = { role };
      setUser(u);
      localStorage.setItem('billing_user', JSON.stringify(u));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('billing_user');
  };

  const refreshSettings = () => api.get('/settings').then(setSettings);

  return (
    <AuthContext.Provider value={{ user, settings, loading, login, logout, refreshSettings }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

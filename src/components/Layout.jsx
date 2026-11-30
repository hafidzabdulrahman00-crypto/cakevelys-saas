import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, Store, ClipboardList, Users, Package, Wallet,
  Settings, Menu, X, Building2, UserCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Layout({ activePage, pageDirection = 'forward', onNavigate, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { tenants, currentTenant, currentRole, switchTenant, switchRole } = useStore();

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const navItems = [
    { id: 'dashboard', label: 'Ringkasan', icon: LayoutDashboard },
    { id: 'orders-admin', label: 'Pesanan', icon: ClipboardList },
    { id: 'crm', label: 'Pelanggan', icon: Users },
    { id: 'scm', label: 'Stok bahan', icon: Package },
    { id: 'finance', label: 'Keuangan', icon: Wallet },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  const handleNav = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <div className="app-shell app-shell-stage">
      <div className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`} onClick={() => setMobileOpen(false)} aria-hidden="true" />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">C</div>
          <div style={{ minWidth: 0 }}>
            <div className="brand-title">Cakevelys</div>
            <div className="brand-sub">Custom cake studio</div>
          </div>
          <button type="button" className="mobile-menu-btn" style={{ marginLeft: 'auto', background: 'transparent', color: 'var(--cocoa)', borderColor: 'var(--border-soft)' }} onClick={() => setMobileOpen(false)} aria-label="Tutup menu">
            <X size={16} />
          </button>
        </div>

        <div className="nav-section-label">MENU</div>
        <nav className="nav-list" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button key={item.id} type="button" className={`nav-item ${isActive ? 'active' : ''}`} onClick={() => handleNav(item.id)}>
                <span className="nav-item-left">
                  <span className="admin-nav-icon" aria-hidden="true"><Icon size={16} /></span>
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-secondary-link">
          <button type="button" className={`nav-item ${activePage === 'storefront' ? 'active' : ''}`} onClick={() => handleNav('storefront')}>
            <span className="nav-item-left">
              <span className="admin-nav-icon" aria-hidden="true"><Store size={16} /></span>
              <span>Lihat toko</span>
            </span>
            <span className="sidebar-external-mark">↗</span>
          </button>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-footer-label">TOKO AKTIF</div>
          <strong>{currentTenant.name}</strong>
          <div className="sidebar-footer-controls">
            <label className="switcher-box" title="Ganti toko">
              <Building2 size={13} />
              <span>Toko</span>
              <select value={currentTenant.id} onChange={(event) => switchTenant(event.target.value)}>
                {tenants.map((tenant) => <option key={tenant.id} value={tenant.id}>{tenant.name}</option>)}
              </select>
            </label>
            <label className="switcher-box" title="Ganti hak akses">
              <UserCheck size={13} />
              <span>Akses</span>
              <select value={currentRole} onChange={(event) => switchRole(event.target.value)}>
                <option value="owner">Pemilik ({currentTenant.ownerName})</option>
                <option value="admin">Admin operasional</option>
              </select>
            </label>
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button type="button" className="mobile-menu-btn" onClick={() => setMobileOpen(true)} aria-label="Buka menu navigasi"><Menu size={18} /></button>
            <div className="admin-topbar-title">{currentTenant.name}</div>
          </div>
          <div className="topbar-controls">
            <span className="admin-topbar-status"><span /> Toko aktif</span>
            <button
              type="button"
              className="topbar-store-btn"
              onClick={() => handleNav('storefront')}
            >
              <Store size={14} />
              <span>Lihat toko</span>
            </button>
          </div>
        </header>
        <main className="page-content">
          <div key={`${currentTenant.id}:${activePage}`} className="admin-page-stage" data-motion-dir={pageDirection}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

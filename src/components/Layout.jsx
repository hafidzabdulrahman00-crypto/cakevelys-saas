import React, { useState } from 'react';
import {
  LayoutDashboard, Store, ClipboardList, Users, Package, Wallet,
  Settings, Menu, X, Building2, UserCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Layout({ activePage, onNavigate, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { tenants, currentTenant, currentRole, switchTenant, switchRole } = useStore();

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
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Navigasi admin">
        <div className="sidebar-brand">
          <div className="brand-mark" aria-hidden="true">c.</div>
          <div className="sidebar-brand-copy" style={{ minWidth: 0 }}>
            <div className="brand-title">Cakevelys</div>
            <div className="brand-sub">Custom cake studio</div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn sidebar-close-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu"
          >
            <X size={17} />
          </button>
        </div>

        <div className="nav-section-label">Workspace</div>
        <nav className="nav-list" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="nav-item-left">
                  <Icon size={17} strokeWidth={1.7} />
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-secondary-link">
          <button
            type="button"
            className={`nav-item storefront-nav-link ${activePage === 'storefront' ? 'active' : ''}`}
            onClick={() => handleNav('storefront')}
            aria-current={activePage === 'storefront' ? 'page' : undefined}
          >
            <span className="nav-item-left">
              <Store size={17} strokeWidth={1.7} />
              <span>Lihat toko</span>
            </span>
          </button>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-footer-label">Toko yang dikelola</div>
          <strong>{currentTenant.name}</strong>
          <div className="sidebar-footer-controls">
            <label className="switcher-box" title="Ganti toko">
              <Building2 size={14} />
              <span>Toko</span>
              <select value={currentTenant.id} onChange={(event) => switchTenant(event.target.value)}>
                {tenants.map((tenant) => (
                  <option key={tenant.id} value={tenant.id}>{tenant.name}</option>
                ))}
              </select>
            </label>
            <label className="switcher-box" title="Ganti hak akses">
              <UserCheck size={14} />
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
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={mobileOpen}
            >
              <Menu size={18} />
            </button>
            <div>
              <div className="admin-topbar-title">{currentTenant.name}</div>
              <div className="admin-topbar-subtitle">Panel pengelolaan toko</div>
            </div>
          </div>
          <div className="topbar-controls">
            <span className="admin-topbar-status"><span /> Toko aktif</span>
          </div>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}

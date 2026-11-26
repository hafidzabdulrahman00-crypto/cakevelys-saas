import React, { useState } from 'react';
import {
  LayoutDashboard, Store, ClipboardList, Users, Package, Wallet,
  Settings, Menu, X, Building2, UserCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Layout({ activePage, onNavigate, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { tenants, currentTenant, currentRole, switchTenant, switchRole, orders, inventory } = useStore();

  const waitingVerifyCount = orders.filter((order) => order.paymentStatus === 'waiting_verification').length;
  const lowStockCount = inventory.filter((item) => Number(item.currentStock) <= Number(item.minThreshold)).length;

  const navItems = [
    { id: 'dashboard', label: 'Ringkasan', icon: LayoutDashboard },
    { id: 'orders-admin', label: 'Pesanan', icon: ClipboardList, count: waitingVerifyCount },
    { id: 'crm', label: 'Pelanggan', icon: Users },
    { id: 'scm', label: 'Stok bahan', icon: Package, count: lowStockCount },
    { id: 'finance', label: 'Keuangan', icon: Wallet },
    { id: 'settings', label: 'Pengaturan toko', icon: Settings },
  ];

  const handleNav = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <div className="app-shell">
      <div className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`} onClick={() => setMobileOpen(false)} aria-hidden="true" />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">C</div>
          <div style={{ minWidth: 0 }}>
            <div className="brand-title">Cakevelys</div>
            <div className="brand-sub">Kelola tokomu dengan mudah</div>
          </div>
          <button type="button" className="mobile-menu-btn" style={{ marginLeft: 'auto', background: 'transparent', color: 'var(--cocoa)', borderColor: 'var(--border-soft)' }} onClick={() => setMobileOpen(false)} aria-label="Tutup menu">
            <X size={16} />
          </button>
        </div>

        <div className="nav-section-label">MENU UTAMA</div>
        <div className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button key={item.id} type="button" className={`nav-item ${isActive ? 'active' : ''}`} onClick={() => handleNav(item.id)}>
                <span className="nav-item-left"><Icon size={17} /><span>{item.label}</span></span>
                {item.count > 0 && <span className="nav-pill">{item.count}</span>}
              </button>
            );
          })}
        </div>

        <div className="sidebar-secondary-link">
          <button type="button" className={`nav-item ${activePage === 'storefront' ? 'active' : ''}`} onClick={() => handleNav('storefront')}>
            <span className="nav-item-left"><Store size={17} /><span>Lihat toko pelanggan</span></span>
            <span className="sidebar-external-mark">↗</span>
          </button>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-footer-label">TOKO AKTIF</div>
          <strong>{currentTenant.name}</strong>
          <div className="sidebar-footer-controls">
            <label className="switcher-box" title="Ganti toko">
              <Building2 size={14} />
              <span>Toko</span>
              <select value={currentTenant.id} onChange={(event) => switchTenant(event.target.value)}>
                {tenants.map((tenant) => <option key={tenant.id} value={tenant.id}>{tenant.name}</option>)}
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
            <button type="button" className="mobile-menu-btn" onClick={() => setMobileOpen(true)} aria-label="Buka menu navigasi"><Menu size={18} /></button>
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

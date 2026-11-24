import React, { useState } from 'react';
import {
  LayoutDashboard,
  Store,
  ClipboardList,
  Users,
  Package,
  Wallet,
  Settings,
  Menu,
  X,
  Building2,
  UserCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Layout({ activePage, onNavigate, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    storageMode,
    tenants,
    currentTenant,
    currentRole,
    switchTenant,
    switchRole,
    orders,
    inventory,
    getAlerts,
  } = useStore();

  const alertCount = getAlerts().length;
  const waitingVerifyCount = orders.filter((o) => o.paymentStatus === 'waiting_verification').length;
  const lowStockCount = inventory.filter((i) => Number(i.currentStock) <= Number(i.minThreshold)).length;

  const navGroups = [
    {
      label: 'Utama & SaaS (Anggota 1)',
      items: [
        { id: 'dashboard', label: 'Dashboard & Pengingat', icon: LayoutDashboard, pill: alertCount > 0 ? `${alertCount}` : 'ERP' },
        { id: 'settings', label: 'Pengaturan Toko & QRIS', icon: Settings, pill: 'SaaS' },
      ],
    },
    {
      label: 'Sisi Pelanggan (Anggota 2)',
      items: [{ id: 'storefront', label: 'Pesan Mandiri & Lacak', icon: Store, pill: 'Portal' }],
    },
    {
      label: 'Order & Pelanggan (Anggota 3)',
      items: [
        { id: 'orders-admin', label: 'Pesanan & Tracking', icon: ClipboardList, pill: waitingVerifyCount > 0 ? `${waitingVerifyCount} cek` : 'ERP' },
        { id: 'crm', label: 'Pelanggan & Komplain', icon: Users, pill: 'CRM' },
      ],
    },
    {
      label: 'Bahan & Keuangan (Anggota 4)',
      items: [
        { id: 'scm', label: 'Pemasok & Stok Bahan', icon: Package, pill: lowStockCount > 0 ? `${lowStockCount} tipis` : 'SCM' },
        { id: 'finance', label: 'Keuangan Bulanan', icon: Wallet, pill: 'ERP' },
      ],
    },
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

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">C</div>
          <div style={{ minWidth: 0 }}>
            <div className="brand-title">Cakevelys SaaS</div>
            <div className="brand-sub">ERP • SCM • CRM Kue Custom</div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            style={{ marginLeft: 'auto', background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu"
          >
            <X size={16} />
          </button>
        </div>

        {navGroups.map((group) => (
          <div key={group.label}>
            <div className="nav-section-label">{group.label}</div>
            <div className="nav-list">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => handleNav(item.id)}
                  >
                    <span className="nav-item-left">
                      <Icon size={17} />
                      <span>{item.label}</span>
                    </span>
                    <span className="nav-pill">{item.pill}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="sidebar-footer">
          <div>
            <strong>Database:</strong>{' '}
            {storageMode === 'd1' ? 'Cloudflare D1 (Aktif)' : 'Simulasi Lokal'}
          </div>
          <div style={{ marginTop: 4, opacity: 0.85 }}>
            All-in-One Cloudflare Workers + D1.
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
            >
              <Menu size={18} />
            </button>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--cocoa)' }}>{currentTenant.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Tenant ID: <code>{currentTenant.id}</code> (Isolasi Multi-Bisnis)
              </div>
            </div>
          </div>

          <div className="topbar-controls">
            <label className="switcher-box" title="Simulasi perpindahan bisnis SaaS (Multi-Tenant)">
              <Building2 size={14} />
              <span>Toko:</span>
              <select value={currentTenant.id} onChange={(e) => switchTenant(e.target.value)}>
                {tenants.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="switcher-box" title="Simulasi hak akses peran">
              <UserCheck size={14} />
              <span>Peran:</span>
              <select value={currentRole} onChange={(e) => switchRole(e.target.value)}>
                <option value="owner">Owner ({currentTenant.ownerName})</option>
                <option value="admin">Admin Operasional</option>
              </select>
            </label>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}

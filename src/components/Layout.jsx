import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Store,
  Tag,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { usePageScrollProgress, useSmoothScroll, useSpotlightDelegation } from '../hooks/useScrollMotion';
import { isBentoVariant } from '../utils/uiVariant';
import { todayLocalIso } from '../utils/date';

export default function Layout({
  activePage,
  pageDirection = 'forward',
  vendorSession = null,
  onVendorLogout,
  onNavigate,
  children,
}) {
  const isBentoAdmin = isBentoVariant();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [gliderPos, setGliderPos] = useState({ top: 0, height: 44, opacity: 0 });

  const shellRef = useRef(null);
  const navWrapRef = useRef(null);
  const navBtnRefs = useRef({});
  const adminScrollRef = useRef(null);

  useSmoothScroll({ disabled: mobileOpen });
  usePageScrollProgress(adminScrollRef);
  useSpotlightDelegation(shellRef);

  const {
    tenants,
    currentTenant,
    currentRole,
    orders,
    inventory,
    complaints,
    getDailyLoad,
    switchTenant,
    switchRole,
  } = useStore();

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

  const todayIso = useMemo(() => todayLocalIso(), []);
  const todayLoad = getDailyLoad(todayIso);
  const loadPct = Math.min(100, Math.round((todayLoad.orderCount / Math.max(1, todayLoad.maxOrders)) * 100));
  const waitingVerifyCount = orders.filter((o) => o.paymentStatus === 'waiting_verification').length;
  const lowStockCount = inventory.filter((i) => Number(i.currentStock) <= Number(i.minThreshold)).length;
  const openComplaintsCount = complaints.filter((c) => c.status === 'open').length;
  const activeVouchersCount = (currentTenant.vouchers || []).filter(
    (v) => v.active && (Number(v.usedCount) || 0) < (Number(v.maxQuota) || 1)
  ).length;
  const isOwner = currentRole !== 'admin';
  const sessionIsOwner = !vendorSession || vendorSession.role === 'owner';
  const vendorDisplayName = vendorSession?.displayName || (isOwner ? currentTenant.ownerName : 'Admin Dapur');

  const opsItems = [
    { id: 'dashboard', label: isBentoAdmin ? 'Ringkasan' : 'Ringkasan & Jadwal', badge: 0, icon: LayoutDashboard },
    { id: 'orders-admin', label: isBentoAdmin ? 'Pesanan' : 'Pesanan & QRIS', badge: waitingVerifyCount, icon: ClipboardList },
    { id: 'crm', label: isBentoAdmin ? 'Pelanggan' : 'Pelanggan & Komplain', badge: openComplaintsCount, icon: Users },
  ];

  const bizItems = [
    ...(isOwner ? [{ id: 'finance', label: isBentoAdmin ? 'Keuangan' : 'Keuangan & Arus Kas', badge: 0, icon: Wallet }] : []),
    { id: 'vouchers', label: isBentoAdmin ? 'Voucher' : 'Voucher & Promo', badge: activeVouchersCount, icon: Tag },
    { id: 'scm', label: isBentoAdmin ? 'Stok Bahan' : 'Stok Bahan & Nota', badge: lowStockCount, icon: Package },
    ...(isOwner ? [{ id: 'settings', label: isBentoAdmin ? 'Pengaturan' : 'Pengaturan Toko & QRIS', badge: 0, icon: Settings }] : []),
  ];

  const activeNavLabel = [...opsItems, ...bizItems].find((item) => item.id === activePage)?.label || 'Ringkasan';

  useEffect(() => {
    const syncGlider = () => {
      const wrap = navWrapRef.current;
      const btn = navBtnRefs.current[activePage];
      if (!wrap || !btn || btn.offsetHeight === 0) {
        setGliderPos((prev) => ({ ...prev, opacity: 0 }));
        return;
      }
      const wRect = wrap.getBoundingClientRect();
      const bRect = btn.getBoundingClientRect();
      setGliderPos({
        top: Math.round(bRect.top - wRect.top + wrap.scrollTop),
        height: Math.round(bRect.height),
        opacity: 1,
      });
    };

    syncGlider();
    const rafId = window.requestAnimationFrame(syncGlider);
    const settleTimer = window.setTimeout(syncGlider, 280);
    window.addEventListener('resize', syncGlider, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener('resize', syncGlider);
    };
  }, [activePage, currentRole, sidebarCollapsed, mobileOpen, switcherOpen]);

  const handleNav = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const renderNavBtn = (item, index) => {
    const Icon = item.icon;
    const isActive = activePage === item.id;
    const ariaText = item.badge > 0 ? `${item.label} (${item.badge})` : item.label;
    return (
      <button
        key={item.id}
        ref={(el) => {
          navBtnRefs.current[item.id] = el;
        }}
        type="button"
        className={`nav-item ${isActive ? 'active' : ''}`}
        onClick={() => handleNav(item.id)}
        aria-label={ariaText}
        aria-current={isActive ? 'page' : undefined}
        data-tooltip={ariaText}
        title={ariaText}
        style={{ '--stagger': `${index * 35}ms` }}
      >
        <span className="nav-item-left">
          <span className="admin-nav-icon" aria-hidden="true"><Icon size={17} /></span>
          <span className="nav-item-text">{item.label}</span>
        </span>
        <span className="cv-nav-item-right" aria-hidden="true">
          {item.badge > 0 && <span className="cv-side-badge">{item.badge}</span>}
          <ChevronRight size={14} className="cv-nav-arrow" />
        </span>
      </button>
    );
  };

  return (
    <div ref={shellRef} className={`app-shell cv-admin-shell ${isBentoAdmin ? 'cb-admin-bento' : ''}`.trim()}>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <aside
        className={`sidebar ${mobileOpen ? 'open' : ''} ${sidebarCollapsed ? 'is-collapsed' : ''}`.trim()}
        aria-label="Navigasi vendor"
      >
        <div className="sidebar-brand">
          <div className="brand-mark" aria-hidden="true">C</div>
          <div className="brand-text-col" style={{ minWidth: 0 }}>
            <div className="brand-title">{currentTenant.name}</div>
            <div className="brand-sub">
              {vendorDisplayName} · {isOwner ? 'Pemilik' : 'Operasional'}
            </div>
          </div>

          <button
            type="button"
            className="cv-sidebar-collapse-btn"
            onClick={() => setSidebarCollapsed((v) => !v)}
            aria-label={sidebarCollapsed ? 'Perluas navigasi samping' : 'Perkecil navigasi samping'}
            aria-pressed={sidebarCollapsed}
            title={sidebarCollapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={15} aria-hidden="true" /> : <PanelLeftClose size={15} aria-hidden="true" />}
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            style={{ marginLeft: 'auto', minWidth: 40, minHeight: 40 }}
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="cv-admin-quota-box">
          {isBentoAdmin ? (
            <>
              <div className="cv-quota-head">
                <span>Slot Hari Ini</span>
                <span className="cv-quota-pct">{todayLoad.orderCount}/{todayLoad.maxOrders}</span>
              </div>
              <div className="cv-quota-meter-track" aria-hidden="true">
                <div className="cv-quota-meter-fill" style={{ width: `${loadPct}%` }} />
              </div>
            </>
          ) : (
            <>
              <div className="cv-quota-head">
                <span>Kapasitas Hari Ini</span>
                <span className="cv-quota-pct">{loadPct}%</span>
              </div>
              <strong>
                {todayLoad.orderCount} / {todayLoad.maxOrders} Pesanan ({todayLoad.totalHours} / {todayLoad.maxHours} Jam)
              </strong>
              <div className="cv-quota-meter-track" aria-hidden="true">
                <div className="cv-quota-meter-fill" style={{ width: `${loadPct}%` }} />
              </div>
            </>
          )}
        </div>

        <div className="cv-sidebar-nav-wrap" ref={navWrapRef}>
          <span
            className="cv-side-glider"
            aria-hidden="true"
            style={{
              transform: `translate3d(0, ${gliderPos.top}px, 0)`,
              height: gliderPos.height,
              opacity: gliderPos.opacity,
            }}
          />

          <div className="nav-section-label">OPERASIONAL DAPUR</div>
          <nav className="nav-list" aria-label="Operasional dapur">
            {opsItems.map((item, idx) => renderNavBtn(item, idx))}
          </nav>

          <div className="nav-section-label">MANAJEMEN BISNIS</div>
          <nav className="nav-list" aria-label="Manajemen bisnis">
            {bizItems.map((item, idx) => renderNavBtn(item, opsItems.length + idx))}
          </nav>
        </div>

        <div className="sidebar-footer" style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary cv-sidebar-store-btn"
            style={{ width: '100%' }}
            onClick={() => handleNav('storefront')}
            data-tooltip="Buka Katalog Pelanggan"
            title="Buka Katalog Pelanggan"
          >
            <Store size={15} aria-hidden="true" />
            <span className="nav-item-text">Buka Katalog Pelanggan</span>
          </button>

          <div className="sidebar-footer-details">
            {isBentoAdmin && (
              <button
                type="button"
                className={`cb-switcher-toggle ${switcherOpen ? 'is-open' : ''}`.trim()}
                onClick={() => setSwitcherOpen((v) => !v)}
                aria-expanded={switcherOpen}
              >
                <span>{isOwner ? 'Pemilik' : 'Operasional'} · {currentTenant.name}</span>
                <ChevronDown size={13} aria-hidden="true" />
              </button>
            )}

            {(!isBentoAdmin || switcherOpen) && (
              <div
                className={`sidebar-footer-controls ${isBentoAdmin ? 'cb-expand-panel' : ''}`.trim()}
                style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: isBentoAdmin ? 8 : 0 }}
              >
                {tenants.length > 1 && (
                  <label className="switcher-box" htmlFor="sidebar-tenant-select">
                    <Building2 size={13} aria-hidden="true" />
                    <span>Toko</span>
                    <select
                      id="sidebar-tenant-select"
                      value={currentTenant.id}
                      onChange={(event) => switchTenant(event.target.value)}
                    >
                      {tenants.map((tenant) => (
                        <option key={tenant.id} value={tenant.id}>
                          {tenant.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                {sessionIsOwner && (
                  <label className="switcher-box" htmlFor="sidebar-role-select">
                    <UserCheck size={13} aria-hidden="true" />
                    <span>Akses</span>
                    <select
                      id="sidebar-role-select"
                      value={currentRole}
                      onChange={(event) => switchRole(event.target.value)}
                    >
                      <option value="owner">Pemilik ({currentTenant.ownerName})</option>
                      <option value="admin">Admin Operasional</option>
                    </select>
                  </label>
                )}
              </div>
            )}
          </div>

          {onVendorLogout && (
            <button
              type="button"
              className="btn btn-ghost btn-sm cv-sidebar-store-btn"
              style={{ width: '100%', color: 'var(--danger-text)', justifyContent: 'center' }}
              onClick={onVendorLogout}
              data-tooltip="Keluar Portal Vendor"
              title="Keluar Portal Vendor"
            >
              <LogOut size={14} aria-hidden="true" />
              <span className="nav-item-text">Keluar Vendor</span>
            </button>
          )}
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
              <Menu size={18} aria-hidden="true" />
            </button>
            {isBentoAdmin ? (
              <div className="cb-admin-breadcrumb">
                <span className="cb-breadcrumb-prefix">
                  <span>Portal Vendor</span>
                  <span aria-hidden="true">/</span>
                </span>
                <strong className="cb-breadcrumb-current">{activeNavLabel}</strong>
              </div>
            ) : (
              <div className="admin-topbar-title">{currentTenant.name}</div>
            )}
          </div>

          <div className="topbar-controls">
            <span className="admin-topbar-status">
              <span /> {vendorDisplayName} · {isOwner ? 'Pemilik' : 'Operasional'}
            </span>
            <button
              type="button"
              className="topbar-store-btn"
              onClick={() => handleNav('storefront')}
              aria-label="Buka Toko Pelanggan"
            >
              <Store size={14} aria-hidden="true" />
              <span className="topbar-label-full">{isBentoAdmin ? 'Toko Pelanggan' : 'Katalog Pelanggan'}</span>
              <span className="topbar-label-short">Toko</span>
            </button>
            {onVendorLogout && (
              <button
                type="button"
                className="topbar-store-btn topbar-logout-btn"
                style={{ color: 'var(--danger-text)' }}
                onClick={onVendorLogout}
                aria-label="Keluar dari Portal Vendor"
              >
                <LogOut size={14} aria-hidden="true" />
                <span className="topbar-logout-label">Keluar</span>
              </button>
            )}
          </div>
          <div className="cv-admin-scroll-track" aria-hidden="true">
            <div ref={adminScrollRef} className="cv-admin-scroll-bar" />
          </div>
        </header>

        <main className="page-content">
          <div key={`${currentTenant.id}:${activePage}`} className="admin-page-stage" data-motion-dir={pageDirection}>
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="cv-admin-bottom-nav" aria-label="Navigasi cepat admin">
        {[
          { id: isOwner ? 'finance' : 'dashboard', label: isOwner ? 'Keuangan' : 'Ringkasan', badge: 0, icon: isOwner ? Wallet : LayoutDashboard },
          { id: 'orders-admin', label: 'Pesanan', badge: waitingVerifyCount, icon: ClipboardList },
          { id: 'crm', label: 'Pelanggan', badge: openComplaintsCount, icon: Users },
          { id: 'scm', label: 'Stok', badge: lowStockCount, icon: Package },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activePage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={`cv-admin-bottom-btn ${active ? 'is-active' : ''}`}
              onClick={() => handleNav(tab.id)}
            >
              <span className="cv-bottom-icon-wrap">
                <Icon size={16} aria-hidden="true" />
                {tab.badge > 0 && (
                  <span className="cv-bottom-badge" aria-label={`${tab.badge} notifikasi`}>
                    {tab.badge > 9 ? '9+' : tab.badge}
                  </span>
                )}
              </span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

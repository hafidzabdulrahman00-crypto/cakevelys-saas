import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Badge, PageHeader } from '../../components/ui';
import OrderCatalogForm from './OrderCatalogForm';
import QrisPaymentView from './QrisPaymentView';
import OrderTrackingView from './OrderTrackingView';

/**
 * WILAYAH EKSKLUSIF ANGGOTA 2 (Branch: feat/storefront)
 * Folder: src/features/storefront/StorefrontPage.jsx
 *
 * Portal Pemesanan Mandiri, Pembayaran QRIS Dinamis Opsi 2, dan Lacak Pesanan Pelanggan.
 */
export default function StorefrontPage() {
  const { currentTenant, orders } = useStore();

  const [activeTab, setActiveTab] = useState('order'); // 'order', 'payment', 'tracking'
  const [activeOrder, setActiveOrder] = useState(null);
  const [activeOrderCode, setActiveOrderCode] = useState('');

  // Saat pelanggan selesai membuat pesanan di OrderCatalogForm
  const handleOrderCreated = (newOrder) => {
    setActiveOrder(newOrder);
    setActiveOrderCode(newOrder.orderCode);
    setActiveTab('payment');
  };

  // Navigasi ke Lacak Pesanan dari Pembayaran
  const handleNavigateToTrack = (code) => {
    if (code) {
      setActiveOrderCode(code);
    }
    setActiveTab('tracking');
  };

  // Navigasi ke Pembayaran dari Lacak Pesanan
  const handlePayOrder = (order) => {
    setActiveOrder(order);
    setActiveOrderCode(order.orderCode);
    setActiveTab('payment');
  };

  // Hitung jumlah pesanan tenant ini
  const tenantOrderCount = orders.filter((o) => o.businessId === currentTenant.id).length;

  return (
    <div className="stack-md">
      <PageHeader
        title={`Portal Pelanggan — ${currentTenant.name}`}
        subtitle={`Pesan kue custom secara mandiri, bayar nominal pas via QRIS Dinamis, dan lacak status pesanan langsung tanpa bolak-balik chat.`}
        module="Portal Pelanggan • Wilayah Anggota 2 (Hafidz Abdul Rahman)"
      />

      {/* Banner Identitas Toko / Tenant Active */}
      <div
        style={{
          padding: '16px 20px',
          borderRadius: 14,
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-soft)',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 20 }}>🎂</span>
            <h2 style={{ fontSize: 18, margin: 0, color: 'var(--cocoa)' }}>{currentTenant.name}</h2>
            <Badge tone="primary">{currentTenant.slug === 'cakevelys' ? 'Toko Utama' : 'Tenant Mitra'}</Badge>
          </div>
          <div style={{ fontSize: 13, color: 'var(--cocoa-soft)', marginTop: 4 }}>
            📍 {currentTenant.address || 'Jakarta Selatan'} • 🕒 Buka {currentTenant.operationalHours || '08:00 - 20:00 WIB'} • 📸 @{currentTenant.instagram || 'cakevelys'}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-muted)' }}>
            <div>Total Pesanan Toko: <strong>{tenantOrderCount}</strong></div>
            <div>Katalog Tersedia: <strong>{currentTenant.catalog.length} Produk</strong></div>
          </div>
        </div>
      </div>

      {/* Navigasi Tab Storefront */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          borderBottom: '2px solid var(--border-soft)',
          paddingBottom: 4,
          overflowX: 'auto',
        }}
      >
        <button
          type="button"
          onClick={() => setActiveTab('order')}
          style={{
            padding: '10px 18px',
            borderRadius: '8px 8px 0 0',
            border: 'none',
            background: activeTab === 'order' ? 'var(--primary)' : 'transparent',
            color: activeTab === 'order' ? '#ffffff' : 'var(--cocoa)',
            fontWeight: 700,
            fontSize: 14,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            transition: 'all 0.2s',
          }}
        >
          <span>🎂</span>
          <span>1. Pesan Kue Custom</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('payment')}
          style={{
            padding: '10px 18px',
            borderRadius: '8px 8px 0 0',
            border: 'none',
            background: activeTab === 'payment' ? 'var(--primary)' : 'transparent',
            color: activeTab === 'payment' ? '#ffffff' : 'var(--cocoa)',
            fontWeight: 700,
            fontSize: 14,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            transition: 'all 0.2s',
          }}
        >
          <span>💳</span>
          <span>2. Pembayaran QRIS Dinamis</span>
          {activeOrder && activeOrder.paymentStatus === 'pending_payment' && (
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: '#f59e0b',
                display: 'inline-block',
              }}
            />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tracking')}
          style={{
            padding: '10px 18px',
            borderRadius: '8px 8px 0 0',
            border: 'none',
            background: activeTab === 'tracking' ? 'var(--primary)' : 'transparent',
            color: activeTab === 'tracking' ? '#ffffff' : 'var(--cocoa)',
            fontWeight: 700,
            fontSize: 14,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            transition: 'all 0.2s',
          }}
        >
          <span>🔍</span>
          <span>3. Lacak Pesanan (Tracking)</span>
        </button>
      </div>

      {/* Konten Tab Terpilih */}
      {activeTab === 'order' && (
        <OrderCatalogForm onOrderCreated={handleOrderCreated} />
      )}

      {activeTab === 'payment' && (
        <QrisPaymentView
          order={activeOrder}
          onTrackOrder={handleNavigateToTrack}
        />
      )}

      {activeTab === 'tracking' && (
        <OrderTrackingView
          initialOrderCode={activeOrderCode}
          onPayOrder={handlePayOrder}
        />
      )}
    </div>
  );
}

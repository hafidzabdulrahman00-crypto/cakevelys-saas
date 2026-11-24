import React, { useState } from 'react';
import { CakeSlice, CreditCard, Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import OrderCatalogForm from './OrderCatalogForm';
import QrisPaymentView from './QrisPaymentView';
import OrderTrackingView from './OrderTrackingView';

const NAV_ITEMS = [
  { id: 'order', label: 'Pesan Kue', icon: CakeSlice },
  { id: 'payment', label: 'Pembayaran', icon: CreditCard },
  { id: 'tracking', label: 'Lacak Pesanan', icon: Search },
];

export default function StorefrontPage() {
  const { currentTenant } = useStore();
  const [activeTab, setActiveTab] = useState('order');
  const [activeOrder, setActiveOrder] = useState(null);
  const [activeOrderCode, setActiveOrderCode] = useState('');

  const handleOrderCreated = (newOrder) => {
    setActiveOrder(newOrder);
    setActiveOrderCode(newOrder.orderCode);
    setActiveTab('payment');
  };

  const handleNavigateToTrack = (code) => {
    if (code) setActiveOrderCode(code);
    setActiveTab('tracking');
  };

  const handlePayOrder = (order) => {
    setActiveOrder(order);
    setActiveOrderCode(order.orderCode);
    setActiveTab('payment');
  };

  return (
    <main
      aria-label="Portal pelanggan Cakevelys"
      style={{
        width: '100%',
        maxWidth: 1080,
        margin: '0 auto',
        padding: 'clamp(16px, 3vw, 28px)',
        color: 'var(--text-main)',
      }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          paddingBottom: 18,
          borderBottom: '1px solid var(--border-soft)',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ color: 'var(--cocoa)', fontFamily: 'Georgia, serif', fontSize: 25, fontWeight: 700, letterSpacing: '-0.04em' }}>
            cakevelys.
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>
            {currentTenant.name}
          </div>
        </div>
        <span style={{ color: 'var(--text-muted)', fontSize: 12, whiteSpace: 'nowrap' }}>
          Homemade with love
        </span>
      </header>

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gap: 10,
          padding: 'clamp(28px, 5vw, 52px) 0 28px',
        }}
      >
        <div style={{ color: 'var(--primary)', fontSize: 11, fontWeight: 800, letterSpacing: '.14em', textTransform: 'uppercase' }}>
          Homemade cake
        </div>
        <h1
          style={{
            maxWidth: 650,
            margin: 0,
            color: 'var(--cocoa)',
            fontFamily: 'Georgia, serif',
            fontSize: 'clamp(30px, 5vw, 48px)',
            lineHeight: 1.12,
            fontWeight: 600,
            letterSpacing: '-.035em',
          }}
        >
          Sweet moments, made for you.
        </h1>
        <p style={{ maxWidth: 520, margin: 0, color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.8 }}>
          Kue spesial untuk setiap momen berharga. Pilih kue favoritmu dan buat pesanan dengan mudah.
        </p>
      </section>

      <nav
        aria-label="Navigasi pelanggan"
        style={{
          display: 'flex',
          gap: 8,
          overflowX: 'auto',
          borderBottom: '1px solid var(--border-soft)',
          marginBottom: 22,
        }}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                flexShrink: 0,
                padding: '12px 14px',
                border: 0,
                borderBottom: isActive ? '2px solid var(--primary)' : '2px solid transparent',
                background: 'transparent',
                color: isActive ? 'var(--cocoa)' : 'var(--text-muted)',
                fontFamily: 'inherit',
                fontSize: 13,
                fontWeight: isActive ? 800 : 600,
                cursor: 'pointer',
              }}
            >
              <Icon size={15} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {activeTab === 'order' && <OrderCatalogForm onOrderCreated={handleOrderCreated} />}
      {activeTab === 'payment' && (
        <QrisPaymentView order={activeOrder} onTrackOrder={handleNavigateToTrack} />
      )}
      {activeTab === 'tracking' && (
        <OrderTrackingView initialOrderCode={activeOrderCode} onPayOrder={handlePayOrder} />
      )}

      <footer
        style={{
          marginTop: 28,
          paddingTop: 16,
          borderTop: '1px solid var(--border-soft)',
          color: 'var(--text-muted)',
          fontSize: 11,
          textAlign: 'center',
        }}
      >
        © {new Date().getFullYear()} {currentTenant.name}
      </footer>
    </main>
  );
}

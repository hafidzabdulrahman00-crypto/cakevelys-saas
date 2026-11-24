import React, { useState } from 'react';
import {
  CakeSlice,
  CreditCard,
  Search,
  Store,
  MapPin,
  Clock3,
  Instagram,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Badge } from '../../components/ui';
import OrderCatalogForm from './OrderCatalogForm';
import QrisPaymentView from './QrisPaymentView';
import OrderTrackingView from './OrderTrackingView';

/**
 * WILAYAH EKSKLUSIF ANGGOTA 2 (Branch: feat/storefront)
 * Portal pelanggan: pemesanan mandiri, QRIS Dinamis, dan pelacakan pesanan.
 * UI mengikuti theme.css dan komponen bersama; jangan menambah framework CSS.
 */
const STEPS = [
  { id: 'order', label: 'Pesan kue', description: 'Pilih produk dan isi detail', icon: CakeSlice },
  { id: 'payment', label: 'Pembayaran', description: 'Bayar dengan QRIS', icon: CreditCard },
  { id: 'tracking', label: 'Lacak pesanan', description: 'Pantau proses pesanan', icon: Search },
];

export default function StorefrontPage() {
  const { currentTenant, orders } = useStore();
  const [activeTab, setActiveTab] = useState('order');
  const [activeOrder, setActiveOrder] = useState(null);
  const [activeOrderCode, setActiveOrderCode] = useState('');

  const tenantOrderCount = orders.filter((order) => order.businessId === currentTenant.id).length;
  const activeStepIndex = STEPS.findIndex((step) => step.id === activeTab);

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
    <main className="stack-md" aria-label="Portal pelanggan Cakevelys">
      <section
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: 'clamp(20px, 4vw, 32px)',
          borderRadius: 18,
          color: '#fff',
          background: 'linear-gradient(115deg, var(--cocoa) 0%, #654638 100%)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: 220,
            height: 220,
            right: -70,
            top: -95,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.06)',
            pointerEvents: 'none',
          }}
        />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 720 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span
              style={{
                display: 'grid',
                placeItems: 'center',
                width: 38,
                height: 38,
                borderRadius: 12,
                color: '#fff',
                background: 'var(--primary)',
              }}
            >
              <CakeSlice size={21} />
            </span>
            <span style={{ color: '#f4dfe2', fontSize: 13, fontWeight: 700, letterSpacing: '.04em' }}>
              {currentTenant.name}
            </span>
            <Badge tone="success">Pemesanan online</Badge>
          </div>
          <h1 style={{ color: '#fff', fontSize: 'clamp(24px, 4vw, 34px)', lineHeight: 1.2, marginBottom: 10 }}>
            Kue spesial, dibuat sesuai ceritamu.
          </h1>
          <p style={{ color: '#eadbd2', fontSize: 14, maxWidth: 580, lineHeight: 1.7 }}>
            Pilih kue, ceritakan desain yang kamu inginkan, lalu pesan langsung dari sini.
            Pembayaran dan perkembangan pesanan bisa kamu pantau dalam satu tempat.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 20, color: '#f3e6df', fontSize: 12 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Clock3 size={14} /> {currentTenant.operationalHours || '08.00–20.00 WIB'}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <MapPin size={14} /> {currentTenant.address || 'Informasi lokasi toko'}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Instagram size={14} /> @{currentTenant.instagram || 'cakevelys'}
            </span>
          </div>
        </div>
      </section>

      <section
        className="card"
        style={{ padding: '16px 18px' }}
        aria-label="Tahapan pemesanan"
      >
        <div className="row-between" style={{ marginBottom: 14 }}>
          <div>
            <div style={{ fontWeight: 800, color: 'var(--cocoa)', fontSize: 15 }}>Alur pemesanan</div>
            <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 3 }}>
              Ikuti tiga langkah sederhana sampai pesanan selesai.
            </div>
          </div>
          <Badge tone="primary">Langkah {activeStepIndex + 1} dari 3</Badge>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: 8,
          }}
        >
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            const isActive = activeTab === step.id;
            const isComplete = index < activeStepIndex;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveTab(step.id)}
                aria-current={isActive ? 'step' : undefined}
                style={{
                  minWidth: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  textAlign: 'left',
                  padding: '12px 10px',
                  borderRadius: 12,
                  border: isActive ? '1px solid var(--primary)' : '1px solid var(--border-soft)',
                  background: isActive ? 'var(--primary-soft)' : 'var(--bg-surface)',
                  color: 'var(--text-main)',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <span
                  style={{
                    width: 34,
                    height: 34,
                    flexShrink: 0,
                    borderRadius: 10,
                    display: 'grid',
                    placeItems: 'center',
                    color: isActive ? '#fff' : isComplete ? 'var(--success-text)' : 'var(--cocoa-soft)',
                    background: isActive ? 'var(--primary)' : isComplete ? 'var(--success-bg)' : 'var(--bg-subtle)',
                  }}
                >
                  {isComplete ? <CheckCircle2 size={17} /> : <Icon size={17} />}
                </span>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 13, fontWeight: 800, color: isActive ? 'var(--primary-hover)' : 'var(--cocoa)' }}>
                    {step.label}
                  </span>
                  <span style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    {step.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {activeTab === 'order' && <OrderCatalogForm onOrderCreated={handleOrderCreated} />}

      {activeTab === 'payment' && (
        <QrisPaymentView order={activeOrder} onTrackOrder={handleNavigateToTrack} />
      )}

      {activeTab === 'tracking' && (
        <OrderTrackingView initialOrderCode={activeOrderCode} onPayOrder={handlePayOrder} />
      )}

      <footer
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
          padding: '12px 2px',
          borderTop: '1px solid var(--border-soft)',
          color: 'var(--text-muted)',
          fontSize: 11,
        }}
      >
        <span><Store size={13} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 5 }} />{currentTenant.name} · Portal pemesanan pelanggan</span>
        <span>{tenantOrderCount} pesanan tercatat di simulasi toko</span>
      </footer>
    </main>
  );
}

import React, { useRef, useState } from 'react';
import { ArrowLeft, CakeSlice, CreditCard, Search, Store } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import OrderCatalogForm from './OrderCatalogForm';
import QrisPaymentView from './QrisPaymentView';
import OrderTrackingView from './OrderTrackingView';

const NAV_ITEMS = [
  { id: 'order', label: 'Pesan kue', icon: CakeSlice },
  { id: 'payment', label: 'Pembayaran', icon: CreditCard },
  { id: 'tracking', label: 'Lacak pesanan', icon: Search },
];

export default function StorefrontPage({ onBackToAdmin }) {
  const { currentTenant } = useStore();
  const [activeTab, setActiveTab] = useState('order');
  const orderSectionRef = useRef(null);

  const handleExploreCatalog = () => {
    setActiveTab('order');
    requestAnimationFrame(() => {
      orderSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };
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
    <div className="storefront-shell">
      <header className="storefront-header">
        <a className="storefront-brand" href="#top" onClick={(e) => { e.preventDefault(); setActiveTab('order'); }}>
          <span className="storefront-brand-mark"><CakeSlice size={19} /></span>
          <span>
            <strong>{currentTenant.name}</strong>
            <small>Freshly made, just for you</small>
          </span>
        </a>
        <button className="storefront-admin-link" type="button" onClick={onBackToAdmin}>
          <ArrowLeft size={15} /> Kembali ke admin
        </button>
      </header>

      <main id="top" className="storefront-main" aria-label="Portal pelanggan">
        <section className="storefront-hero storefront-hero-premium">
          <div className="storefront-hero-copy">
            <span className="storefront-eyebrow"><span className="storefront-eyebrow-line" /> THE ART OF CELEBRATION</span>
            <h1>Made to make<br /><em>moments sweeter.</em></h1>
            <p>Setiap perayaan punya ceritanya sendiri. Kami hadirkan kue custom yang dibuat dengan detail, rasa, dan sentuhan personal.</p>
            <button className="storefront-hero-cta" type="button" onClick={handleExploreCatalog}>Temukan kue istimewa</button>
            <div className="storefront-hero-note"><span>01</span> HANDCRAFTED WITH LOVE · MADE FOR YOUR MOMENT</div>
          </div>
          <div className="storefront-hero-visual">
            <img src="/images/catalog/IMG_9867.jpg" alt="Koleksi custom cake Cakevelys" />
            <div className="storefront-hero-stamp"><span>CAKEVELYS</span><small>Custom cake studio</small></div>
          </div>
        </section>

        <nav className="storefront-nav" aria-label="Menu pelanggan">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`storefront-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <section ref={orderSectionRef} className="storefront-content" id="katalog-kue">
          {activeTab === 'order' && <OrderCatalogForm onOrderCreated={handleOrderCreated} />}
          {activeTab === 'payment' && (
            <QrisPaymentView order={activeOrder} onTrackOrder={handleNavigateToTrack} />
          )}
          {activeTab === 'tracking' && (
            <OrderTrackingView initialOrderCode={activeOrderCode} onPayOrder={handlePayOrder} />
          )}
        </section>

        <footer className="storefront-footer">
          © {new Date().getFullYear()} {currentTenant.name}. Made with care.
        </footer>
      </main>
    </div>
  );
}

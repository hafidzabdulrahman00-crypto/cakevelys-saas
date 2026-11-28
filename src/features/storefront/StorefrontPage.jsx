import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CakeSlice, CreditCard, Search } from 'lucide-react';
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
  const [activeOrder, setActiveOrder] = useState(null);
  const [activeOrderCode, setActiveOrderCode] = useState('');

  const shellRef = useRef(null);
  const orderSectionRef = useRef(null);
  const pointerRafRef = useRef(0);

  // Passive scroll parallax updating CSS custom properties without React re-renders
  useEffect(() => {
    const shellEl = shellRef.current;
    if (!shellEl || typeof window === 'undefined') return undefined;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReduced) return undefined;

    let scrollRafId = 0;
    const applyScrollParallax = () => {
      scrollRafId = 0;
      const clamped = Math.min(window.scrollY || 0, 700);
      shellEl.style.setProperty('--parallax-slow', `${(clamped * 0.08).toFixed(1)}px`);
      shellEl.style.setProperty('--parallax-med', `${(clamped * 0.14 - 18).toFixed(1)}px`);
      shellEl.style.setProperty('--parallax-fast', `${(clamped * -0.11).toFixed(1)}px`);
    };

    const handleScroll = () => {
      if (!scrollRafId) {
        scrollRafId = window.requestAnimationFrame(applyScrollParallax);
      }
    };

    applyScrollParallax();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollRafId) window.cancelAnimationFrame(scrollRafId);
      if (pointerRafRef.current) window.cancelAnimationFrame(pointerRafRef.current);
    };
  }, []);

  const handleHeroPointerMove = (event) => {
    const shellEl = shellRef.current;
    if (!shellEl || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
    if (!window.matchMedia?.('(hover: hover)')?.matches) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const ratioX = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const offsetX = Math.max(-6, Math.min(6, ratioX * 12));

    if (pointerRafRef.current) window.cancelAnimationFrame(pointerRafRef.current);
    pointerRafRef.current = window.requestAnimationFrame(() => {
      pointerRafRef.current = 0;
      shellEl.style.setProperty('--pointer-x', `${offsetX.toFixed(1)}px`);
    });
  };

  const handleHeroPointerLeave = () => {
    const shellEl = shellRef.current;
    if (!shellEl) return;
    if (pointerRafRef.current) window.cancelAnimationFrame(pointerRafRef.current);
    pointerRafRef.current = window.requestAnimationFrame(() => {
      pointerRafRef.current = 0;
      shellEl.style.setProperty('--pointer-x', '0px');
    });
  };

  const scrollToContent = () => {
    window.requestAnimationFrame(() => {
      orderSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
  };

  const handleExploreCatalog = () => {
    setActiveTab('order');
    scrollToContent();
  };

  const handleOrderCreated = (newOrder) => {
    setActiveOrder(newOrder);
    setActiveOrderCode(newOrder.orderCode);
    setActiveTab('payment');
    scrollToContent();
  };

  const handleNavigateToTrack = (code) => {
    if (code) setActiveOrderCode(code);
    setActiveTab('tracking');
    scrollToContent();
  };

  const handlePayOrder = (order) => {
    setActiveOrder(order);
    setActiveOrderCode(order.orderCode);
    setActiveTab('payment');
    scrollToContent();
  };

  return (
    <div ref={shellRef} className="storefront-shell">
      <header className="storefront-header">
        <a
          className="storefront-brand"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('order');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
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
        <section
          className="storefront-hero storefront-hero-premium"
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
        >
          <div className="storefront-hero-glow" aria-hidden="true" />
          <div className="storefront-hero-copy">
            <span className="storefront-eyebrow"><span className="storefront-eyebrow-line" /> THE ART OF CELEBRATION</span>
            <h1>Made to make<br /><em>moments sweeter.</em></h1>
            <p>Setiap perayaan punya ceritanya sendiri. Kami hadirkan kue custom yang dibuat dengan detail, rasa, dan sentuhan personal.</p>
            <button className="storefront-hero-cta" type="button" onClick={handleExploreCatalog}>
              Temukan kue istimewa <span aria-hidden="true">→</span>
            </button>
            <div className="storefront-hero-note"><span>01</span> HANDCRAFTED WITH LOVE · MADE FOR YOUR MOMENT</div>
          </div>

          <div className="storefront-hero-visual">
            <div className="storefront-hero-img-frame">
              <img
                src="/images/catalog/IMG_9867.jpg"
                alt="Koleksi custom cake Cakevelys"
                decoding="async"
                fetchPriority="high"
              />
            </div>
            <div className="storefront-hero-mini-card" aria-hidden="true">
              <img src="/images/catalog/IMG_9871.jpg" alt="" decoding="async" />
              <div>
                <strong>Floral & Custom</strong>
                <small>100% Homemade</small>
              </div>
            </div>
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
                onClick={() => handleSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <section ref={orderSectionRef} className="storefront-content" id="katalog-kue">
          <div key={activeTab} className="storefront-tab-stage">
            {activeTab === 'order' && <OrderCatalogForm onOrderCreated={handleOrderCreated} />}
            {activeTab === 'payment' && (
              <QrisPaymentView order={activeOrder} onTrackOrder={handleNavigateToTrack} />
            )}
            {activeTab === 'tracking' && (
              <OrderTrackingView initialOrderCode={activeOrderCode} onPayOrder={handlePayOrder} />
            )}
          </div>
        </section>

        <footer className="storefront-footer">
          © {new Date().getFullYear()} {currentTenant.name}. Made with care.
        </footer>
      </main>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CakeSlice,
  CalendarClock,
  CreditCard,
  Crown,
  ExternalLink,
  MapPin,
  QrCode,
  Search,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import OrderCatalogForm from './OrderCatalogForm';
import QrisPaymentView from './QrisPaymentView';
import OrderTrackingView from './OrderTrackingView';

const NAV_ITEMS = [
  { id: 'order', label: 'Pesan kue', shortLabel: 'Pesan kue', icon: CakeSlice },
  { id: 'payment', label: 'Pembayaran', shortLabel: 'Pembayaran', icon: CreditCard },
  { id: 'tracking', label: 'Lacak pesanan', shortLabel: 'Lacak', icon: Search },
];

export default function StorefrontPage({ onBackToAdmin }) {
  const { currentTenant } = useStore();
  const [activeTab, setActiveTab] = useState('order');
  const [tabDirection, setTabDirection] = useState('forward');
  const [gliderReady, setGliderReady] = useState(false);
  const [activeOrder, setActiveOrder] = useState(null);
  const [activeOrderCode, setActiveOrderCode] = useState('');

  const shellRef = useRef(null);
  const navRef = useRef(null);
  const tabBtnRefs = useRef({});
  const orderSectionRef = useRef(null);
  const parallaxCtrlRef = useRef(null);

  // Damped inertial rAF lerp parallax engine (scroll + pointer, auto-idle at rest, 0 React re-renders)
  useEffect(() => {
    const shellEl = shellRef.current;
    if (!shellEl || typeof window === 'undefined') return undefined;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReduced) {
      shellEl.style.setProperty('--p-scroll', '0');
      shellEl.style.setProperty('--p-x', '0');
      shellEl.style.setProperty('--p-y', '0');
      return undefined;
    }

    const target = { scroll: 0, x: 0, y: 0 };
    const current = { scroll: 0, x: 0, y: 0 };
    let rafId = 0;

    const writeVars = () => {
      shellEl.style.setProperty('--p-scroll', current.scroll.toFixed(4));
      shellEl.style.setProperty('--p-x', current.x.toFixed(4));
      shellEl.style.setProperty('--p-y', current.y.toFixed(4));
    };

    const tick = () => {
      current.scroll += (target.scroll - current.scroll) * 0.08;
      current.x += (target.x - current.x) * 0.075;
      current.y += (target.y - current.y) * 0.075;

      writeVars();

      const stillMoving =
        Math.abs(target.scroll - current.scroll) > 0.0006 ||
        Math.abs(target.x - current.x) > 0.0006 ||
        Math.abs(target.y - current.y) > 0.0006;

      if (stillMoving) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        current.scroll = target.scroll;
        current.x = target.x;
        current.y = target.y;
        writeVars();
        rafId = 0;
      }
    };

    const ensureLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const updateScrollTarget = () => {
      target.scroll = Math.min(Math.max((window.scrollY || 0) / 520, 0), 1.35);
      ensureLoop();
    };

    parallaxCtrlRef.current = {
      setPointer: (nx, ny) => {
        target.x = Math.max(-1, Math.min(1, nx));
        target.y = Math.max(-1, Math.min(1, ny));
        ensureLoop();
      },
      resetPointer: () => {
        target.x = 0;
        target.y = 0;
        ensureLoop();
      },
    };

    target.scroll = Math.min(Math.max((window.scrollY || 0) / 520, 0), 1.35);
    current.scroll = target.scroll;
    writeVars();

    window.addEventListener('scroll', updateScrollTarget, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScrollTarget);
      if (rafId) window.cancelAnimationFrame(rafId);
      parallaxCtrlRef.current = null;
    };
  }, []);

  const handleHeroPointerMove = (event) => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
    if (!window.matchMedia?.('(hover: hover)')?.matches) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    parallaxCtrlRef.current?.setPointer(nx, ny);
  };

  const handleHeroPointerLeave = () => {
    parallaxCtrlRef.current?.resetPointer();
  };

  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl || typeof window === 'undefined') return undefined;

    const updateGlider = () => {
      const btnEl = tabBtnRefs.current[activeTab];
      if (!btnEl || !navEl) return;
      navEl.style.setProperty('--glider-x', `${btnEl.offsetLeft}px`);
      navEl.style.setProperty('--glider-w', `${btnEl.offsetWidth}px`);
      setGliderReady(true);
    };

    updateGlider();

    let resizeObserver = null;
    if (typeof window.ResizeObserver === 'function') {
      resizeObserver = new window.ResizeObserver(() => {
        updateGlider();
      });
      resizeObserver.observe(navEl);
    }

    window.addEventListener('resize', updateGlider, { passive: true });
    return () => {
      window.removeEventListener('resize', updateGlider);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [activeTab]);

  const scrollToContent = () => {
    window.requestAnimationFrame(() => {
      orderSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const switchStorefrontTab = (nextTabId) => {
    setActiveTab((prevTabId) => {
      if (prevTabId === nextTabId) return prevTabId;
      const prevIdx = NAV_ITEMS.findIndex((item) => item.id === prevTabId);
      const nextIdx = NAV_ITEMS.findIndex((item) => item.id === nextTabId);
      if (prevIdx !== -1 && nextIdx !== -1) {
        setTabDirection(nextIdx >= prevIdx ? 'forward' : 'backward');
      } else {
        setTabDirection('forward');
      }
      return nextTabId;
    });
  };

  const handleSelectTab = (tabId) => {
    switchStorefrontTab(tabId);
  };

  const handleExploreCatalog = () => {
    switchStorefrontTab('order');
    scrollToContent();
  };

  const handleOrderCreated = (newOrder) => {
    setActiveOrder(newOrder);
    setActiveOrderCode(newOrder.orderCode);
    switchStorefrontTab('payment');
    scrollToContent();
  };

  const handleNavigateToTrack = (code) => {
    if (code) setActiveOrderCode(code);
    switchStorefrontTab('tracking');
    scrollToContent();
  };

  const handlePayOrder = (order) => {
    setActiveOrder(order);
    setActiveOrderCode(order.orderCode);
    switchStorefrontTab('payment');
    scrollToContent();
  };

  return (
    <div ref={shellRef} className="storefront-shell storefront-shell-stage">
      <header className="storefront-header">
        <a
          className="storefront-brand"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            switchStorefrontTab('order');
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
          <ArrowLeft size={15} />
          <span className="admin-link-full">Kembali ke admin</span>
          <span className="admin-link-short">Admin</span>
        </button>
      </header>

      <main id="top" className="storefront-main" aria-label="Portal pelanggan">
        <section
          className="storefront-hero storefront-hero-premium"
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
        >
          <div
            className="storefront-hero-glow parallax-layer"
            style={{ '--depth-x': '12px', '--depth-y': '10px', '--depth-scroll': '-18px' }}
            aria-hidden="true"
          />

          <div
            className="storefront-hero-copy parallax-layer"
            style={{ '--depth-x': '-5px', '--depth-y': '-4px', '--depth-scroll': '-10px' }}
          >
            <span className="storefront-eyebrow hero-stagger-1"><span className="storefront-eyebrow-line" /> THE ART OF CELEBRATION</span>
            <h1 className="hero-stagger-2">Made to make<br /><em>moments sweeter.</em></h1>
            <p className="hero-stagger-3">Setiap perayaan punya ceritanya sendiri. Kami hadirkan kue custom yang dibuat dengan detail, rasa, dan sentuhan personal.</p>
            <button className="storefront-hero-cta hero-stagger-4" type="button" onClick={handleExploreCatalog}>
              <Sparkles size={15} className="cta-icon-sparkle" aria-hidden="true" />
              Temukan kue istimewa
              <span className="cta-icon-arrow" aria-hidden="true">→</span>
            </button>

            <div className="storefront-hero-highlights hero-stagger-5">
              <div
                className="hero-highlight-pill parallax-layer"
                style={{ '--depth-x': '-4px', '--depth-y': '-4px', '--depth-scroll': '-6px' }}
              >
                <span className="hero-pill-icon" aria-hidden="true"><Sparkles size={14} /></span>
                <span>100% Homemade</span>
              </div>
              <div
                className="hero-highlight-pill parallax-layer"
                style={{ '--depth-x': '4px', '--depth-y': '-6px', '--depth-scroll': '-11px' }}
              >
                <span className="hero-pill-icon" aria-hidden="true"><CalendarClock size={14} /></span>
                <span>Slot Harian Terjaga</span>
              </div>
              <div
                className="hero-highlight-pill parallax-layer"
                style={{ '--depth-x': '8px', '--depth-y': '-4px', '--depth-scroll': '-16px' }}
              >
                <span className="hero-pill-icon" aria-hidden="true"><QrCode size={14} /></span>
                <span>QRIS Nominal Pas</span>
              </div>
              <button
                type="button"
                className="hero-highlight-pill hero-location-pill parallax-layer"
                style={{ '--depth-x': '10px', '--depth-y': '-5px', '--depth-scroll': '-20px' }}
                onClick={handleExploreCatalog}
              >
                <span className="hero-pill-icon" aria-hidden="true"><MapPin size={14} /></span>
                <span>{currentTenant.city || 'Banyumanik, Semarang'}</span>
              </button>
            </div>
          </div>

          <div className="storefront-hero-visual hero-stagger-visual">
            <div
              className="storefront-hero-mat parallax-layer"
              style={{ '--depth-x': '6px', '--depth-y': '6px', '--depth-scroll': '12px' }}
            >
              <div className="storefront-hero-img-frame">
                <img
                  src="/images/catalog/IMG_9867.jpg"
                  alt="Koleksi custom cake Cakevelys"
                  decoding="async"
                  fetchPriority="high"
                />
              </div>
            </div>

            <div
              className="hero-float-badge badge-tl parallax-layer"
              style={{ '--depth-x': '-16px', '--depth-y': '-12px', '--depth-scroll': '-24px' }}
            >
              <span className="hero-float-icon icon-gold" aria-hidden="true"><Crown size={16} /></span>
              <div>
                <strong>Custom Design</strong>
                <small>Sesuai request</small>
              </div>
            </div>

            <div
              className="hero-float-orb orb-tr parallax-layer"
              style={{ '--depth-x': '18px', '--depth-y': '-16px', '--depth-scroll': '-32px' }}
              aria-hidden="true"
            >
              <Sparkles size={17} />
            </div>

            <div
              className="hero-float-orb orb-bl parallax-layer"
              style={{ '--depth-x': '-14px', '--depth-y': '15px', '--depth-scroll': '-16px' }}
              aria-hidden="true"
            >
              <Award size={17} />
            </div>

            <div
              className="hero-float-badge badge-br parallax-layer"
              style={{ '--depth-x': '14px', '--depth-y': '12px', '--depth-scroll': '-20px' }}
            >
              <span className="hero-float-icon icon-espresso" aria-hidden="true"><CakeSlice size={16} /></span>
              <div>
                <strong>CAKEVELYS</strong>
                <small>Custom cake studio</small>
              </div>
            </div>
          </div>
        </section>

        <nav ref={navRef} className={`storefront-nav ${gliderReady ? 'has-glider' : ''}`.trim()} aria-label="Menu pelanggan">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabBtnRefs.current[item.id] = el;
                }}
                type="button"
                className={`storefront-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="storefront-nav-icon" aria-hidden="true"><Icon size={15} /></span>
                <span className="nav-label-full">{item.label}</span>
                <span className="nav-label-short">{item.shortLabel}</span>
              </button>
            );
          })}
          <span className="storefront-nav-glider" aria-hidden="true" />
        </nav>

        <section ref={orderSectionRef} className="storefront-content" id="katalog-kue">
          <div key={activeTab} className="storefront-tab-stage" data-motion-dir={tabDirection}>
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
          <span>© {new Date().getFullYear()} {currentTenant.name}</span>
          <span>·</span>
          <span>Lokasi: {currentTenant.city || 'Banyumanik, Semarang'}</span>
          <span>·</span>
          <span>Instagram: @{currentTenant.instagram || 'cakevelys'}</span>
          {currentTenant.mapsUrl && (
            <>
              <span>·</span>
              <a
                href={currentTenant.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="storefront-footer-link"
              >
                Buka Google Maps <ExternalLink size={11} />
              </a>
            </>
          )}
        </footer>
      </main>
    </div>
  );
}

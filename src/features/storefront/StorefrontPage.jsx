import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  CakeSlice,
  ChevronDown,
  ChevronRight,
  Clock3,
  ExternalLink,
  Home,
  Info,
  Instagram,
  MapPin,
  Menu,
  MessageCircle,
  MessageSquareWarning,
  Phone,
  Search,
  ShieldCheck,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatRupiah } from '../../components/ui';
import {
  CAKEVELYS_LIVE_INFO,
  FAQ_ITEMS,
  ORDER_STEPS,
  TERMS_RULES,
} from '../../data/cakevelysContent';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { isBentoVariant } from '../../utils/uiVariant';
import {
  smoothScrollToTop,
  usePageScrollProgress,
  useScrollReveal,
  useSmoothScroll,
  useSpotlightDelegation,
} from '../../hooks/useScrollMotion';
import HomePage from './HomePage';
import BentoHomePage from './BentoHomePage';
import OrderCatalogForm from './OrderCatalogForm';
import CartCheckoutPage from './CartCheckoutPage';
import QrisPaymentView from './QrisPaymentView';
import OrderTrackingView from './OrderTrackingView';
import CustomerComplaintPage from './CustomerComplaintPage';
import CustomerAccountPage from './CustomerAccountPage';

const CART_STORAGE_KEY = 'cakevelys_cart_v1';
const ACCOUNT_STORAGE_KEY = 'cakevelys_customer_account_v1';

const HASH_TO_VIEW = {
  '': 'home',
  '#home': 'home',
  '#katalog': 'catalog',
  '#keranjang': 'cart',
  '#lacak': 'track',
  '#komplain': 'complaint',
  '#tentang': 'about',
  '#hubungi': 'contact',
  '#akun': 'account',
};

const VIEW_TO_HASH = {
  home: '#home',
  catalog: '#katalog',
  cart: '#keranjang',
  track: '#lacak',
  complaint: '#komplain',
  about: '#tentang',
  contact: '#hubungi',
  account: '#akun',
};

const VIEW_ORDER = ['home', 'catalog', 'track', 'complaint', 'about', 'contact', 'account', 'cart'];

function resolveViewFromHash() {
  if (typeof window === 'undefined') return 'home';
  const h = window.location.hash.toLowerCase();
  return HASH_TO_VIEW[h] || 'home';
}

function loadStoredCart() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredAccount() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ACCOUNT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.name === 'string' && parsed.name.trim() && typeof parsed.phone === 'string' && parsed.phone.trim()) {
      return { name: parsed.name.trim(), phone: parsed.phone.replace(/\D/g, '') };
    }
    return null;
  } catch {
    return null;
  }
}

export default function StorefrontPage({ onOpenVendorPortal }) {
  const { currentTenant } = useStore();
  const isBentoEdition = isBentoVariant();
  const [activeView, setActiveView] = useState(resolveViewFromHash);
  const [viewDirection, setViewDirection] = useState('forward');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [cartItems, setCartItems] = useState(loadStoredCart);
  const [customerAccount, setCustomerAccount] = useState(loadStoredAccount);
  const [cartPopKey, setCartPopKey] = useState(0);
  const [activeOrder, setActiveOrder] = useState(null);
  const [activeOrderCode, setActiveOrderCode] = useState('');
  const [activePhoneLast4, setActivePhoneLast4] = useState('');

  const [catalogIntent, setCatalogIntent] = useState({
    category: 'all',
    productId: '',
    referenceImage: '',
  });
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const checkoutPanelRef = useRef(null);
  const scrollProgressRef = useRef(null);
  const scrollRingRef = useRef(null);
  const mainRef = useRef(null);
  const navTabRefs = useRef({});
  const [gliderStyle, setGliderStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const prevCartQtyRef = useRef(0);

  useSmoothScroll({ disabled: mobileMenuOpen });
  usePageScrollProgress(scrollProgressRef, scrollRingRef);
  useSpotlightDelegation(mainRef);
  useScrollReveal(mainRef, activeView);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      if (customerAccount) {
        window.localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(customerAccount));
      } else {
        window.localStorage.removeItem(ACCOUNT_STORAGE_KEY);
      }
    } catch {
      // ignore storage quota errors
    }
  }, [customerAccount]);

  const accountFirstName = useMemo(() => {
    if (!customerAccount?.name) return '';
    return customerAccount.name.trim().split(/\s+/)[0] || '';
  }, [customerAccount]);

  const accountLast4 = useMemo(() => {
    const digits = String(customerAccount?.phone || '').replace(/\D/g, '');
    return digits.length >= 4 ? digits.slice(-4) : '';
  }, [customerAccount]);

  const handleSaveAccount = useCallback(({ name, phone }) => {
    const cleanedPhone = String(phone || '').replace(/\D/g, '');
    setCustomerAccount({ name: String(name || '').trim(), phone: cleanedPhone });
    if (cleanedPhone.length >= 4) {
      setActivePhoneLast4(cleanedPhone.slice(-4));
    }
  }, []);

  const handleLogoutAccount = useCallback(() => {
    setCustomerAccount(null);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const h = window.location.hash.toLowerCase();
      if (h === '#admin') return;
      setActiveView(HASH_TO_VIEW[h] || 'home');
      setMobileMenuOpen(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const switchView = useCallback((nextView, { scrollTop = true } = {}) => {
    setActiveView((prevView) => {
      if (prevView !== nextView) {
        const prevIdx = VIEW_ORDER.indexOf(prevView);
        const nextIdx = VIEW_ORDER.indexOf(nextView);
        setViewDirection(nextIdx >= prevIdx ? 'forward' : 'backward');
      }
      return nextView;
    });
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      const targetHash = VIEW_TO_HASH[nextView] || '#home';
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
      if (scrollTop) {
        smoothScrollToTop({ immediate: true });
      }
    }
  }, []);

  const cartSummary = useMemo(() => {
    let totalQty = 0;
    let totalAmount = 0;
    cartItems.forEach((item) => {
      const q = Math.max(1, Number(item.qty) || 1);
      totalQty += q;
      totalAmount +=
        ((Number(item.unitBasePrice) || 0) +
          (Number(item.unitDesignFee) || 0) +
          (Number(item.unitAddonsFee) || 0)) *
        q;
    });
    return { totalQty, totalAmount };
  }, [cartItems]);

  useEffect(() => {
    if (cartSummary.totalQty > prevCartQtyRef.current) {
      setCartPopKey((k) => k + 1);
    }
    prevCartQtyRef.current = cartSummary.totalQty;
  }, [cartSummary.totalQty]);

  useEffect(() => {
    const syncGlider = () => {
      const tabEl = navTabRefs.current[activeView];
      if (!tabEl) {
        setGliderStyle((prev) => ({ ...prev, opacity: 0 }));
        return;
      }
      setGliderStyle({
        left: tabEl.offsetLeft,
        width: tabEl.offsetWidth,
        opacity: 1,
      });
    };
    syncGlider();
    window.addEventListener('resize', syncGlider, { passive: true });
    return () => window.removeEventListener('resize', syncGlider);
  }, [activeView]);

  const igHandle = (currentTenant.instagram || CAKEVELYS_LIVE_INFO.instagram).replace(/^@/, '');
  const tenantWa = currentTenant.whatsappNumber || CAKEVELYS_LIVE_INFO.whatsappNumber;
  const mapsUrl = currentTenant.mapsUrl || CAKEVELYS_LIVE_INFO.mapsUrl;
  const pickupAddress = currentTenant.pickupAddress || CAKEVELYS_LIVE_INFO.pickupAddress;
  const hours = currentTenant.hours || CAKEVELYS_LIVE_INFO.hours;

  const waConsultHref = buildWhatsAppUrl(
    tenantWa,
    `Halo Admin ${currentTenant.name}, saya ingin konsultasi desain dan ketersediaan slot pesanan kue custom.`
  );
  const waRescheduleHref = buildWhatsAppUrl(
    tenantWa,
    `Halo Admin ${currentTenant.name}, saya ingin mengajukan ubah jadwal (maksimal H-1) untuk pesanan saya.`
  );
  const waSameDayHref = buildWhatsAppUrl(
    tenantWa,
    `Halo Admin ${currentTenant.name}, apakah masih tersedia slot produksi Same-Day hari ini?`
  );

  const handleOpenCatalog = (category = 'all', productId = '', referenceImage = '') => {
    setCatalogIntent({ category: category || 'all', productId: productId || '', referenceImage: referenceImage || '' });
    setActiveOrder(null);
    switchView('catalog');
  };

  const handleSelectGalleryStyle = (work) => {
    handleOpenCatalog(work.category, work.productId, work.imageUrl);
  };

  const handleAddToCart = (newItem) => {
    setActiveOrder(null);
    setCartItems((prev) => [...prev, newItem]);
  };

  const handleQuickCheckout = (newItem) => {
    setActiveOrder(null);
    setCartItems((prev) => [...prev, newItem]);
    switchView('cart');
  };

  const handleUpdateCartQty = (cartId, nextQty) => {
    setCartItems((prev) =>
      prev.map((item) => (item.cartId === cartId ? { ...item, qty: Math.max(1, nextQty) } : item))
    );
  };

  const handleRemoveCartItem = (cartId) => {
    setCartItems((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const handleOrderCreated = (newOrder) => {
    setActiveOrder(newOrder);
    setActiveOrderCode(newOrder.orderCode);
    const digits = String(newOrder.customerPhone || '').replace(/\D/g, '');
    if (digits.length >= 4) {
      setActivePhoneLast4(digits.slice(-4));
    }
    if (!customerAccount && newOrder?.customerName && digits.length >= 9) {
      setCustomerAccount({
        name: String(newOrder.customerName).trim(),
        phone: digits,
      });
    }
    setCartItems([]);
    switchView('cart');
  };

  const handleTrackOrder = (code = '', last4 = '') => {
    if (code) setActiveOrderCode(code);
    if (last4) setActivePhoneLast4(last4);
    switchView('track');
  };

  const handleOpenComplaint = (code = '', last4 = '') => {
    if (code) setActiveOrderCode(code);
    if (last4) setActivePhoneLast4(last4);
    switchView('complaint');
  };

  const handlePayFromSubpage = (order) => {
    setActiveOrder(order);
    setActiveOrderCode(order.orderCode);
    switchView('cart');
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'catalog', label: 'Katalog & Pesan', icon: CakeSlice },
    { id: 'track', label: 'Lacak Pesanan', icon: Search },
    { id: 'complaint', label: 'Komplain', icon: MessageSquareWarning },
    { id: 'about', label: 'Tentang Kami', icon: Info },
    { id: 'contact', label: 'Hubungi Kami', icon: Phone },
  ];

  const pageTransitionMode =
    activeView === 'cart'
      ? 'cart'
      : activeView === 'about' || activeView === 'contact' || activeView === 'account'
        ? 'studio'
        : viewDirection;

  useEffect(() => {
    if (isBentoEdition && typeof document !== 'undefined') {
      document.title = 'Cakevelys · Bento Grid Edition · Custom Cake Studio Banyumanik, Semarang';
    }
  }, [isBentoEdition]);

  return (
    <div className={`cv-storefront ${isBentoEdition ? 'cb-bento-mode' : ''}`.trim()}>
      {/* Sticky Navbar with Real Logo, Inline Tabs, & Shopping Cart Icon Checkout */}
      <header className="cv-navbar">
        <div className="cv-container cv-navbar-inner">
          <button
            type="button"
            className="cv-brand"
            style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', textAlign: 'left' }}
            onClick={() => switchView('home')}
          >
            <span className="cv-logo-frame">
              <img
                src={CAKEVELYS_LIVE_INFO.logoUrl}
                alt={`Logo ${currentTenant.name}`}
                className="cv-logo-img"
                width="42"
                height="42"
              />
            </span>
            <span>
              <span className="cv-brand-title">{currentTenant.name}</span>
              <span className="cv-brand-sub">{CAKEVELYS_LIVE_INFO.tagline}</span>
            </span>
          </button>

          <nav className="cv-nav-links" aria-label="Navigasi pelanggan">
            <span
              className="cv-nav-glider"
              aria-hidden="true"
              style={{
                width: gliderStyle.width,
                transform: `translate3d(${gliderStyle.left}px, 0, 0)`,
                opacity: gliderStyle.opacity,
              }}
            />
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    navTabRefs.current[item.id] = el;
                  }}
                  type="button"
                  className={`cv-nav-tab ${isActive ? 'is-active' : ''}`.trim()}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => switchView(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="cv-header-right">
            {/* Compact Customer Account Button (Nama & Nomor WA) */}
            <button
              type="button"
              className={`cv-account-btn ${activeView === 'account' ? 'is-active' : ''} ${customerAccount ? 'is-signed-in' : ''}`.trim()}
              aria-label={customerAccount ? `Akun ${customerAccount.name}` : 'Masuk Akun Pelanggan'}
              onClick={() => switchView('account')}
            >
              <span className="cv-account-icon-wrap">
                <User size={16} aria-hidden="true" />
                {customerAccount && <span className="cv-account-online-dot" aria-hidden="true" />}
              </span>
              <span className="cv-account-btn-label">
                {customerAccount ? accountFirstName : 'Akun'}
              </span>
            </button>

            {/* Shopping Cart Icon Checkout Button (Always visible on Desktop, Tablet, & Mobile) */}
            <button
              key={`cart-btn-${cartPopKey}`}
              type="button"
              className={`cv-cart-btn ${activeView === 'cart' ? 'is-active' : ''} ${cartPopKey > 0 ? 'is-pop' : ''}`.trim()}
              aria-label={`Buka keranjang belanja (${cartSummary.totalQty} item)`}
              onClick={() => switchView('cart')}
            >
              <span className="cv-cart-icon-wrap">
                <ShoppingCart size={18} aria-hidden="true" />
                {cartSummary.totalQty > 0 && (
                  <span className="cv-cart-badge">{cartSummary.totalQty}</span>
                )}
              </span>
              <span className="cv-cart-btn-label">
                {activeOrder
                  ? `QRIS ${activeOrder.orderCode}`
                  : cartSummary.totalQty > 0
                    ? `Checkout · ${formatRupiah(cartSummary.totalAmount)}`
                    : 'Keranjang'}
              </span>
            </button>

            {/* Tablet & Mobile Menu Toggle */}
            <button
              type="button"
              className="btn btn-secondary cv-menu-toggle-btn"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
              <span>Menu</span>
            </button>
          </div>
        </div>

        <div className="cv-scroll-progress-track" aria-hidden="true">
          <div ref={scrollProgressRef} className="cv-scroll-progress-bar" />
        </div>
      </header>

      {/* Glassy Right Slide-Over Side Drawer (Tablet & Mobile <= 1080px, outside navbar to avoid backdrop-filter trap) */}
      <div
        className={`cv-side-drawer-backdrop ${mobileMenuOpen ? 'open' : ''}`.trim()}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={`cv-side-drawer ${mobileMenuOpen ? 'open' : ''}`.trim()}
        aria-label="Navigasi samping pelanggan"
        aria-hidden={!mobileMenuOpen}
      >
        <div className="cv-drawer-head">
          <div className="cv-brand">
            <span className="cv-logo-frame">
              <img
                src={CAKEVELYS_LIVE_INFO.logoUrl}
                alt={`Logo ${currentTenant.name}`}
                className="cv-logo-img"
                width="38"
                height="38"
              />
            </span>
            <span>
              <span className="cv-brand-title">{currentTenant.name}</span>
              <span className="cv-brand-sub">{CAKEVELYS_LIVE_INFO.tagline}</span>
            </span>
          </div>
          <button
            type="button"
            className="cv-drawer-close-btn"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Tutup navigasi samping"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>

        <nav className="cv-drawer-nav" aria-label="Menu navigasi samping">
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`cv-drawer-item ${isActive ? 'is-active' : ''}`.trim()}
                style={{ '--stagger': `${idx * 38}ms` }}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => switchView(item.id)}
              >
                <span className="cv-drawer-item-left">
                  <span className="cv-drawer-icon" aria-hidden="true">
                    <Icon size={16} />
                  </span>
                  <span>{item.label}</span>
                </span>
                <ChevronRight size={15} className="cv-drawer-chevron" aria-hidden="true" />
              </button>
            );
          })}

          <button
            type="button"
            className={`cv-drawer-item ${activeView === 'account' ? 'is-active' : ''}`.trim()}
            style={{ '--stagger': `${navItems.length * 38}ms` }}
            aria-current={activeView === 'account' ? 'page' : undefined}
            onClick={() => switchView('account')}
          >
            <span className="cv-drawer-item-left">
              <span className="cv-drawer-icon" aria-hidden="true">
                <User size={16} />
              </span>
              <span>{customerAccount ? `Akun · ${accountFirstName}` : 'Akun (Nama & No. WA)'}</span>
            </span>
            <ChevronRight size={15} className="cv-drawer-chevron" aria-hidden="true" />
          </button>

          <button
            type="button"
            className={`cv-drawer-item ${activeView === 'cart' ? 'is-active' : ''}`.trim()}
            style={{ '--stagger': `${(navItems.length + 1) * 38}ms` }}
            aria-current={activeView === 'cart' ? 'page' : undefined}
            onClick={() => switchView('cart')}
          >
            <span className="cv-drawer-item-left">
              <span className="cv-drawer-icon" aria-hidden="true">
                <ShoppingCart size={16} />
              </span>
              <span>Keranjang &amp; Checkout</span>
            </span>
            <span className="cv-drawer-item-right">
              {cartSummary.totalQty > 0 && (
                <span className="cv-drawer-count">{cartSummary.totalQty}</span>
              )}
              <ChevronRight size={15} className="cv-drawer-chevron" aria-hidden="true" />
            </span>
          </button>
        </nav>

        <div className="cv-drawer-footer">
          <div className="cv-drawer-hours">
            <Clock3 size={14} aria-hidden="true" />
            <span>{hours}</span>
          </div>
          <a
            href={waConsultHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            <MessageCircle size={15} aria-hidden="true" />
            <span>Konsultasi via WhatsApp</span>
          </a>
          {onOpenVendorPortal && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenVendorPortal();
              }}
            >
              <ShieldCheck size={15} aria-hidden="true" />
              <span>Portal Vendor</span>
            </button>
          )}
        </div>
      </aside>

      {/* Desktop Floating Glass Side Navigation Rail (>= 1300px, zero overlap with 1180px container) */}
      <aside className="cv-floating-side-nav" aria-label="Navigasi cepat sisi kanan">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`cv-rail-btn ${isActive ? 'is-active' : ''}`.trim()}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => switchView(item.id)}
            >
              <Icon size={16} aria-hidden="true" />
              <span className="cv-rail-tooltip" aria-hidden="true">{item.label}</span>
            </button>
          );
        })}

        <span className="cv-rail-divider" aria-hidden="true" />

        <button
          type="button"
          className={`cv-rail-btn ${activeView === 'account' ? 'is-active' : ''}`.trim()}
          aria-label={customerAccount ? `Akun ${customerAccount.name}` : 'Akun Pelanggan'}
          onClick={() => switchView('account')}
        >
          <User size={16} aria-hidden="true" />
          {customerAccount && <span className="cv-rail-dot" aria-hidden="true" />}
          <span className="cv-rail-tooltip" aria-hidden="true">
            {customerAccount ? `Akun (${accountFirstName})` : 'Akun'}
          </span>
        </button>

        <button
          type="button"
          className={`cv-rail-btn ${activeView === 'cart' ? 'is-active' : ''}`.trim()}
          aria-label={`Keranjang (${cartSummary.totalQty} item)`}
          onClick={() => switchView('cart')}
        >
          <ShoppingCart size={16} aria-hidden="true" />
          {cartSummary.totalQty > 0 && (
            <span className="cv-rail-badge">{cartSummary.totalQty}</span>
          )}
          <span className="cv-rail-tooltip" aria-hidden="true">Keranjang</span>
        </button>

        <a
          href={waConsultHref}
          target="_blank"
          rel="noopener noreferrer"
          className="cv-rail-btn cv-rail-wa"
          aria-label="Chat WhatsApp Cakevelys"
        >
          <MessageCircle size={16} aria-hidden="true" />
          <span className="cv-rail-tooltip" aria-hidden="true">WhatsApp Dapur</span>
        </a>

        <button
          type="button"
          className="cv-rail-btn cv-rail-top-btn"
          aria-label="Kembali ke atas"
          onClick={() => smoothScrollToTop({ immediate: false })}
        >
          <svg className="cv-scroll-ring" viewBox="0 0 38 38" aria-hidden="true">
            <circle className="cv-ring-track" cx="19" cy="19" r="16" />
            <circle ref={scrollRingRef} className="cv-ring-fill" cx="19" cy="19" r="16" />
          </svg>
          <ArrowUp size={15} aria-hidden="true" />
          <span className="cv-rail-tooltip" aria-hidden="true">Ke Atas</span>
        </button>
      </aside>

      <main ref={mainRef} id="beranda">
        <div key={activeView} className="cv-page-transition" data-dir={pageTransitionMode}>
          {activeView === 'home' && (
          isBentoEdition ? (
            <BentoHomePage
              onOpenCatalog={(cat, prodId) => handleOpenCatalog(cat, prodId, '')}
              onSelectGalleryStyle={handleSelectGalleryStyle}
              onOpenAbout={() => switchView('about')}
              onOpenContact={() => switchView('contact')}
            />
          ) : (
            <HomePage
              onOpenCatalog={(cat, prodId) => handleOpenCatalog(cat, prodId, '')}
              onSelectGalleryStyle={handleSelectGalleryStyle}
              onOpenAbout={() => switchView('about')}
              onOpenContact={() => switchView('contact')}
            />
          )
        )}

        {activeView === 'catalog' && (
          <section id="katalog-checkout" className="cv-container cv-subpage">
            <OrderCatalogForm
              initialCategory={catalogIntent.category}
              initialProductId={catalogIntent.productId}
              initialReferenceImage={catalogIntent.referenceImage}
              onAddToCart={handleAddToCart}
              onQuickCheckout={handleQuickCheckout}
              cartCount={cartSummary.totalQty}
              onOpenCart={() => switchView('cart')}
              checkoutPanelRef={checkoutPanelRef}
            />
          </section>
        )}

        {activeView === 'cart' && (
          activeOrder ? (
            <section className="cv-container cv-subpage">
              <QrisPaymentView
                order={activeOrder}
                onTrackOrder={(code) => handleTrackOrder(code, activePhoneLast4)}
                onOrderAnother={() => {
                  setActiveOrder(null);
                  switchView('catalog');
                }}
              />
            </section>
          ) : (
            <CartCheckoutPage
              cartItems={cartItems}
              customerAccount={customerAccount}
              onOpenAccount={() => switchView('account')}
              onUpdateQty={handleUpdateCartQty}
              onRemoveItem={handleRemoveCartItem}
              onBrowseCatalog={() => switchView('catalog')}
              onOrderCreated={handleOrderCreated}
            />
          )
        )}

        {activeView === 'track' && (
          <section className="cv-container cv-subpage">
            <div className="cv-subpage-header">
              <span className="cv-section-kicker">LACAK PESANAN</span>
              <h1 className="cv-section-h2" style={{ marginTop: 6 }}>
                Cek status pembayaran dan progres dekorasi kuemu
              </h1>
              <p className="cv-section-sub" style={{ maxWidth: 660 }}>
                Masukkan kode pesanan dan 4 digit terakhir nomor WhatsApp untuk melihat status dapur secara privat.
              </p>
            </div>

            <div className="cv-utility-grid" style={{ alignItems: 'start' }}>
              <OrderTrackingView
                initialOrderCode={activeOrderCode}
                initialPhoneLast4={activePhoneLast4 || accountLast4}
                onPayOrder={handlePayFromSubpage}
                onOpenComplaint={handleOpenComplaint}
              />

              <div className="cv-utility-card">
                <span className="cv-section-kicker">BANTUAN PESANAN</span>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600 }}>
                  Butuh ubah jadwal atau laporkan kendala?
                </h2>
                <p style={{ fontSize: 14, color: 'var(--cocoa-soft)', lineHeight: 1.6 }}>
                  Perubahan jadwal pengambilan atau kirim dapat diajukan paling lambat H-1 melalui WhatsApp admin ({CAKEVELYS_LIVE_INFO.whatsappDisplay}). Jika ada kendala pada kue yang sudah diterima, gunakan halaman Komplain agar langsung tercatat di sistem admin.
                </p>

                <div className="stack-sm">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ width: '100%', justifyContent: 'space-between' }}
                    onClick={() => handleOpenComplaint(activeOrderCode, activePhoneLast4)}
                  >
                    <span className="row-gap">
                      <MessageSquareWarning size={15} aria-hidden="true" />
                      <span>Buka Halaman Komplain Produksi</span>
                    </span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ width: '100%', justifyContent: 'space-between' }}
                    onClick={() => switchView('contact')}
                  >
                    <span className="row-gap">
                      <MessageCircle size={15} aria-hidden="true" />
                      <span>Hubungi Admin Dapur</span>
                    </span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeView === 'complaint' && (
          <section className="cv-container cv-subpage">
            <CustomerComplaintPage
              initialOrderCode={activeOrderCode}
              initialPhoneLast4={activePhoneLast4 || accountLast4}
              onPayOrder={handlePayFromSubpage}
              onBackToTrack={(code, last4) => handleTrackOrder(code, last4)}
            />
          </section>
        )}

        {activeView === 'account' && (
          <section className="cv-container cv-subpage">
            <CustomerAccountPage
              account={customerAccount}
              onSaveAccount={handleSaveAccount}
              onLogout={handleLogoutAccount}
              onBrowseCatalog={() => switchView('catalog')}
              onTrackOrder={(code, last4) => handleTrackOrder(code, last4)}
              onPayOrder={handlePayFromSubpage}
              onOpenComplaint={(code, last4) => handleOpenComplaint(code, last4)}
            />
          </section>
        )}

        {activeView === 'about' && (
          <section id="tentang-kami" className="cv-about-band cv-subpage">
            <div className="cv-container stack-lg">
              <div className="cv-about-grid">
                <div className="cv-about-photo-card">
                  <img
                    src={CAKEVELYS_LIVE_INFO.aboutImageUrl}
                    alt="Kue custom karakter handmade produksi dapur Cakevelys"
                    width="456"
                    height="300"
                  />
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--cocoa-soft)', paddingTop: 10 }}>
                    Dapur {currentTenant.name} · {pickupAddress}
                  </div>
                </div>

                <div>
                  <span className="cv-section-kicker">KENALAN DENGAN CAKEVELYS</span>
                  <h1 className="cv-section-h2" style={{ marginTop: 8 }}>
                    Kue yang menyimpan ceritamu, dibuat hangat dari dapur kami.
                  </h1>
                  <p style={{ marginTop: 12, fontSize: 15, color: 'var(--cocoa-soft)', lineHeight: 1.65 }}>
                    {currentTenant.name} ({CAKEVELYS_LIVE_INFO.tagline}) adalah dapur kue custom rumahan di Banyumanik, Semarang. Kami membatasi kuota produksi maksimal {currentTenant.maxOrdersPerDay || 5} pesanan per hari agar setiap sponge cake, giant soft cookie, dan mentai cake dipanggang segar dan didekorasi dengan detail terbaik.
                  </p>

                  <div className="cv-about-facts">
                    <div className="cv-about-fact-card">
                      <strong style={{ display: 'block', fontSize: 13.5, color: 'var(--text-main)' }}>
                        Jam Operasional Dapur
                      </strong>
                      <p style={{ marginTop: 4, fontSize: 12.5, color: 'var(--cocoa-soft)' }}>
                        {hours}. Pemesanan maksimal H-1 untuk menjamin ketersediaan bahan segar dan slot dekorasi.
                      </p>
                    </div>
                    <div className="cv-about-fact-card">
                      <strong style={{ display: 'block', fontSize: 13.5, color: 'var(--text-main)' }}>
                        Gratis Pisau &amp; Kartu Ucapan
                      </strong>
                      <p style={{ marginTop: 4, fontSize: 12.5, color: 'var(--cocoa-soft)' }}>
                        Setiap pesanan sudah termasuk pisau kue dan kartu ucapan. Ukuran 16 cm ke atas &amp; Mentai 14 cm disarankan mobil / self pick-up.
                      </p>
                    </div>
                  </div>

                  <div className="row-gap" style={{ marginTop: 22, flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-primary" onClick={() => handleOpenCatalog('all')}>
                      Lihat Katalog &amp; Pesan Sekarang
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => switchView('contact')}>
                      Hubungi Dapur Cakevelys
                    </button>
                  </div>
                </div>
              </div>

              {/* Tata Cara Pemesanan */}
              <div>
                <span className="cv-section-kicker">TATA CARA PEMESANAN</span>
                <h2 className="cv-section-h2" style={{ marginTop: 4, marginBottom: 16 }}>
                  Alur pemesanan resmi Cakevelys
                </h2>
                <div className="cv-home-steps">
                  {ORDER_STEPS.map((step) => (
                    <div key={step.num} className="cv-step-card">
                      <span className="cv-step-num">{step.num}</span>
                      <h3>{step.title}</h3>
                      <p>{step.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Terms & Conditions + FAQ */}
              <div className="cv-utility-grid" style={{ alignItems: 'start' }}>
                <div className="cv-utility-card">
                  <span className="cv-section-kicker">TERMS &amp; CONDITION</span>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600 }}>
                    8 Ketentuan Pemesanan Cakevelys
                  </h2>
                  <ol className="cv-terms-list">
                    {TERMS_RULES.map((rule, idx) => (
                      <li key={idx}>{rule}</li>
                    ))}
                  </ol>
                </div>

                <div className="cv-utility-card">
                  <span className="cv-section-kicker">FAQ</span>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600 }}>
                    Pertanyaan yang sering ditanyakan
                  </h2>
                  <div className="stack-sm">
                    {FAQ_ITEMS.map((item, idx) => {
                      const open = openFaqIndex === idx;
                      return (
                        <div key={idx} className="cv-faq-item">
                          <button
                            type="button"
                            className="cv-faq-trigger"
                            aria-expanded={open}
                            onClick={() => setOpenFaqIndex(open ? -1 : idx)}
                          >
                            <span>{item.q}</span>
                            <ChevronDown
                              size={16}
                              className={`cv-faq-chevron ${open ? 'is-open' : ''}`.trim()}
                              aria-hidden="true"
                            />
                          </button>
                          {open && <p className="cv-faq-answer">{item.a}</p>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeView === 'contact' && (
          <section id="hubungi-kami" className="cv-container cv-subpage">
            <div className="cv-subpage-header">
              <span className="cv-section-kicker">HUBUNGI DAPUR CAKEVELYS</span>
              <h1 className="cv-section-h2" style={{ marginTop: 6 }}>
                Konsultasi desain, cek slot, atau ubah jadwal lewat WhatsApp &amp; Instagram
              </h1>
              <p className="cv-section-sub" style={{ maxWidth: 660 }}>
                Pilih topik pesan di bawah agar teks WhatsApp langsung terisi otomatis menuju {CAKEVELYS_LIVE_INFO.whatsappDisplay}, atau kunjungi titik pengambilan kami di Gedawang, Banyumanik.
              </p>
            </div>

            <div className="cv-utility-grid" style={{ alignItems: 'start' }}>
              <div className="cv-utility-card">
                <div className="cv-contact-row is-wa">
                  <div>
                    <strong style={{ display: 'block', fontSize: 14, color: 'var(--success-text)' }}>
                      WhatsApp Resmi · {CAKEVELYS_LIVE_INFO.whatsappDisplay}
                    </strong>
                    <span style={{ fontSize: 12.5, color: 'var(--cocoa-soft)' }}>
                      Konsultasi kue bertingkat (20 cm+), referensi desain, dan cek slot mendadak
                    </span>
                  </div>
                  <a
                    href={waConsultHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn"
                    style={{ background: 'var(--success-text)', color: '#fff' }}
                  >
                    <MessageCircle size={15} aria-hidden="true" />
                    <span>Chat WhatsApp</span>
                  </a>
                </div>

                <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                  <a
                    href={waRescheduleHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    Ubah Jadwal (Maks. H-1)
                  </a>
                  <a
                    href={waSameDayHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    Tanya Slot Same-Day
                  </a>
                </div>

                <div className="cv-contact-row is-ig">
                  <div>
                    <strong style={{ display: 'block', fontSize: 14, color: 'var(--text-main)' }}>
                      Instagram @{igHandle}
                    </strong>
                    <span style={{ fontSize: 12.5, color: 'var(--cocoa-soft)' }}>
                      Portofolio hasil kue harian &amp; DM referensi desain
                    </span>
                  </div>
                  <a
                    href={`https://instagram.com/${igHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                  >
                    <Instagram size={15} aria-hidden="true" />
                    <span>Buka Instagram</span>
                  </a>
                </div>

                <div className="row-gap" style={{ fontSize: 13, color: 'var(--cocoa-soft)', paddingTop: 4 }}>
                  <Phone size={15} aria-hidden="true" />
                  <span>Telepon / WhatsApp: <strong>{CAKEVELYS_LIVE_INFO.whatsappDisplay}</strong></span>
                </div>
                <div className="row-gap" style={{ fontSize: 13, color: 'var(--cocoa-soft)' }}>
                  <Clock3 size={15} aria-hidden="true" />
                  <span>Jam Operasional: <strong>{hours}</strong></span>
                </div>
              </div>

              <div className="cv-utility-card">
                <div>
                  <span className="cv-section-kicker">LOKASI PICK-UP &amp; LAYANAN MANDIRI</span>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600, marginTop: 4 }}>
                    Studio Dapur Banyumanik, Semarang
                  </h2>
                  <p style={{ fontSize: 13.5, color: 'var(--cocoa-soft)', marginTop: 6 }}>
                    {pickupAddress}. Pastikan jadwal pengambilan sudah dikonfirmasi agar kue siap tepat waktu.
                  </p>
                </div>

                <div className="row-between" style={{ paddingTop: 4, flexWrap: 'wrap', gap: 10 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--cocoa-soft)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={15} aria-hidden="true" />
                    <span>Gedawang, Banyumanik, Semarang</span>
                  </span>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    <span>Buka Google Maps</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                </div>

                <div style={{ borderTop: '1px solid var(--border-soft)', paddingTop: 14 }} className="stack-sm">
                  <strong style={{ fontSize: 13.5 }}>Sudah memiliki Kode Pesanan?</strong>
                  <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => switchView('track')}>
                      <Search size={14} aria-hidden="true" />
                      <span>Lacak Status Pesanan</span>
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => switchView('complaint')}>
                      <MessageSquareWarning size={14} aria-hidden="true" />
                      <span>Ajukan Komplain Produksi</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
        </div>
      </main>

      {/* Warm Espresso Footer */}
      <footer className="cv-footer">
        <div className="cv-container cv-footer-inner">
          <div>
            <strong style={{ fontSize: 16, display: 'block', color: '#fff' }}>
              {currentTenant.name} · {CAKEVELYS_LIVE_INFO.tagline}
            </strong>
            <span style={{ fontSize: 12.5, color: 'var(--bg-subtle)' }}>
              {pickupAddress} · WhatsApp {CAKEVELYS_LIVE_INFO.whatsappDisplay} · Instagram @{igHandle}
            </span>
          </div>

          <div className="row-gap" style={{ flexWrap: 'wrap' }}>
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className="cv-footer-link-btn"
                onClick={() => switchView(item.id)}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              className="cv-footer-link-btn"
              onClick={() => switchView('cart')}
            >
              Keranjang ({cartSummary.totalQty})
            </button>
            {onOpenVendorPortal && (
              <button
                type="button"
                className="btn btn-sm"
                style={{
                  background: 'rgba(255, 255, 255, 0.12)',
                  color: '#fff',
                  border: '1px solid rgba(255, 255, 255, 0.25)',
                }}
                onClick={onOpenVendorPortal}
              >
                Portal Vendor
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Cart Bar (Hanya di halaman Katalog saat keranjang sudah terisi) */}
      {activeView === 'catalog' && cartSummary.totalQty > 0 && (
        <div className="cv-mobile-sticky-bar">
          <div style={{ minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: 11.5, color: 'var(--cocoa-soft)', fontWeight: 600 }}>
              Keranjang · {cartSummary.totalQty} item
            </span>
            <strong style={{ fontSize: 15, color: 'var(--primary)' }}>
              {formatRupiah(cartSummary.totalAmount)}
            </strong>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => switchView('cart')}>
            <ShoppingCart size={15} aria-hidden="true" />
            <span>Buka Keranjang</span>
          </button>
        </div>
      )}
    </div>
  );
}

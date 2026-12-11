import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  ExternalLink,
  Gift,
  Instagram,
  MapPin,
  MessageCircle,
  Sparkles,
  Star,
  Tag,
  Users,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatRupiah } from '../../components/ui';
import {
  CAKEVELYS_LIVE_INFO,
  CUSTOMER_REVIEWS,
  GALLERY_SHOWCASE,
  ORDER_STEPS,
} from '../../data/cakevelysContent';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { useHorizontalInertia } from '../../hooks/useScrollMotion';

const GUEST_PRESETS = [
  { id: '1-3', label: '1 - 3 org', min: 1, max: 3 },
  { id: '4-8', label: '4 - 8 org', min: 4, max: 8 },
  { id: '9-15', label: '9 - 15 org', min: 9, max: 15 },
  { id: '16+', label: '16+ org', min: 16, max: 50 },
];

const STEP_VISUALS = [
  {
    imageUrl: '/images/live/cake-14cm.jpeg',
    alt: 'Custom Cake 14 cm pilihan rasa dan tulisan kue Cakevelys',
    badge: 'Live Cake Preview · 11 Ukuran',
  },
  {
    imageUrl: '/images/live/hero-16cm-simple.jpeg',
    alt: 'Custom Cake 16 cm dengan pembayaran QRIS Nominal Pas',
    badge: 'QRIS Nominal Pas · Ongkir 16 Kecamatan',
  },
  {
    imageUrl: '/images/live/gallery-crown-cake.jpeg',
    alt: 'Crown Vintage Cake siap konfirmasi WhatsApp dan pelacakan dapur',
    badge: 'Konfirmasi WA Otomatis · 6 Tahap Dapur',
  },
];

const LOOKBOOK_EXTRAS = [
  {
    id: 'gal-cake-16',
    title: 'Signature Character 16 cm',
    category: 'Cake',
    categoryLabel: 'Custom Cake',
    productId: 'cake-16',
    imageUrl: '/images/live/cake-16cm.jpeg',
  },
  {
    id: 'gal-cookie-18',
    title: 'Giant Soft Cookie 18 cm',
    category: 'Cookies',
    categoryLabel: 'Custom Cookie',
    productId: 'cookie-18',
    imageUrl: '/images/live/cookie-18cm.jpeg',
  },
  {
    id: 'gal-mentai-14',
    title: 'Mentai Cake 14 cm',
    category: 'Mentai Cake',
    categoryLabel: 'Mentai Cake',
    productId: 'mentai-14',
    imageUrl: '/images/live/mentai-14cm.jpeg',
  },
];

export default function BentoHomePage({
  onOpenCatalog,
  onSelectGalleryStyle,
  onOpenAbout,
  onOpenContact,
}) {
  const { currentTenant, getDailyLoad } = useStore();
  const [copiedVoucher, setCopiedVoucher] = useState(false);
  const [guestTier, setGuestTier] = useState('4-8');
  const [stylePref, setStylePref] = useState('all');
  const [activeStep, setActiveStep] = useState(0);

  // Horizontal Lookbook ref & inertia progress (zero React re-renders)
  const hScrollRef = useRef(null);
  const hProgressBarRef = useRef(null);
  const { isDragging, handlers: dragHandlers } = useHorizontalInertia(hScrollRef, hProgressBarRef);

  const tomorrowIso = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);

  const tomorrowLoad = getDailyLoad(tomorrowIso);
  const catalog = currentTenant.catalog || [];
  const igHandle = (currentTenant.instagram || CAKEVELYS_LIVE_INFO.instagram).replace(/^@/, '');
  const mapsUrl = currentTenant.mapsUrl || CAKEVELYS_LIVE_INFO.mapsUrl;
  const pickupAddress = currentTenant.pickupAddress || CAKEVELYS_LIVE_INFO.pickupAddress;
  const waHref = buildWhatsAppUrl(
    currentTenant.whatsappNumber || CAKEVELYS_LIVE_INFO.whatsappNumber,
    `Halo Admin ${currentTenant.name}, saya ingin konsultasi pesanan kue custom dari website Bento Edition.`
  );

  const lookbookWorks = useMemo(() => [...GALLERY_SHOWCASE, ...LOOKBOOK_EXTRAS], []);

  const activePromo = useMemo(
    () =>
      (currentTenant.vouchers || []).find(
        (v) => v.active && (Number(v.usedCount) || 0) < (Number(v.maxQuota) || 1)
      ) || null,
    [currentTenant.vouchers]
  );

  const categoryCards = useMemo(() => {
    const minNonZero = (cat) => {
      const prices = catalog
        .filter((item) => item.category === cat && !item.consultationOnly && Number(item.basePrice) > 0)
        .map((item) => Number(item.basePrice));
      return prices.length > 0 ? Math.min(...prices) : 0;
    };
    const countCat = (cat) => catalog.filter((item) => item.category === cat).length;

    return [
      {
        category: 'Cake',
        title: 'Custom Cake',
        desc: 'Sponge cake lembut Vanilla, Redvelvet, dan Chocolate dengan bentuk bulat atau hati.',
        minPrice: minNonZero('Cake') || 58000,
        count: countCat('Cake') || 6,
        imageUrl: '/images/live/cake-18cm.jpeg',
      },
      {
        category: 'Cookies',
        title: 'Custom Cookie',
        desc: 'Soft cookie tebal dan chewy dengan 6 rasa favorit serta pilihan filling cokelat & keju.',
        minPrice: minNonZero('Cookies') || 45000,
        count: countCat('Cookies') || 3,
        imageUrl: '/images/live/cookie-18cm.jpeg',
      },
      {
        category: 'Mentai Cake',
        title: 'Mentai Cake',
        desc: 'Kue gurih saus mentai melimpah dengan pilihan Crabstick atau Chicken.',
        minPrice: minNonZero('Mentai Cake') || 50000,
        count: countCat('Mentai Cake') || 2,
        imageUrl: '/images/live/mentai-14cm.jpeg',
      },
    ];
  }, [catalog]);

  const recommendedProducts = useMemo(() => {
    const preset = GUEST_PRESETS.find((g) => g.id === guestTier) || GUEST_PRESETS[1];
    const matches = catalog.filter((item) => {
      if (stylePref !== 'all' && item.category !== stylePref) return false;
      const minG = Number(item.minGuests) || 1;
      const maxG = Number(item.maxGuests) || 12;
      return maxG >= preset.min && minG <= preset.max;
    });
    const list = matches.length > 0 ? matches : catalog.filter((i) => (stylePref === 'all' ? true : i.category === stylePref));
    return list.slice(0, 2);
  }, [catalog, guestTier, stylePref]);

  const handleCopyVoucher = async () => {
    if (!activePromo) return;
    try {
      await navigator.clipboard?.writeText(activePromo.code);
    } catch {
      // fallback visual confirmation
    }
    setCopiedVoucher(true);
    window.setTimeout(() => setCopiedVoucher(false), 2000);
  };

  const scrollLookbook = (delta) => {
    hScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const currentStep = ORDER_STEPS[activeStep] || ORDER_STEPS[0];
  const currentStepVisual = STEP_VISUALS[activeStep] || STEP_VISUALS[0];

  return (
    <div className="cv-container cb-bento-wrap">
      {/* BAND 1: 12-Column Hero Bento Mosaic */}
      <section className="cb-bento-grid" aria-label="Beranda Bento Cakevelys">
        {/* Tile A: Hero Statement */}
        <div
          className="cb-bento-tile cb-span-7 cb-hero-tile"
          style={{ '--stagger': '0ms' }}
        >
          <div className={`cv-slot-badge ${tomorrowLoad.isFull ? 'is-full' : ''}`}>
            <span className="cv-slot-dot" aria-hidden="true" />
            <span>
              {tomorrowLoad.isFull
                ? `Slot Produksi Besok Penuh (${tomorrowLoad.orderCount}/${tomorrowLoad.maxOrders} kuota)`
                : `Slot Besok Tersedia: Sisa ${tomorrowLoad.remainingSlots} dari ${tomorrowLoad.maxOrders} kuota dapur`}
            </span>
          </div>

          <div className="cv-home-eyebrow">{CAKEVELYS_LIVE_INFO.tagline}</div>
          <h1 className="cb-hero-h1">
            Setiap perayaan layak jadi tak terlupakan.
          </h1>
          <p className="cb-hero-lead">
            Custom cake, giant soft cookie, dan mentai cake buatan tangan dari dapur Banyumanik, Semarang. Kustomisasi desain dengan pratinjau langsung, masukkan ke keranjang, dan bayar praktis lewat QRIS nominal pas.
          </p>

          <div className="row-gap" style={{ flexWrap: 'wrap', marginTop: 18 }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ minHeight: 46 }}
              onClick={() => onOpenCatalog('all')}
            >
              <span>Jelajahi Katalog ({catalog.length || 11})</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              style={{ minHeight: 46 }}
            >
              <MessageCircle size={16} aria-hidden="true" />
              <span>Konsultasi WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Tile B: Hero Signature Cake Showcase (Spans 2 Rows) */}
        <div
          className="cb-bento-tile cb-span-5 cb-row-2 cb-showcase-tile"
          style={{ '--stagger': '50ms' }}
        >
          <div className="row-between" style={{ gap: 8 }}>
            <span className="cb-pill-soft">Best Seller · 16 cm</span>
            <span className="cb-pill-rating">
              <Star size={13} fill="#C88A2E" color="#C88A2E" aria-hidden="true" /> 4.9 · Semarang
            </span>
          </div>

          <div className="cb-hero-img-box">
            <img
              src={CAKEVELYS_LIVE_INFO.heroImageUrl}
              alt="Custom Cake 16 cm handmade produksi dapur Cakevelys Banyumanik"
              width="420"
              height="420"
              fetchPriority="high"
            />
          </div>

          <div className="row-between" style={{ gap: 10 }}>
            <div>
              <strong style={{ display: 'block', fontSize: 15, color: 'var(--text-main)' }}>
                Custom Cake · 16 cm
              </strong>
              <span style={{ fontSize: 12, color: 'var(--cocoa-soft)' }}>
                Handmade harian · Gedawang, Banyumanik
              </span>
            </div>
            <strong style={{ fontSize: 16, color: 'var(--primary)', whiteSpace: 'nowrap' }}>
              Mulai Rp 58.000
            </strong>
          </div>
        </div>

        {/* Tile C: Espresso Contrast Voucher Promo Tile (Live synced with Admin Voucher On/Off & Quota) */}
        <div
          className="cb-bento-tile cb-span-3 cb-tile-espresso"
          style={{ '--stagger': '100ms' }}
        >
          {activePromo ? (
            <>
              <div className="row-gap" style={{ color: '#F3D7C4', fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em' }}>
                <Tag size={13} aria-hidden="true" />
                <span>PROMO KERANJANG</span>
              </div>
              <div className="cb-voucher-code">{activePromo.code}</div>
              <p style={{ fontSize: 12.5, color: 'rgba(255, 248, 240, 0.84)', lineHeight: 1.45 }}>
                Diskon {activePromo.percent}% subtotal produk · Sisa kuota {Math.max(0, (Number(activePromo.maxQuota) || 1) - (Number(activePromo.usedCount) || 0))}.
              </p>
              <button
                type="button"
                className="btn btn-sm cb-copy-voucher-btn"
                onClick={handleCopyVoucher}
              >
                {copiedVoucher ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <span>{copiedVoucher ? 'Kode Tersalin!' : 'Salin Kode'}</span>
              </button>
            </>
          ) : (
            <>
              <div className="row-gap" style={{ color: '#F3D7C4', fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em' }}>
                <Gift size={13} aria-hidden="true" />
                <span>BONUS SETIAP ORDER</span>
              </div>
              <div className="cb-voucher-code">FREE GIFT</div>
              <p style={{ fontSize: 12.5, color: 'rgba(255, 248, 240, 0.84)', lineHeight: 1.45 }}>
                Gratis pisau kue &amp; kartu ucapan eksklusif di setiap pesanan custom.
              </p>
              <button
                type="button"
                className="btn btn-sm cb-copy-voucher-btn"
                onClick={() => onOpenCatalog('all')}
              >
                <span>Pilih Kue Sekarang</span>
              </button>
            </>
          )}
        </div>

        {/* Tile D: Quick Studio Highlights Tile */}
        <div
          className="cb-bento-tile cb-span-4 cb-metrics-tile"
          style={{ '--stagger': '140ms' }}
        >
          <div className="cb-metrics-row">
            <div>
              <strong>{catalog.length || 11}</strong>
              <span>Pilihan Ukuran</span>
            </div>
            <div>
              <strong>4.9 ★</strong>
              <span>Ulasan Pelanggan</span>
            </div>
            <div>
              <strong>H-1</strong>
              <span>Pesan Maksimal</span>
            </div>
          </div>
          <div className="cb-metrics-foot">
            <span className="row-gap">
              <Gift size={14} color="var(--primary)" aria-hidden="true" />
              <span>Gratis pisau kue &amp; kartu ucapan</span>
            </span>
            <span className="row-gap">
              <Clock3 size={14} color="var(--primary)" aria-hidden="true" />
              <span>09.00 - 21.00 WIB</span>
            </span>
          </div>
        </div>
      </section>

      {/* BAND 2: 3 Bento Category Tiles + Interactive Portion Assistant + 3-Step Switcher */}
      <section className="cb-bento-grid" aria-label="Kategori dan Asisten Pilihan Kue">
        {categoryCards.map((cat, idx) => (
          <button
            key={cat.category}
            type="button"
            className="cb-bento-tile cb-span-4 cb-cat-tile"
            style={{ '--stagger': `${160 + idx * 45}ms` }}
            onClick={() => onOpenCatalog(cat.category)}
          >
            <div className="cb-cat-img-box">
              <img src={cat.imageUrl} alt={cat.title} loading="lazy" />
              <span className="cv-category-count">{cat.count} ukuran</span>
            </div>
            <div className="cb-cat-meta">
              <h2>{cat.title}</h2>
              <p>{cat.desc}</p>
              <div className="cb-cat-foot">
                <strong>Mulai {formatRupiah(cat.minPrice)}</strong>
                <span className="cv-link-inline">
                  Pilih <ArrowRight size={14} aria-hidden="true" />
                </span>
              </div>
            </div>
          </button>
        ))}

        {/* Tile F: Interactive Portion & Style Recommender */}
        <div
          className="cb-bento-tile cb-span-7 cb-assistant-tile"
          style={{ '--stagger': '260ms' }}
        >
          <div className="row-between" style={{ gap: 10, flexWrap: 'wrap' }}>
            <div>
              <span className="cv-section-kicker" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Sparkles size={13} aria-hidden="true" /> ASISTEN PILIH UKURAN
              </span>
              <h2 className="cb-tile-h2">Cari ukuran pas sesuai jumlah tamu</h2>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onOpenCatalog('all')}>
              Semua 11 Menu
            </button>
          </div>

          <div className="cb-assistant-filters">
            <div className="cv-chip-row" role="group" aria-label="Jumlah tamu">
              <span className="cv-filter-label" style={{ marginRight: 4 }}>
                <Users size={13} aria-hidden="true" /> Tamu:
              </span>
              {GUEST_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`cv-cat-tab ${guestTier === p.id ? 'is-active' : ''}`}
                  onClick={() => setGuestTier(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="cv-chip-row" role="group" aria-label="Jenis kue">
              {[
                { id: 'all', label: 'Semua' },
                { id: 'Cake', label: 'Cake' },
                { id: 'Cookies', label: 'Cookie' },
                { id: 'Mentai Cake', label: 'Mentai' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`cv-cat-tab ${stylePref === s.id ? 'is-active' : ''}`}
                  onClick={() => setStylePref(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="cb-assistant-results">
            {recommendedProducts.map((item) => (
              <div key={item.id} className="cb-mini-rec">
                <img src={item.imageUrl} alt={item.name} loading="lazy" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="row-between" style={{ gap: 6 }}>
                    <strong style={{ fontSize: 14, color: 'var(--text-main)' }}>{item.name}</strong>
                    {item.servingsLabel && <span className="cv-rec-pill">{item.servingsLabel}</span>}
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--primary)', marginTop: 2 }}>
                    {item.consultationOnly
                      ? item.priceLabel || 'Harga via konsultasi'
                      : `Mulai ${formatRupiah(item.basePrice)}`}
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: 8 }}
                    onClick={() => onOpenCatalog(item.category, item.id)}
                  >
                    Kustomisasi
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tile G: Interactive 3-Step Order Switcher */}
        <div
          className="cb-bento-tile cb-span-5 cb-steps-tile"
          style={{ '--stagger': '300ms' }}
        >
          <div className="row-between" style={{ gap: 8 }}>
            <span className="cv-section-kicker">TATA CARA PEMESANAN</span>
            <div className="cv-pinned-pills" role="tablist" aria-label="Pilih langkah pemesanan">
              {ORDER_STEPS.map((s, idx) => (
                <button
                  key={s.num}
                  type="button"
                  role="tab"
                  aria-selected={activeStep === idx}
                  className={`cv-pinned-pill ${activeStep === idx ? 'is-active' : ''}`}
                  onClick={() => setActiveStep(idx)}
                >
                  {s.num}
                </button>
              ))}
            </div>
          </div>

          <div className="cb-step-stage">
            <div className="cb-step-img-box">
              <img
                key={currentStepVisual.imageUrl}
                src={currentStepVisual.imageUrl}
                alt={currentStepVisual.alt}
                className="cv-pinned-img-fade"
              />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <span className="cv-pinned-badge">{currentStepVisual.badge}</span>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 19, marginTop: 8 }}>
                {currentStep.num}. {currentStep.title}
              </h3>
              <p style={{ fontSize: 13, color: 'var(--cocoa-soft)', marginTop: 4, lineHeight: 1.55 }}>
                {currentStep.desc}
              </p>
            </div>
          </div>

          <div className="row-between" style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--border-soft)' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>8 Ketentuan &amp; 6 FAQ lengkap</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenAbout}>
              Baca S&amp;K &amp; FAQ
            </button>
          </div>
        </div>
      </section>

      {/* BAND 3: Horizontal Lookbook + Reviews + Studio Pick-up Bento */}
      <section className="cb-bento-grid" aria-label="Galeri Karya, Testimoni, dan Lokasi Studio">
        {/* Tile H: Full-width Horizontal Scroll Lookbook */}
        <div
          className="cb-bento-tile cb-span-12 cb-lookbook-tile"
          style={{ '--stagger': '320ms' }}
        >
          <div className="row-between" style={{ gap: 14, flexWrap: 'wrap', marginBottom: 14 }}>
            <div>
              <span className="cv-section-kicker">GALERI KARYA · GESER HORIZONTAL</span>
              <h2 className="cb-tile-h2">Inspirasi desain asli dapur Cakevelys ({lookbookWorks.length} karya)</h2>
            </div>
            <div className="row-gap">
              <button
                type="button"
                className="cv-glass-icon-btn"
                aria-label="Geser galeri ke kiri"
                onClick={() => scrollLookbook(-320)}
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="cv-glass-icon-btn"
                aria-label="Geser galeri ke kanan"
                onClick={() => scrollLookbook(320)}
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
              <a
                href={`https://instagram.com/${igHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <Instagram size={14} aria-hidden="true" />
                <span>@{igHandle}</span>
              </a>
            </div>
          </div>

          <div
            ref={hScrollRef}
            className={`cv-hscroll-track ${isDragging ? 'is-dragging' : ''}`.trim()}
            {...dragHandlers}
          >
            {lookbookWorks.map((work) => (
              <div key={work.id} className="cv-hscroll-card cv-glass-card">
                <div className="cv-gallery-img-wrap">
                  <img src={work.imageUrl} alt={work.title} loading="lazy" draggable="false" />
                </div>
                <div className="cv-gallery-info">
                  <span>{work.categoryLabel}</span>
                  <strong>{work.title}</strong>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: 10, width: '100%' }}
                    onClick={() => onSelectGalleryStyle(work)}
                  >
                    Pesan Gaya Serupa
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cv-hscroll-footer">
            <div className="cv-hscroll-progress-track" aria-hidden="true">
              <div ref={hProgressBarRef} className="cv-hscroll-progress-fill" />
            </div>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              Geser atau klik panah
            </span>
          </div>
        </div>

        {/* Tile I: Customer Reviews Bento */}
        <div
          className="cb-bento-tile cb-span-8 cb-reviews-tile"
          style={{ '--stagger': '350ms' }}
        >
          <div className="row-between" style={{ gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
            <div>
              <span className="cv-section-kicker">CERITA MEREKA</span>
              <h2 className="cb-tile-h2">Ulasan pelanggan di Semarang</h2>
            </div>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <span>Tulis Ulasan</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>

          <div className="cb-review-subgrid">
            {CUSTOMER_REVIEWS.slice(0, 4).map((rev) => (
              <div key={rev.id} className="cb-review-mini">
                <div className="row-between" style={{ gap: 6 }}>
                  <div className="cv-stars" aria-label={`${rev.rating} dari 5 bintang`}>
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} size={13} fill="currentColor" aria-hidden="true" />
                    ))}
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary)' }}>{rev.product}</span>
                </div>
                <p>&ldquo;{rev.quote}&rdquo;</p>
                <div className="row-between" style={{ fontSize: 12, marginTop: 'auto', paddingTop: 6 }}>
                  <strong>{rev.name}</strong>
                  <span style={{ color: 'var(--text-muted)' }}>{rev.handle}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tile J: Berry Accent Studio Pick-up & Direct CTA */}
        <div
          className="cb-bento-tile cb-span-4 cb-tile-berry"
          style={{ '--stagger': '380ms' }}
        >
          <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em', color: 'rgba(255,255,255,0.82)' }}>
            STUDIO PICK-UP BANYUMANIK
          </span>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 24, color: '#fff', lineHeight: 1.25 }}>
            Siap merayakan momen spesial minggu ini?
          </h2>
          <p style={{ fontSize: 13.5, color: 'rgba(255, 245, 240, 0.88)', lineHeight: 1.55 }}>
            {pickupAddress} · {CAKEVELYS_LIVE_INFO.whatsappDisplay}
          </p>

          <div className="stack-sm" style={{ marginTop: 'auto', paddingTop: 10 }}>
            <button
              type="button"
              className="btn"
              style={{ background: '#fff', color: 'var(--espresso)', width: '100%', minHeight: 44 }}
              onClick={() => onOpenCatalog('all')}
            >
              <span>Mulai Pilih Kue Sekarang</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
            <div className="row-gap">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm"
                style={{
                  flex: 1,
                  background: 'rgba(255,255,255,0.16)',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.28)',
                }}
              >
                <MapPin size={14} aria-hidden="true" />
                <span>Google Maps</span>
              </a>
              <button
                type="button"
                className="btn btn-sm"
                style={{
                  flex: 1,
                  background: 'rgba(255,255,255,0.16)',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.28)',
                }}
                onClick={onOpenContact}
              >
                <span>Hubungi</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

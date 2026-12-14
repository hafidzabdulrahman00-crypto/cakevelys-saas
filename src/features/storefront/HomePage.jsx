import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Gift,
  Instagram,
  MessageCircle,
  Sparkles,
  Star,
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
import { useHeroParallax, useHorizontalInertia } from '../../hooks/useScrollMotion';

const GUEST_PRESETS = [
  { id: '1-3', label: '1 - 3 orang', subtitle: 'Bento / Intimate', min: 1, max: 3 },
  { id: '4-8', label: '4 - 8 orang', subtitle: 'Bestie / Keluarga kecil', min: 4, max: 8 },
  { id: '9-15', label: '9 - 15 orang', subtitle: 'Ulang tahun ramai', min: 9, max: 15 },
  { id: '16+', label: '16+ orang', subtitle: 'Acara besar / Tier', min: 16, max: 50 },
];

const BUDGET_PRESETS = [
  { id: 'all', label: 'Semua Budget' },
  { id: 'under80', label: 'Di bawah Rp 80rb' },
  { id: 'mid', label: 'Rp 80rb - Rp 150rb' },
  { id: 'high', label: 'Rp 150rb ke atas' },
];

const STORY_VISUALS = [
  {
    imageUrl: '/images/live/cake-14cm.jpeg',
    alt: 'Custom Cake 14 cm pilihan rasa dan tulisan kue Cakevelys',
    badge: 'Pratinjau Kue Live & 11 Ukuran',
    caption: 'Pilih bentuk, rasa, 4 tingkat desain, dan unggah foto referensi langsung sebelum checkout.',
  },
  {
    imageUrl: '/images/live/hero-16cm-simple.jpeg',
    alt: 'Custom Cake 16 cm dengan pembayaran QRIS Nominal Pas',
    badge: 'QRIS Nominal Pas · Fresh Made to Order',
    caption: 'Cek slot dapur 7 hari ke depan, hitung ongkir 16 kecamatan Semarang, lalu bayar QRIS otomatis.',
  },
  {
    imageUrl: '/images/live/gallery-crown-cake.jpeg',
    alt: 'Crown Vintage Cake siap konfirmasi WhatsApp dan pelacakan dapur',
    badge: 'Konfirmasi WA Otomatis & 6 Tahap Dapur',
    caption: 'Setelah unggah bukti bayar, rincian pesanan langsung siap dikirim ke WhatsApp admin & dipantau privat.',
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

export default function HomePage({
  onOpenCatalog,
  onSelectGalleryStyle,
  onOpenAbout,
  onOpenContact,
}) {
  const { currentTenant, getDailyLoad } = useStore();
  const [guestTier, setGuestTier] = useState('4-8');
  const [stylePref, setStylePref] = useState('all');
  const [budgetPref, setBudgetPref] = useState('all');

  // Pinned Storytelling active step (0..2)
  const [activeBeat, setActiveBeat] = useState(0);
  const beatRefs = useRef([]);

  // Hero Parallax ref
  const heroRef = useRef(null);
  useHeroParallax(heroRef);

  // Horizontal Scroll Lookbook ref & inertia progress (zero React re-renders)
  const hScrollRef = useRef(null);
  const hProgressBarRef = useRef(null);
  const { isDragging, handlers: dragHandlers } = useHorizontalInertia(hScrollRef, hProgressBarRef);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-beat-index'));
            if (!Number.isNaN(idx)) setActiveBeat(idx);
          }
        });
      },
      { rootMargin: '-30% 0px -36% 0px', threshold: 0.25 }
    );

    beatRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  const scrollGalleryBy = (delta) => {
    const el = hScrollRef.current;
    if (!el) return;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const tomorrowIso = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);

  const tomorrowLoad = getDailyLoad(tomorrowIso);
  const catalog = currentTenant.catalog || [];
  const igHandle = (currentTenant.instagram || CAKEVELYS_LIVE_INFO.instagram).replace(/^@/, '');
  const mapsUrl = currentTenant.mapsUrl || CAKEVELYS_LIVE_INFO.mapsUrl;
  const waHref = buildWhatsAppUrl(
    currentTenant.whatsappNumber || CAKEVELYS_LIVE_INFO.whatsappNumber,
    `Halo Admin ${currentTenant.name}, saya ingin konsultasi pesanan kue custom dari website.`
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
        desc: 'Sponge cake lembut pilihan Vanilla, Redvelvet, dan Chocolate dengan desain bebas sesuai keinginan.',
        minPrice: minNonZero('Cake') || 58000,
        count: countCat('Cake') || 6,
        imageUrl: '/images/live/cake-18cm.jpeg',
      },
      {
        category: 'Cookies',
        title: 'Custom Cookie',
        desc: 'Cookie cake tebal dan chewy dengan 6 pilihan rasa serta opsi filling cokelat dan keju.',
        minPrice: minNonZero('Cookies') || 45000,
        count: countCat('Cookies') || 3,
        imageUrl: '/images/live/cookie-18cm.jpeg',
      },
      {
        category: 'Mentai Cake',
        title: 'Mentai Cake',
        desc: 'Alternatif kue ulang tahun gurih dengan saus mentai melimpah pilihan Crabstick atau Chicken.',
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
      const overlapsGuests = maxG >= preset.min && minG <= preset.max;
      if (!overlapsGuests) return false;

      if (budgetPref === 'all') return true;
      if (item.consultationOnly) return budgetPref === 'high';
      const price = Number(item.basePrice) || 0;
      if (budgetPref === 'under80') return price <= 80000;
      if (budgetPref === 'mid') return price > 80000 && price <= 150000;
      if (budgetPref === 'high') return price >= 150000;
      return true;
    });

    if (matches.length > 0) return matches.slice(0, 3);
    return catalog
      .filter((item) => (stylePref === 'all' ? true : item.category === stylePref))
      .slice(0, 3);
  }, [catalog, guestTier, stylePref, budgetPref]);

  const currentStoryVisual = STORY_VISUALS[activeBeat] || STORY_VISUALS[0];
  const currentStoryStep = ORDER_STEPS[activeBeat] || ORDER_STEPS[0];

  return (
    <div className="cv-home">
      {/* Editorial Hero with 60fps Multi-Layer Parallax & Glassy Floating Chips */}
      <section ref={heroRef} className="cv-container cv-hero cv-hero-parallax">
        <div className="cv-parallax-orb" aria-hidden="true" />
        <div className="cv-hero-grid">
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div className={`cv-slot-badge ${tomorrowLoad.isFull ? 'is-full' : ''}`}>
              <span className="cv-slot-dot" aria-hidden="true" />
              <span>
                {tomorrowLoad.isFull
                  ? `Slot Produksi Besok Penuh (${tomorrowLoad.orderCount}/${tomorrowLoad.maxOrders} kuota)`
                  : `Slot Produksi Besok Tersedia: Sisa ${tomorrowLoad.remainingSlots} dari ${tomorrowLoad.maxOrders} kuota dapur`}
              </span>
            </div>

            <div className="cv-home-eyebrow">{CAKEVELYS_LIVE_INFO.tagline}</div>
            <h1 className="cv-hero-h1">
              Setiap perayaan layak jadi tak terlupakan.
            </h1>

            <p className="cv-hero-sub">
              Custom cake, giant soft cookie, dan mentai cake buatan tangan dari dapur Banyumanik, Semarang. Kustomisasi rasa, tulisan, dan unggah referensi desainmu langsung, lalu bayar praktis lewat QRIS nominal pas.
            </p>

            <div className="cv-hero-ctas">
              <button
                type="button"
                className="btn btn-primary"
                style={{ minHeight: 48 }}
                onClick={() => onOpenCatalog('all')}
              >
                <span>Lihat Katalog &amp; Pesan</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
                style={{ minHeight: 48 }}
              >
                <MessageCircle size={16} aria-hidden="true" />
                <span>Konsultasi WhatsApp</span>
              </a>
            </div>

            <div className="cv-hero-facts">
              <div className="cv-hero-fact">
                <span>Menu Lengkap</span>
                <strong>{catalog.length || 11} pilihan ukuran</strong>
              </div>
              <div className="cv-hero-fact">
                <span>Jam Operasional</span>
                <strong>09.00 - 21.00 WIB</strong>
              </div>
              <div className="cv-hero-fact">
                <span>Bonus Setiap Pesanan</span>
                <strong>Gratis pisau &amp; kartu</strong>
              </div>
            </div>
          </div>

          <div className="cv-hero-visual-stage">
            <div className="cv-glass-float-chip is-top-left">
              <Star size={14} fill="#C88A2E" color="#C88A2E" aria-hidden="true" />
              <span>4.9 · Dipercaya di Semarang</span>
            </div>

            <div className="cv-hero-photo-card cv-glass-card">
              <img
                src={CAKEVELYS_LIVE_INFO.heroImageUrl}
                alt="Custom Cake 16 cm handmade produksi dapur Cakevelys Banyumanik"
                width="440"
                height="440"
                fetchPriority="high"
              />
              <div className="cv-hero-photo-cap">
                <span>Custom Cake 16 cm · Dapur Banyumanik, Semarang</span>
                <span>Mulai Rp 58.000</span>
              </div>
            </div>

            <div className="cv-glass-float-chip is-bottom-right">
              <Gift size={14} color="#8C233E" aria-hidden="true" />
              <span>Gratis Pisau &amp; Kartu Ucapan</span>
            </div>
          </div>
        </div>
      </section>

      {/* Pinned Storytelling Section: 3-Step Tata Cara Pemesanan */}
      <section className="cv-pinned-band">
        <div className="cv-container">
          <div className="row-between" style={{ gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
            <div>
              <span className="cv-section-kicker">TATA CARA PEMESANAN · ALUR INTERAKTIF</span>
              <h2 className="cv-section-h2" style={{ marginTop: 4 }}>
                Pesan kue impian dalam 3 langkah mudah
              </h2>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenAbout}>
              Baca S&amp;K &amp; FAQ Lengkap
            </button>
          </div>

          <div className="cv-pinned-story">
            {/* Sticky Glassy Visual Stage */}
            <div className="cv-pinned-col">
              <div className="cv-pinned-stage cv-glass-card">
                <div className="row-between" style={{ gap: 10, marginBottom: 12 }}>
                  <span className="cv-pinned-counter">
                    Langkah {currentStoryStep.num} / 0{ORDER_STEPS.length}
                  </span>
                  <div className="cv-pinned-pills" role="tablist" aria-label="Pilih langkah pemesanan">
                    {ORDER_STEPS.map((s, idx) => (
                      <button
                        key={s.num}
                        type="button"
                        role="tab"
                        aria-selected={activeBeat === idx}
                        className={`cv-pinned-pill ${activeBeat === idx ? 'is-active' : ''}`}
                        onClick={() => setActiveBeat(idx)}
                      >
                        {s.num}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cv-pinned-img-frame">
                  <img
                    key={currentStoryVisual.imageUrl}
                    src={currentStoryVisual.imageUrl}
                    alt={currentStoryVisual.alt}
                    className="cv-pinned-img-fade"
                  />
                </div>

                <div className="cv-pinned-caption">
                  <span className="cv-pinned-badge">{currentStoryVisual.badge}</span>
                  <h3>{currentStoryStep.title}</h3>
                  <p>{currentStoryVisual.caption}</p>
                </div>

                <div className="cv-pinned-progress" aria-hidden="true">
                  <div
                    className="cv-pinned-progress-fill"
                    style={{ width: `${Math.round(((activeBeat + 1) / ORDER_STEPS.length) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Scrollable Story Beats */}
            <div className="cv-pinned-beats">
              {ORDER_STEPS.map((step, idx) => {
                const isActive = activeBeat === idx;
                return (
                  <button
                    key={step.num}
                    type="button"
                    ref={(el) => {
                      beatRefs.current[idx] = el;
                    }}
                    data-beat-index={idx}
                    className={`cv-story-beat cv-glass-card ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveBeat(idx)}
                  >
                    <div className="row-between" style={{ gap: 12, width: '100%' }}>
                      <span className="cv-step-num">{step.num}</span>
                      <span className="cv-story-status">
                        {isActive ? 'Tahap Aktif' : `Langkah ${idx + 1}`}
                      </span>
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.desc}</p>
                    <span className="cv-story-hint">{STORY_VISUALS[idx]?.badge}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Pilihan Kategori Kami */}
      <section className="cv-container cv-home-section">
        <div className="row-between" style={{ gap: 16, flexWrap: 'wrap', marginBottom: 22 }}>
          <div>
            <span className="cv-section-kicker">PILIHAN KAMI</span>
            <h2 className="cv-section-h2" style={{ marginTop: 4 }}>
              Tiga kategori andalan dapur Cakevelys
            </h2>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onOpenCatalog('all')}>
            <span>Lihat Semua 11 Menu</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="cv-category-grid">
          {categoryCards.map((cat) => (
            <button
              key={cat.category}
              type="button"
              className="cv-category-card cv-glass-card"
              onClick={() => onOpenCatalog(cat.category)}
            >
              <div className="cv-category-img-wrap">
                <img src={cat.imageUrl} alt={cat.title} loading="lazy" />
                <span className="cv-category-count">{cat.count} ukuran</span>
              </div>
              <div className="cv-category-body">
                <h3>{cat.title}</h3>
                <p>{cat.desc}</p>
                <div className="cv-category-foot">
                  <strong>Mulai {formatRupiah(cat.minPrice)}</strong>
                  <span className="cv-link-inline">
                    Pilih Menu <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Innovative Feature: Asisten Pilih Ukuran & Porsi Kue */}
      <section className="cv-container cv-home-section">
        <div className="cv-recommender-card cv-glass-card">
          <div className="row-between" style={{ gap: 16, flexWrap: 'wrap', marginBottom: 18 }}>
            <div>
              <span className="cv-section-kicker" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={13} aria-hidden="true" />
                <span>ASISTEN PILIH UKURAN &amp; PORSI KUE</span>
              </span>
              <h2 className="cv-section-h2" style={{ marginTop: 4 }}>
                Bingung pilih diameter yang pas? Biar kami rekomendasikan
              </h2>
            </div>
            <span style={{ fontSize: 13, color: 'var(--cocoa-soft)' }}>
              {activePromo ? (
                <>
                  Gunakan kode <strong>{activePromo.code}</strong> di keranjang untuk diskon {activePromo.percent}%
                </>
              ) : (
                'Gratis pisau kue & kartu ucapan di setiap pesanan'
              )}
            </span>
          </div>

          <div className="cv-recommender-controls">
            <div>
              <span className="cv-filter-label">
                <Users size={13} aria-hidden="true" /> Jumlah Tamu / Porsi
              </span>
              <div className="cv-chip-row" style={{ marginTop: 8 }}>
                {GUEST_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`cv-cat-tab ${guestTier === preset.id ? 'is-active' : ''}`}
                    onClick={() => setGuestTier(preset.id)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="cv-filter-label">Gaya Kue</span>
              <div className="cv-chip-row" style={{ marginTop: 8 }}>
                {[
                  { id: 'all', label: 'Semua' },
                  { id: 'Cake', label: 'Custom Cake' },
                  { id: 'Cookies', label: 'Custom Cookie' },
                  { id: 'Mentai Cake', label: 'Mentai Cake' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`cv-cat-tab ${stylePref === opt.id ? 'is-active' : ''}`}
                    onClick={() => setStylePref(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="cv-filter-label">Rentang Budget</span>
              <div className="cv-chip-row" style={{ marginTop: 8 }}>
                {BUDGET_PRESETS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`cv-cat-tab ${budgetPref === opt.id ? 'is-active' : ''}`}
                    onClick={() => setBudgetPref(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="cv-recommender-results">
            {recommendedProducts.map((item) => (
              <div key={item.id} className="cv-rec-item">
                <img src={item.imageUrl} alt={item.name} loading="lazy" />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="row-between" style={{ gap: 6 }}>
                    <strong style={{ fontSize: 14.5, color: 'var(--text-main)' }}>{item.name}</strong>
                    {item.servingsLabel && (
                      <span className="cv-rec-pill">{item.servingsLabel}</span>
                    )}
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--primary)', marginTop: 3 }}>
                    {item.consultationOnly
                      ? item.priceLabel || 'Harga via konsultasi'
                      : `Mulai ${formatRupiah(item.basePrice)}`}
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--cocoa-soft)', marginTop: 4 }}>
                    {item.needsCar ? 'Disarankan mobil / self pick-up.' : 'Aman dikirim motor atau ambil di tempat.'}
                  </p>
                  <div style={{ marginTop: 10 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onOpenCatalog(item.category, item.id)}
                    >
                      Kustomisasi Produk Ini
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Horizontal Scroll Lookbook: Galeri Karya Cakevelys */}
      <section className="cv-home-band-subtle cv-hscroll-section">
        <div className="cv-container">
          <div className="row-between" style={{ gap: 16, flexWrap: 'wrap', marginBottom: 18 }}>
            <div>
              <span className="cv-section-kicker">GALERI KARYA · GESER HORIZONTAL</span>
              <h2 className="cv-section-h2" style={{ marginTop: 4 }}>
                Inspirasi desain asli dari dapur kami ({lookbookWorks.length} karya)
              </h2>
            </div>
            <div className="row-gap">
              <button
                type="button"
                className="cv-glass-icon-btn"
                aria-label="Geser galeri ke kiri"
                onClick={() => scrollGalleryBy(-320)}
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="cv-glass-icon-btn"
                aria-label="Geser galeri ke kanan"
                onClick={() => scrollGalleryBy(320)}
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
            role="region"
            aria-label="Galeri horizontal karya Cakevelys"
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
              Geser ke samping atau klik panah
            </span>
          </div>
        </div>
      </section>

      {/* Cerita Pelanggan (6 Real Reviews) */}
      <section className="cv-container cv-home-section">
        <div className="row-between" style={{ gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
          <div>
            <span className="cv-section-kicker">CERITA MEREKA</span>
            <h2 className="cv-section-h2" style={{ marginTop: 4 }}>
              Dipercaya untuk merayakan momen hangat di Semarang
            </h2>
          </div>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm"
          >
            <span>Tulis Ulasan di Google Maps</span>
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>

        <div className="cv-review-grid">
          {CUSTOMER_REVIEWS.map((rev) => (
            <div key={rev.id} className="cv-review-card cv-glass-card">
              <div className="row-between" style={{ gap: 8 }}>
                <div className="cv-stars" aria-label={`${rev.rating} dari 5 bintang`}>
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} size={14} fill="currentColor" aria-hidden="true" />
                  ))}
                </div>
                <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--primary)' }}>{rev.product}</span>
              </div>
              <p className="cv-review-quote">&ldquo;{rev.quote}&rdquo;</p>
              <div className="cv-review-author">
                <strong>{rev.name}</strong>
                <span>{rev.handle}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="cv-container cv-home-section" style={{ paddingTop: 0 }}>
        <div className="cv-bottom-cta">
          <div>
            <h2 className="cv-section-h2" style={{ color: '#fff' }}>
              Ada momen yang ingin dirayakan minggu ini?
            </h2>
            <p style={{ color: 'var(--bg-subtle)', fontSize: 14.5, marginTop: 6 }}>
              Amankan slot dapur maksimal H-1 atau konsultasikan desain bertingkat langsung bersama tim Cakevelys.
            </p>
          </div>
          <div className="row-gap" style={{ flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn"
              style={{ background: '#fff', color: 'var(--espresso)', minHeight: 46 }}
              onClick={() => onOpenCatalog('all')}
            >
              Mulai Pilih Kue
            </button>
            <button
              type="button"
              className="btn"
              style={{
                background: 'rgba(255, 255, 255, 0.14)',
                color: '#fff',
                border: '1px solid rgba(255, 255, 255, 0.28)',
                minHeight: 46,
              }}
              onClick={onOpenContact}
            >
              Hubungi Kami
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

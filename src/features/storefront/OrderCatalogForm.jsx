import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ImagePlus,
  Instagram,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Button, formatRupiah } from '../../components/ui';
import {
  ADDON_OPTIONS,
  CAKE_FLAVORS,
  CAKE_SHAPES,
  CAKEVELYS_LIVE_INFO,
  COOKIE_FLAVORS,
  DESIGN_COMPLEXITY_TIERS,
  GALLERY_SHOWCASE,
  MENTAI_TOPPINGS,
  ORDER_STEPS,
} from '../../data/cakevelysContent';
import { buildWhatsAppUrl } from '../../utils/whatsapp';

function getFlavorsForCategory(category) {
  if (category === 'Cookies') return COOKIE_FLAVORS;
  if (category === 'Mentai Cake') return MENTAI_TOPPINGS;
  return CAKE_FLAVORS;
}

function getCategoryTag(category) {
  if (category === 'Cookies') return 'CUSTOM COOKIE';
  if (category === 'Mentai Cake') return 'MENTAI CAKE';
  return 'CUSTOM CAKE';
}

function LiveCakePreview({ product, flavorObj, shape, cakeText, complexity, candleCount }) {
  const isHeart = product?.category === 'Cake' && shape.toLowerCase().includes('hati');
  const isCookie = product?.category === 'Cookies';
  const isMentai = product?.category === 'Mentai Cake';
  const fillColor = flavorObj?.swatch || '#FAF0DC';
  const isDarkFrosting = ['#6B4433', '#593629', '#A63A4B', '#B94A5A'].includes(fillColor);
  const textColor = isDarkFrosting ? '#FFF9F3' : '#261A15';
  const displayInscription = (cakeText || '').trim() || 'Happy Birthday!';
  const pips = Math.min(6, Math.max(0, Number(candleCount) || 0));

  return (
    <div className="cv-cake-preview" aria-label="Pratinjau visual kue langsung">
      <div className="row-between" style={{ gap: 8, marginBottom: 8 }}>
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: 'var(--primary)' }}>
          PRATINJAU KUE LANGSUNG
        </span>
        <span style={{ fontSize: 11.5, color: 'var(--cocoa-soft)', fontWeight: 600 }}>
          {product?.sizeLabel || '14 cm'} · {complexity?.title || 'Minimalis'}
        </span>
      </div>

      <div className="cv-cake-preview-stage">
        <svg viewBox="0 0 220 148" width="200" height="134" role="img" aria-label={`Pratinjau ${product?.name || 'Kue'}`}>
          {/* Plate shadow */}
          <ellipse cx="110" cy="76" rx="84" ry="58" fill="#EFE7DC" stroke="#DCCBB9" strokeWidth="2" />

          {/* Cake / Cookie / Mentai silhouette */}
          <g key={`${product?.id || 'cake'}-${shape}`} className="cv-cake-morph">
            {isHeart ? (
              <path
                className="cv-cake-shape"
                d="M110 122 C66 96, 44 74, 44 50 C44 32, 60 22, 78 22 C92 22, 102 30, 110 40 C118 30, 128 22, 142 22 C160 22, 176 32, 176 50 C176 74, 154 96, 110 122 Z"
                fill={fillColor}
                stroke="#8C233E"
                strokeWidth="2.5"
              />
            ) : isMentai ? (
              <rect
                className="cv-cake-shape"
                x="44"
                y="26"
                width="132"
                height="96"
                rx="18"
                fill={fillColor}
                stroke="#A34D25"
                strokeWidth="2.5"
              />
            ) : (
              <circle
                className="cv-cake-shape"
                cx="110"
                cy="74"
                r="58"
                fill={fillColor}
                stroke={isCookie ? '#8B5A2B' : '#8C233E'}
                strokeWidth={isCookie ? '3' : '2.5'}
                strokeDasharray={isCookie ? '6 4' : 'none'}
              />
            )}

            {/* Piping ring for Cake */}
            {!isMentai && !isCookie && !isHeart && (
              <circle cx="110" cy="74" r="50" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="2.5" strokeDasharray="3 5" />
            )}
          </g>

          {/* Live inscription text */}
          <text
            x="110"
            y="72"
            textAnchor="middle"
            fill={textColor}
            style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '12px', fontWeight: 700 }}
          >
            {displayInscription.length > 22 ? `${displayInscription.slice(0, 21)}...` : displayInscription}
          </text>
          <text
            x="110"
            y="90"
            textAnchor="middle"
            fill={textColor}
            opacity="0.78"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '9px', fontWeight: 600 }}
          >
            {flavorObj?.short || 'Vanilla'}
          </text>

          {/* Candle pips */}
          {Array.from({ length: pips }).map((_, idx) => {
            const cx = 110 - ((pips - 1) * 14) / 2 + idx * 14;
            return (
              <g key={idx}>
                <rect x={cx - 2} y="16" width="4" height="14" rx="2" fill="#8C233E" />
                <circle cx={cx} cy="13" r="3" fill="#F2B84B" className="cv-candle-flame" />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export default function OrderCatalogForm({
  initialCategory = 'all',
  initialProductId = '',
  initialReferenceImage = '',
  onAddToCart,
  onQuickCheckout,
  cartCount = 0,
  onOpenCart,
  checkoutPanelRef,
}) {
  const { currentTenant } = useStore();
  const catalog = currentTenant.catalog || [];
  const igHandle = (currentTenant.instagram || CAKEVELYS_LIVE_INFO.instagram).replace(/^@/, '');

  const firstSelectable = useMemo(
    () =>
      catalog.find((p) => p.id === initialProductId && !p.consultationOnly) ||
      catalog.find((p) => p.id === 'cake-14') ||
      catalog.find((p) => !p.consultationOnly) ||
      catalog[0] ||
      null,
    [catalog, initialProductId]
  );

  const [categoryFilter, setCategoryFilter] = useState(initialCategory || 'all');
  const [selectedProduct, setSelectedProduct] = useState(firstSelectable);
  const [flavorId, setFlavorId] = useState(getFlavorsForCategory(firstSelectable?.category)[0].id);
  const [shape, setShape] = useState(CAKE_SHAPES[0].name);
  const [complexity, setComplexity] = useState(DESIGN_COMPLEXITY_TIERS[1]);
  const [cakeText, setCakeText] = useState('Happy Birthday!');
  const [selectedAddons, setSelectedAddons] = useState(['add-candle']);
  const [candleQty, setCandleQty] = useState(1);
  const [qty, setQty] = useState(1);

  const [referenceImageUrl, setReferenceImageUrl] = useState(initialReferenceImage || '');
  const [referenceImageName, setReferenceImageName] = useState(initialReferenceImage ? 'Inspirasi Galeri Cakevelys' : '');
  const [showInspiration, setShowInspiration] = useState(false);
  const [addedToast, setAddedToast] = useState('');

  useEffect(() => {
    if (initialCategory) setCategoryFilter(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (!initialProductId) return;
    const found = catalog.find((p) => p.id === initialProductId && !p.consultationOnly);
    if (found) {
      setSelectedProduct(found);
      setFlavorId(getFlavorsForCategory(found.category)[0].id);
    }
  }, [initialProductId, catalog]);

  useEffect(() => {
    if (initialReferenceImage) {
      setReferenceImageUrl(initialReferenceImage);
      setReferenceImageName('Inspirasi Galeri Cakevelys');
    }
  }, [initialReferenceImage]);

  const counts = useMemo(
    () => ({
      all: catalog.length,
      Cake: catalog.filter((i) => i.category === 'Cake').length,
      Cookies: catalog.filter((i) => i.category === 'Cookies').length,
      'Mentai Cake': catalog.filter((i) => i.category === 'Mentai Cake').length,
    }),
    [catalog]
  );

  const filteredCatalog = useMemo(() => {
    if (categoryFilter === 'all') return catalog;
    return catalog.filter((item) => item.category === categoryFilter);
  }, [catalog, categoryFilter]);

  const flavorOptions = useMemo(
    () => getFlavorsForCategory(selectedProduct?.category),
    [selectedProduct?.category]
  );

  const flavorObj = useMemo(
    () => flavorOptions.find((f) => f.id === flavorId) || flavorOptions[0],
    [flavorOptions, flavorId]
  );

  const unitPricing = useMemo(() => {
    if (!selectedProduct) return { basePrice: 0, designFee: 0, addonsFee: 0, unitTotal: 0 };
    const chickenExtra =
      selectedProduct.category === 'Mentai Cake' && flavorObj?.isChicken
        ? Number(selectedProduct.chickenExtra) || 0
        : 0;
    const flavorExtra = Number(flavorObj?.extraFee) || 0;
    const basePrice = (Number(selectedProduct.basePrice) || 0) + chickenExtra + flavorExtra;
    const designFee = Number(complexity?.fee) || 0;
    const addonsFee = selectedAddons.reduce((sum, id) => {
      const opt = ADDON_OPTIONS.find((a) => a.id === id);
      if (!opt) return sum;
      return sum + (opt.perPcs ? opt.price * Math.max(1, candleQty) : opt.price);
    }, 0);
    return {
      basePrice,
      designFee,
      addonsFee,
      unitTotal: basePrice + designFee + addonsFee,
    };
  }, [selectedProduct, flavorObj, complexity, selectedAddons, candleQty]);

  const handleSelectProduct = (item, scrollToPanel = false) => {
    if (item.consultationOnly) return;
    setSelectedProduct(item);
    const nextFlavors = getFlavorsForCategory(item.category);
    setFlavorId(nextFlavors[0].id);
    if (item.category === 'Cake') setShape(CAKE_SHAPES[0].name);
    if (scrollToPanel && checkoutPanelRef?.current) {
      checkoutPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const toggleAddon = (id) => {
    setSelectedAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleReferenceFile = (event) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    setReferenceImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setReferenceImageUrl(String(reader.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setReferenceImageUrl(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => setReferenceImageUrl(String(reader.result || ''));
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const buildCartPayload = () => {
    const addonsSummary = selectedAddons
      .map((id) => {
        const opt = ADDON_OPTIONS.find((a) => a.id === id);
        if (!opt) return '';
        return opt.perPcs ? `${opt.name} (${candleQty} pcs)` : opt.name;
      })
      .filter(Boolean)
      .join(', ');

    return {
      cartId: `${selectedProduct.id}-${Date.now()}`,
      productId: selectedProduct.id,
      category: selectedProduct.category,
      name: selectedProduct.name,
      sizeLabel: selectedProduct.sizeLabel,
      imageUrl: selectedProduct.imageUrl,
      needsCar: Boolean(selectedProduct.needsCar),
      flavorName: flavorObj?.name || 'Standar',
      shape: selectedProduct.category === 'Cake' ? shape : '',
      complexityId: complexity.id,
      complexityTitle: complexity.title,
      cakeText: cakeText.trim(),
      addonsSummary: addonsSummary || 'Pisau kue & kartu ucapan gratis',
      referenceImageUrl,
      qty: Math.max(1, qty),
      unitBasePrice: unitPricing.basePrice,
      unitDesignFee: unitPricing.designFee,
      unitAddonsFee: unitPricing.addonsFee,
      estimatedHours: complexity.hours || 3,
    };
  };

  const handleAddClick = () => {
    if (!selectedProduct) return;
    const item = buildCartPayload();
    onAddToCart?.(item);
    setAddedToast(`${item.qty}x ${item.name} ditambahkan ke keranjang.`);
    window.setTimeout(() => setAddedToast(''), 3200);
  };

  const handleDirectCheckout = () => {
    if (!selectedProduct) return;
    const item = buildCartPayload();
    onQuickCheckout?.(item);
  };

  const totalLinePrice = unitPricing.unitTotal * Math.max(1, qty);

  return (
    <div className="stack-md">
      {/* Compact Header & 3-Step Order Guide */}
      <div className="row-between" style={{ gap: 14, flexWrap: 'wrap' }}>
        <div>
          <span className="cv-section-kicker">KATALOG &amp; KUSTOMISASI MENU</span>
          <h1 className="cv-section-h2" style={{ marginTop: 4 }}>
            Pilih kue, lihat pratinjau langsung, lalu masukkan ke keranjang
          </h1>
        </div>
        <a
          href={`https://instagram.com/${igHandle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary btn-sm"
        >
          <Instagram size={14} aria-hidden="true" />
          <span>Inspirasi Desain @{igHandle}</span>
        </a>
      </div>

      <div className="cv-order-mini-steps">
        {ORDER_STEPS.map((s) => (
          <div key={s.num} className="cv-order-mini-step">
            <strong>{s.num}. {s.title}</strong>
            <span>{s.desc}</span>
          </div>
        ))}
      </div>

      {/* Category Filter Tabs */}
      <div className="cv-cat-tabs" role="tablist" aria-label="Filter kategori produk">
        {[
          { key: 'all', label: `Semua Menu (${counts.all})` },
          { key: 'Cake', label: `Custom Cake (${counts.Cake})` },
          { key: 'Cookies', label: `Custom Cookie (${counts.Cookies})` },
          { key: 'Mentai Cake', label: `Mentai Cake (${counts['Mentai Cake']})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={categoryFilter === tab.key}
            className={`cv-cat-tab ${categoryFilter === tab.key ? 'is-active' : ''}`}
            onClick={() => setCategoryFilter(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 2-Zone Layout: Catalog Grid (Left) + Sticky Customizer & Live Preview (Right) */}
      <div className="cv-two-zone">
        <div key={categoryFilter} className="cv-product-grid cv-stagger-grid">
          {filteredCatalog.map((item, idx) => {
            const isSelected = !item.consultationOnly && selectedProduct?.id === item.id;
            const waConsultItemHref = buildWhatsAppUrl(
              currentTenant.whatsappNumber || CAKEVELYS_LIVE_INFO.whatsappNumber,
              `Halo Admin ${currentTenant.name}, saya ingin konsultasi harga & desain untuk ${item.name}.`
            );

            return (
              <article
                key={item.id}
                className={`cv-product-card ${isSelected ? 'is-selected' : ''}`}
                style={{ '--stagger': `${Math.min(idx * 35, 280)}ms` }}
                onClick={() => !item.consultationOnly && handleSelectProduct(item, false)}
              >
                <div className="cv-product-media">
                  <img src={item.imageUrl} alt={item.name} loading="lazy" />
                  <span className="cv-product-cat">{getCategoryTag(item.category)}</span>
                  {item.tag && <span className="cv-product-tag">{item.tag}</span>}
                </div>

                <div className="cv-product-body">
                  <h3 className="cv-product-name">{item.name}</h3>
                  <div className="cv-product-price">
                    {item.consultationOnly ? (
                      <span>{item.priceLabel || 'Harga via konsultasi'}</span>
                    ) : item.category === 'Mentai Cake' && item.chickenExtra ? (
                      <span>
                        {formatRupiah(item.basePrice)} - {formatRupiah(item.basePrice + item.chickenExtra)}
                      </span>
                    ) : (
                      <span>Mulai {formatRupiah(item.basePrice)}</span>
                    )}
                  </div>
                  <p className="cv-product-desc">{item.description}</p>

                  <div className="cv-product-meta">
                    <span>{item.servingsLabel || item.sizeLabel}</span>
                    {item.needsCar && <span style={{ color: 'var(--warning-text)' }}>Disarankan mobil</span>}
                  </div>

                  <div className="cv-product-actions">
                    {item.consultationOnly ? (
                      <a
                        href={waConsultItemHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm"
                        style={{ width: '100%', justifyContent: 'center' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MessageCircle size={14} aria-hidden="true" />
                        <span>Konsultasi Harga via WhatsApp</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ width: '100%' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectProduct(item, true);
                        }}
                      >
                        {isSelected ? (
                          <>
                            <Check size={14} aria-hidden="true" />
                            <span>Sedang Dikustomisasi</span>
                          </>
                        ) : (
                          <span>Pilih &amp; Kustomisasi</span>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Sticky Customizer Panel */}
        <aside ref={checkoutPanelRef} className="cv-checkout-panel cv-glass-card">
          {selectedProduct && (
            <div className="stack-md">
              <div>
                <div className="row-between" style={{ gap: 8 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--primary)', letterSpacing: '0.05em' }}>
                    KUSTOMISASI PESANAN
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {selectedProduct.servingsLabel || selectedProduct.sizeLabel}
                  </span>
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600, marginTop: 2 }}>
                  {selectedProduct.name}
                </h2>
              </div>

              {/* Innovative Feature: Live Visual Cake Preview */}
              <LiveCakePreview
                product={selectedProduct}
                flavorObj={flavorObj}
                shape={shape}
                cakeText={cakeText}
                complexity={complexity}
                candleCount={selectedAddons.includes('add-candle') ? candleQty : 0}
              />

              {/* Rasa / Topping */}
              <div className="field">
                <label htmlFor="custom-flavor-select">
                  {selectedProduct.category === 'Mentai Cake' ? 'Pilih Topping *' : 'Pilih Rasa *'}
                </label>
                <select
                  id="custom-flavor-select"
                  className="select"
                  value={flavorId}
                  onChange={(e) => setFlavorId(e.target.value)}
                >
                  {flavorOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.name}
                      {selectedProduct.category === 'Mentai Cake' && opt.isChicken && selectedProduct.chickenExtra
                        ? ` (+${formatRupiah(selectedProduct.chickenExtra)})`
                        : ''}
                    </option>
                  ))}
                </select>
                {flavorObj?.desc && <span className="field-hint">{flavorObj.desc}</span>}
              </div>

              {/* Bentuk (Khusus Custom Cake) */}
              {selectedProduct.category === 'Cake' && (
                <div>
                  <span className="cv-filter-label">Bentuk Kue *</span>
                  <div className="grid-2" style={{ marginTop: 6 }}>
                    {CAKE_SHAPES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className={`cv-mode-card ${shape === s.name ? 'is-active' : ''}`}
                        onClick={() => setShape(s.name)}
                      >
                        <strong>{s.name}</strong>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 4 Tingkat Kerumitan Desain */}
              <div>
                <span className="cv-filter-label">Tingkat Kerumitan Desain *</span>
                <div className="cv-design-grid" style={{ marginTop: 6 }}>
                  {DESIGN_COMPLEXITY_TIERS.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      className={`cv-design-card ${complexity.id === tier.id ? 'is-active' : ''}`}
                      onClick={() => setComplexity(tier)}
                    >
                      <div className="row-between" style={{ gap: 6 }}>
                        <strong>{tier.title}</strong>
                        <span style={{ color: 'var(--primary)', fontWeight: 700, fontSize: 12 }}>{tier.feeLabel}</span>
                      </div>
                      <span style={{ fontSize: 11.5, color: 'var(--cocoa-soft)', marginTop: 2 }}>{tier.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Request Tulisan / Karakter */}
              <div className="field">
                <label htmlFor="custom-cake-text">Request Tulisan / Karakter di Kue</label>
                <input
                  id="custom-cake-text"
                  className="input"
                  placeholder="Contoh: Happy Birthday Nabila!"
                  value={cakeText}
                  onChange={(e) => setCakeText(e.target.value)}
                />
              </div>

              {/* Add-ons */}
              <div>
                <span className="cv-filter-label">Add-ons (Opsional)</span>
                <div className="cv-chip-row" style={{ marginTop: 6 }}>
                  {ADDON_OPTIONS.map((addon) => {
                    const active = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        className={`cv-cat-tab ${active ? 'is-active' : ''}`}
                        onClick={() => toggleAddon(addon.id)}
                      >
                        {addon.short}
                      </button>
                    );
                  })}
                </div>
                {selectedAddons.includes('add-candle') && (
                  <div className="row-between" style={{ marginTop: 8, fontSize: 12.5 }}>
                    <span style={{ color: 'var(--cocoa-soft)' }}>Jumlah Lilin (Rp 2.000/pcs)</span>
                    <div className="cv-qty-stepper">
                      <button type="button" onClick={() => setCandleQty((n) => Math.max(1, n - 1))} aria-label="Kurangi lilin">
                        <Minus size={13} aria-hidden="true" />
                      </button>
                      <span>{candleQty}</span>
                      <button type="button" onClick={() => setCandleQty((n) => Math.min(20, n + 1))} aria-label="Tambah lilin">
                        <Plus size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Direct Reference Photo Upload */}
              <div className="field">
                <div className="row-between">
                  <label htmlFor="custom-ref-upload">
                    <ImagePlus size={13} style={{ verticalAlign: -2 }} aria-hidden="true" /> Unggah Foto Referensi Desain (Opsional)
                  </label>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ padding: '2px 6px', minHeight: 28, fontSize: 11.5 }}
                    onClick={() => setShowInspiration((v) => !v)}
                  >
                    <Sparkles size={12} aria-hidden="true" /> {showInspiration ? 'Tutup Galeri' : 'Pilih dari Galeri'}
                  </button>
                </div>
                <input
                  id="custom-ref-upload"
                  type="file"
                  accept="image/*"
                  className="input"
                  onChange={handleReferenceFile}
                />
                {showInspiration && (
                  <div className="cv-ref-picker">
                    {GALLERY_SHOWCASE.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        className={`cv-ref-thumb ${referenceImageUrl === g.imageUrl ? 'is-active' : ''}`}
                        onClick={() => {
                          setReferenceImageUrl(g.imageUrl);
                          setReferenceImageName(g.title);
                        }}
                      >
                        <img src={g.imageUrl} alt={g.title} />
                        <span>{g.title}</span>
                      </button>
                    ))}
                  </div>
                )}
                {referenceImageUrl && (
                  <div className="row-between" style={{ marginTop: 6, fontSize: 12, color: 'var(--success-text)' }}>
                    <span>Referensi terpilih: {referenceImageName}</span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ minHeight: 26, padding: '2px 6px' }}
                      onClick={() => {
                        setReferenceImageUrl('');
                        setReferenceImageName('');
                      }}
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </div>

              {/* Quantity & Total */}
              <div className="cv-custom-summary">
                <div className="row-between">
                  <span style={{ fontSize: 13, fontWeight: 600 }}>Jumlah Pesanan</span>
                  <div className="cv-qty-stepper">
                    <button type="button" onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label="Kurangi jumlah kue">
                      <Minus size={14} aria-hidden="true" />
                    </button>
                    <span>{qty}</span>
                    <button type="button" onClick={() => setQty((n) => Math.min(10, n + 1))} aria-label="Tambah jumlah kue">
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="row-between" style={{ marginTop: 10 }}>
                  <span style={{ fontSize: 13, color: 'var(--cocoa-soft)' }}>Estimasi Subtotal</span>
                  <strong style={{ fontSize: 20, fontFamily: 'var(--font-serif)', color: 'var(--primary)' }}>
                    {formatRupiah(totalLinePrice)}
                  </strong>
                </div>
              </div>

              {addedToast && (
                <div className="cv-cart-toast" role="status">
                  <span>{addedToast}</span>
                  {onOpenCart && (
                    <button type="button" className="btn btn-sm btn-primary" onClick={onOpenCart}>
                      Lihat Keranjang ({cartCount})
                    </button>
                  )}
                </div>
              )}

              <div className="stack-sm">
                <Button
                  type="button"
                  variant="primary"
                  style={{ width: '100%', minHeight: 46 }}
                  onClick={handleAddClick}
                >
                  <ShoppingCart size={16} aria-hidden="true" />
                  <span>+ Tambah ke Keranjang · {formatRupiah(totalLinePrice)}</span>
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  style={{ width: '100%', minHeight: 44 }}
                  onClick={handleDirectCheckout}
                >
                  <span>Pesan Langsung ke Checkout</span>
                </Button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

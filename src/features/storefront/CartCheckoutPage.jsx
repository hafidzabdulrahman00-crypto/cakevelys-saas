import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Car,
  Check,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  QrCode,
  ShoppingCart,
  Tag,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AlertBanner, Button, Card, EmptyState, formatDateId, formatRupiah } from '../../components/ui';
import {
  CAKEVELYS_LIVE_INFO,
  PROMO_VOUCHERS,
  SEMARANG_KECAMATAN,
  TERMS_RULES,
  TIME_SLOTS,
  calculateSemarangOngkir,
} from '../../data/cakevelysContent';

function validateWhatsAppPhone(rawValue, { requireFilled = false } = {}) {
  if (rawValue.length > 0 && !/^\d+$/.test(rawValue)) {
    return 'Isi nomor WhatsApp dengan angka 0 sampai 9 saja, tanpa spasi atau tanda baca.';
  }
  if (requireFilled && !rawValue.trim()) {
    return 'Tolong isi nomor WhatsApp aktif untuk koordinasi pesanan.';
  }
  if ((requireFilled || rawValue.length > 0) && rawValue.length > 0 && (rawValue.length < 9 || rawValue.length > 15)) {
    return 'Nomor WhatsApp harus terdiri dari 9 sampai 15 digit (misal: 081234567890).';
  }
  return '';
}

function getOffsetIso(daysFromToday) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function CartCheckoutPage({
  cartItems = [],
  customerAccount = null,
  onOpenAccount,
  onUpdateQty,
  onRemoveItem,
  onBrowseCatalog,
  onOrderCreated,
}) {
  const { currentTenant, getDailyLoad, createCustomerOrder } = useStore();
  const phoneInputRef = useRef(null);

  const today = useMemo(() => getOffsetIso(0), []);
  const tomorrow = useMemo(() => getOffsetIso(1), []);
  const upcomingDays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const iso = getOffsetIso(i + 1);
        const dateObj = new Date(`${iso}T00:00:00`);
        const weekday = dateObj.toLocaleDateString('id-ID', { weekday: 'short' });
        const dayNum = dateObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
        return { iso, weekday, dayNum, isTomorrow: i === 0 };
      }),
    []
  );

  const [deliveryDate, setDeliveryDate] = useState(tomorrow);
  const [deliveryTime, setDeliveryTime] = useState('13:00');
  const [deliveryMode, setDeliveryMode] = useState('pickup'); // 'pickup' | 'delivery'
  const [kecamatanId, setKecamatanId] = useState(SEMARANG_KECAMATAN[0].id);
  const [vehicleType, setVehicleType] = useState('motor'); // 'motor' | 'car'
  const [deliveryAddress, setDeliveryAddress] = useState('');

  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherError, setVoucherError] = useState('');

  const [customerName, setCustomerName] = useState(customerAccount?.name || '');
  const [customerPhone, setCustomerPhone] = useState(customerAccount?.phone || '');
  const [phoneTouched, setPhoneTouched] = useState(false);

  useEffect(() => {
    if (customerAccount?.name) {
      setCustomerName((prev) => prev || customerAccount.name);
    }
    if (customerAccount?.phone) {
      setCustomerPhone((prev) => prev || customerAccount.phone);
    }
  }, [customerAccount]);
  const [customerInstagram, setCustomerInstagram] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');

  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showFullTerms, setShowFullTerms] = useState(false);
  const [formError, setFormError] = useState('');

  const anyNeedsCar = useMemo(() => cartItems.some((item) => Boolean(item.needsCar)), [cartItems]);
  const selectedKecamatan = useMemo(
    () => SEMARANG_KECAMATAN.find((k) => k.id === kecamatanId) || SEMARANG_KECAMATAN[0],
    [kecamatanId]
  );

  const effectiveVehicle = anyNeedsCar ? 'car' : vehicleType;
  const deliveryFee = useMemo(() => {
    if (deliveryMode !== 'delivery') return 0;
    return calculateSemarangOngkir(selectedKecamatan.km, effectiveVehicle) || 0;
  }, [deliveryMode, selectedKecamatan.km, effectiveVehicle]);

  const totals = useMemo(() => {
    let basePrice = 0;
    let designFee = 0;
    let addonsFee = 0;
    let totalQty = 0;

    cartItems.forEach((item) => {
      const qty = Math.max(1, Number(item.qty) || 1);
      totalQty += qty;
      basePrice += (Number(item.unitBasePrice) || 0) * qty;
      designFee += (Number(item.unitDesignFee) || 0) * qty;
      addonsFee += (Number(item.unitAddonsFee) || 0) * qty;
    });

    const productSubtotal = basePrice + designFee + addonsFee;
    const discountAmount = appliedVoucher
      ? Math.round((productSubtotal * appliedVoucher.percent) / 100)
      : 0;
    const total = Math.max(0, productSubtotal + deliveryFee - discountAmount);

    return {
      totalQty,
      basePrice,
      designFee,
      addonsFee,
      productSubtotal,
      deliveryFee,
      discountAmount,
      total,
    };
  }, [cartItems, deliveryFee, appliedVoucher]);

  const dailyLoad = getDailyLoad(deliveryDate);
  const phoneError = validateWhatsAppPhone(customerPhone, { requireFilled: phoneTouched });

  const tenantVouchers = useMemo(
    () => (Array.isArray(currentTenant.vouchers) ? currentTenant.vouchers : []),
    [currentTenant.vouchers]
  );

  const activeAvailableVouchers = useMemo(
    () =>
      tenantVouchers.filter(
        (v) => v.active && (Number(v.usedCount) || 0) < (Number(v.maxQuota) || 1)
      ),
    [tenantVouchers]
  );

  useEffect(() => {
    if (!appliedVoucher) return;
    const latest = tenantVouchers.find(
      (v) => String(v.code || '').toUpperCase() === String(appliedVoucher.code || '').toUpperCase()
    );
    if (!latest || !latest.active || (Number(latest.usedCount) || 0) >= (Number(latest.maxQuota) || 1)) {
      setAppliedVoucher(null);
      setVoucherError(`Kode voucher "${appliedVoucher.code}" sudah tidak aktif atau kuotanya habis.`);
    }
  }, [tenantVouchers, appliedVoucher]);

  const applyVoucherCode = (rawCode) => {
    setVoucherError('');
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) {
      setVoucherError('Masukkan kode voucher terlebih dahulu.');
      return;
    }
    const found = tenantVouchers.find((v) => String(v.code || '').toUpperCase() === code);
    if (!found) {
      setAppliedVoucher(null);
      setVoucherError(`Kode voucher "${code}" tidak ditemukan.`);
      return;
    }
    if (!found.active) {
      setAppliedVoucher(null);
      setVoucherError(`Kode voucher "${code}" sedang tidak aktif.`);
      return;
    }
    const used = Number(found.usedCount) || 0;
    const maxQ = Number(found.maxQuota) || 1;
    if (used >= maxQ) {
      setAppliedVoucher(null);
      setVoucherError(`Kuota voucher "${code}" sudah habis (${maxQ}/${maxQ}).`);
      return;
    }
    setVoucherInput(found.code);
    setAppliedVoucher(found);
  };

  const handleApplyVoucher = () => applyVoucherCode(voucherInput);

  const handleSubmitCheckout = (e) => {
    e.preventDefault();
    setFormError('');

    if (cartItems.length === 0) {
      setFormError('Keranjang masih kosong. Pilih minimal satu produk dari katalog.');
      return;
    }
    if (dailyLoad.isFull) {
      setFormError(`Kuota produksi tanggal ${formatDateId(deliveryDate)} sudah penuh. Pilih tanggal lain yang tersedia.`);
      return;
    }
    if (!customerName.trim()) {
      setFormError('Tolong isi nama lengkap pemesan.');
      return;
    }
    const finalPhoneError = validateWhatsAppPhone(customerPhone, { requireFilled: true });
    if (finalPhoneError) {
      setPhoneTouched(true);
      setFormError(finalPhoneError);
      phoneInputRef.current?.focus();
      return;
    }
    if (deliveryMode === 'delivery' && !deliveryAddress.trim()) {
      setFormError('Tolong lengkapi alamat pengiriman di Kota Semarang.');
      return;
    }
    if (!agreedToTerms) {
      setFormError('Tolong centang persetujuan ketentuan pemesanan sebelum melanjutkan ke QRIS.');
      return;
    }

    const deliveryMethodLabel =
      deliveryMode === 'pickup'
        ? 'Self Pick-up (Gedawang, Banyumanik)'
        : `${effectiveVehicle === 'car' ? 'Ojol Mobil' : 'Ojol Motor'} · Kec. ${selectedKecamatan.name} (±${selectedKecamatan.km} km)`;

    const normalizedItems = cartItems.map((item) => ({
      productId: item.productId,
      category: item.category,
      name: item.name,
      qty: Number(item.qty) || 1,
      size: item.sizeLabel || 'Standar',
      flavor: item.flavorName || 'Standar',
      shape: item.shape || '',
      complexity: item.complexityId || 'minimalis',
      complexityLabel: item.complexityTitle || 'Minimalis',
      inscription: item.cakeText || '',
      cakeText: item.cakeText || '',
      addonsNote: item.addonsSummary || 'Pisau kue & kartu ucapan gratis',
      estimatedHours: (Number(item.estimatedHours) || 2) * (Number(item.qty) || 1),
    }));

    const firstReferenceImage = cartItems.find((i) => i.referenceImageUrl)?.referenceImageUrl || '';
    const deadlineDate = new Date(Date.now() + (currentTenant.paymentDeadlineHours || 6) * 60 * 60 * 1000);
    const paymentDeadline = deadlineDate.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    const created = createCustomerOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerInstagram: customerInstagram.trim() || '-',
      customerNotes: customerNotes.trim(),
      deliveryDate,
      deliveryTime,
      deliveryMethod: deliveryMethodLabel,
      deliveryAddress:
        deliveryMode === 'delivery'
          ? `${deliveryAddress.trim()} (Kec. ${selectedKecamatan.name}, Kota Semarang)`
          : '',
      referenceImageUrl: firstReferenceImage,
      paymentDeadline,
      items: normalizedItems,
      pricing: {
        basePrice: totals.basePrice,
        designFee: totals.designFee,
        addonsFee: totals.addonsFee,
        deliveryFee: totals.deliveryFee,
        discountAmount: totals.discountAmount,
        voucherCode: appliedVoucher?.code || '',
        total: totals.total,
      },
    });

    onOrderCreated?.(created);
  };

  if (cartItems.length === 0) {
    return (
      <div className="cv-container cv-subpage" id="keranjang-checkout">
        <div className="cv-subpage-header">
          <span className="cv-section-kicker">KERANJANG BELANJA</span>
          <h1 className="cv-section-h2" style={{ marginTop: 6 }}>
            Keranjang pesananmu masih kosong
          </h1>
          <p className="cv-section-sub">
            Pilih Custom Cake, Custom Cookie, atau Mentai Cake di katalog, atur rasa serta tulisan kuemu, lalu checkout lewat QRIS nominal pas.
          </p>
        </div>

        <Card title="Belum ada menu di keranjang">
          <EmptyState
            title="Yuk pilih kue untuk momen spesialmu"
            description="Kamu bisa menambahkan lebih dari satu menu ke keranjang dan memakai kode voucher CAKEVELYS10 untuk diskon 10%."
            action={
              <Button variant="primary" onClick={onBrowseCatalog}>
                <ShoppingCart size={16} aria-hidden="true" />
                <span>Mulai Pilih Kue di Katalog</span>
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="cv-container cv-subpage" id="keranjang-checkout">
      <div className="row-between" style={{ gap: 12, flexWrap: 'wrap', marginBottom: 22 }}>
        <div>
          <span className="cv-section-kicker">KERANJANG &amp; CHECKOUT</span>
          <h1 className="cv-section-h2" style={{ marginTop: 4 }}>
            Selesaikan pesanan ({totals.totalQty} item) via QRIS Pas
          </h1>
        </div>
        <Button type="button" variant="secondary" onClick={onBrowseCatalog}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Tambah Menu Lain</span>
        </Button>
      </div>

      <form onSubmit={handleSubmitCheckout} className="cv-cart-layout">
        {/* Left: Cart Items + Slot Calendar + Delivery */}
        <div className="stack-md">
          <Card
            title={`Daftar Menu di Keranjang (${cartItems.length})`}
            subtitle="Periksa kembali varian, tulisan kue, dan jumlah sebelum pembayaran QRIS."
          >
            <div className="stack-sm">
              {cartItems.map((item) => {
                const lineTotal =
                  ((Number(item.unitBasePrice) || 0) +
                    (Number(item.unitDesignFee) || 0) +
                    (Number(item.unitAddonsFee) || 0)) *
                  (Number(item.qty) || 1);

                return (
                  <div key={item.cartId} className="cv-cart-item-card">
                    <img
                      src={item.imageUrl || '/images/live/cake-14cm.jpeg'}
                      alt={item.name}
                      className="cv-cart-thumb"
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="row-between" style={{ gap: 8, alignItems: 'flex-start' }}>
                        <div>
                          <strong style={{ fontSize: 15, color: 'var(--text-main)' }}>{item.name}</strong>
                          <div style={{ fontSize: 12.5, color: 'var(--cocoa-soft)', marginTop: 2 }}>
                            {item.flavorName}
                            {item.shape ? ` · ${item.shape}` : ''} · Desain {item.complexityTitle}
                          </div>
                        </div>
                        <strong style={{ fontSize: 15, color: 'var(--primary)', whiteSpace: 'nowrap' }}>
                          {formatRupiah(lineTotal)}
                        </strong>
                      </div>

                      {item.cakeText && (
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                          Tulisan: &ldquo;{item.cakeText}&rdquo;
                        </div>
                      )}
                      {item.addonsSummary && (
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          Add-ons: {item.addonsSummary}
                        </div>
                      )}
                      {item.needsCar && (
                        <div style={{ fontSize: 11.5, color: 'var(--warning-text)', fontWeight: 600, marginTop: 4 }}>
                          Disarankan pengiriman mobil atau self pick-up.
                        </div>
                      )}

                      <div className="row-between" style={{ marginTop: 10, gap: 8 }}>
                        <div className="cv-qty-stepper">
                          <button
                            type="button"
                            aria-label={`Kurangi jumlah ${item.name}`}
                            onClick={() => onUpdateQty(item.cartId, Math.max(1, (Number(item.qty) || 1) - 1))}
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span>{item.qty}</span>
                          <button
                            type="button"
                            aria-label={`Tambah jumlah ${item.name}`}
                            onClick={() => onUpdateQty(item.cartId, (Number(item.qty) || 1) + 1)}
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--danger-text)' }}
                          onClick={() => onRemoveItem(item.cartId)}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Live 7-Day Kitchen Slot Calendar Strip */}
          <Card
            title="Jadwal Ambil / Kirim & Slot Dapur Live"
            subtitle="Pemesanan maksimal H-1. Pilih tanggal yang kuota dapurnya masih tersedia."
          >
            <div className="stack-md">
              <div className="cv-slot-strip" role="group" aria-label="Pilih tanggal 7 hari ke depan">
                {upcomingDays.map((day) => {
                  const load = getDailyLoad(day.iso);
                  const active = deliveryDate === day.iso;
                  return (
                    <button
                      key={day.iso}
                      type="button"
                      disabled={load.isFull}
                      className={`cv-slot-day ${active ? 'is-active' : ''} ${load.isFull ? 'is-full' : ''}`.trim()}
                      onClick={() => setDeliveryDate(day.iso)}
                    >
                      <span className="cv-slot-wd">{day.isTomorrow ? 'Besok' : day.weekday}</span>
                      <strong>{day.dayNum}</strong>
                      <span className="cv-slot-rem">
                        {load.isFull ? 'Penuh' : `Sisa ${load.remainingSlots}`}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid-2">
                <div className="field">
                  <label htmlFor="cart-delivery-date">
                    <CalendarDays size={13} style={{ verticalAlign: -2 }} aria-hidden="true" /> Atau Pilih Tanggal Lain
                  </label>
                  <input
                    id="cart-delivery-date"
                    type="date"
                    className="input"
                    min={today}
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cart-delivery-time">Jam Ambil / Kirim (WIB)</label>
                  <select
                    id="cart-delivery-time"
                    className="select"
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot} WIB
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div
                style={{
                  fontSize: 12.5,
                  padding: '8px 12px',
                  borderRadius: 8,
                  background: dailyLoad.isFull ? 'var(--danger-bg)' : 'var(--success-bg)',
                  color: dailyLoad.isFull ? 'var(--danger-text)' : 'var(--success-text)',
                  fontWeight: 600,
                }}
              >
                {dailyLoad.isFull
                  ? `Kuota ${formatDateId(deliveryDate)} penuh (${dailyLoad.orderCount}/${dailyLoad.maxOrders} pesanan).`
                  : `Tersedia pada ${formatDateId(deliveryDate)}: sisa ${dailyLoad.remainingSlots} dari ${dailyLoad.maxOrders} kuota harian.`}
              </div>
            </div>
          </Card>

          {/* Delivery / Semarang Ongkir Estimator */}
          <Card
            title="Metode Pengambilan / Pengiriman Kota Semarang"
            subtitle="Self pick-up gratis di Gedawang, Banyumanik atau pengiriman khusus Kota Semarang (maks. 25 km)."
          >
            <div className="stack-md">
              <div className="grid-2">
                <button
                  type="button"
                  className={`cv-mode-card ${deliveryMode === 'pickup' ? 'is-active' : ''}`}
                  onClick={() => setDeliveryMode('pickup')}
                >
                  <strong>Self Pick-up (Gratis)</strong>
                  <span>{currentTenant.pickupAddress || CAKEVELYS_LIVE_INFO.pickupAddress}</span>
                </button>
                <button
                  type="button"
                  className={`cv-mode-card ${deliveryMode === 'delivery' ? 'is-active' : ''}`}
                  onClick={() => setDeliveryMode('delivery')}
                >
                  <strong>Pengiriman Kota Semarang</strong>
                  <span>Estimasi ongkir otomatis per kecamatan &amp; armada</span>
                </button>
              </div>

              {deliveryMode === 'delivery' && (
                <div className="stack-sm">
                  {anyNeedsCar && (
                    <AlertBanner
                      tone="warning"
                      title="Armada Mobil Dipilih Otomatis"
                      description="Keranjangmu berisi Cake 16 cm ke atas atau Mentai Cake 14 cm. Demi keamanan kue selama perjalanan, pengiriman memakai armada mobil."
                    />
                  )}

                  <div className="grid-2">
                    <div className="field">
                      <label htmlFor="cart-kecamatan">Kecamatan Tujuan (Kota Semarang)</label>
                      <select
                        id="cart-kecamatan"
                        className="select"
                        value={kecamatanId}
                        onChange={(e) => setKecamatanId(e.target.value)}
                      >
                        {SEMARANG_KECAMATAN.map((kec) => (
                          <option key={kec.id} value={kec.id}>
                            {kec.name} (±{kec.km} km)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field">
                      <label htmlFor="cart-vehicle">Armada Pengiriman</label>
                      <select
                        id="cart-vehicle"
                        className="select"
                        value={effectiveVehicle}
                        disabled={anyNeedsCar}
                        onChange={(e) => setVehicleType(e.target.value)}
                      >
                        <option value="motor">
                          Ojol Motor ({formatRupiah(calculateSemarangOngkir(selectedKecamatan.km, 'motor'))})
                        </option>
                        <option value="car">
                          Ojol Mobil ({formatRupiah(calculateSemarangOngkir(selectedKecamatan.km, 'car'))})
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="cart-address">Alamat Lengkap &amp; Patokan *</label>
                    <textarea
                      id="cart-address"
                      className="textarea"
                      rows={2}
                      placeholder="Contoh: Jl. Tirto Agung No. 12, dekat gerbang perumahan, penerima a.n. Dinda"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right: Buyer Data, Voucher, Transparent Billing, Submit QRIS */}
        <div className="stack-md cv-cart-summary-col">
          <Card title="Data Pemesan & Kode Voucher" subtitle="Digunakan untuk verifikasi QRIS dan pelacakan privat.">
            <div className="stack-sm">
              {customerAccount && (
                <div className="cv-account-autofill-pill">
                  <span>
                    Terisi otomatis dari Akun <strong>{customerAccount.name}</strong>
                  </span>
                  {onOpenAccount && (
                    <button type="button" className="cv-autofill-link" onClick={onOpenAccount}>
                      Ubah Akun
                    </button>
                  )}
                </div>
              )}

              <div className="field">
                <label htmlFor="cart-customer-name">Nama Lengkap Pemesan *</label>
                <input
                  id="cart-customer-name"
                  className="input"
                  placeholder="Contoh: Nabila Putri"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="cart-customer-phone">Nomor WhatsApp Aktif *</label>
                <input
                  ref={phoneInputRef}
                  id="cart-customer-phone"
                  type="tel"
                  inputMode="numeric"
                  className="input"
                  placeholder="081234567890"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                  onBlur={() => setPhoneTouched(true)}
                />
                {phoneError && <span style={{ fontSize: 12, color: 'var(--danger-text)', marginTop: 4 }}>{phoneError}</span>}
              </div>

              <div className="field">
                <label htmlFor="cart-customer-ig">Username Instagram (Opsional)</label>
                <input
                  id="cart-customer-ig"
                  className="input"
                  placeholder="@username"
                  value={customerInstagram}
                  onChange={(e) => setCustomerInstagram(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="cart-customer-notes">Catatan Tambahan / Alergi (Opsional)</label>
                <input
                  id="cart-customer-notes"
                  className="input"
                  placeholder="Contoh: Kurangi manis, alergi kacang"
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                />
              </div>

              {/* Promo Voucher */}
              <div style={{ borderTop: '1px solid var(--border-soft)', paddingTop: 12, marginTop: 4 }}>
                <label htmlFor="cart-voucher-input" style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
                  <Tag size={13} style={{ verticalAlign: -2 }} aria-hidden="true" /> Kode Voucher Promo
                </label>
                <div className="row-gap">
                  <input
                    id="cart-voucher-input"
                    className="input"
                    style={{ flex: 1, textTransform: 'uppercase' }}
                    placeholder={
                      activeAvailableVouchers[0]
                        ? `Contoh: ${activeAvailableVouchers[0].code}`
                        : 'Masukkan kode voucher'
                    }
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value)}
                  />
                  <Button type="button" variant="secondary" onClick={handleApplyVoucher}>
                    Pakai
                  </Button>
                </div>
                {activeAvailableVouchers.length > 0 && (
                  <div className="cv-active-voucher-chips">
                    {activeAvailableVouchers.map((v) => {
                      const rem = Math.max(0, (Number(v.maxQuota) || 1) - (Number(v.usedCount) || 0));
                      const isApplied = appliedVoucher?.code === v.code;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          className={`cv-voucher-chip ${isApplied ? 'is-applied' : ''}`.trim()}
                          onClick={() => applyVoucherCode(v.code)}
                        >
                          <strong>{v.code}</strong> · -{v.percent}% (sisa {rem})
                        </button>
                      );
                    })}
                  </div>
                )}
                {voucherError && (
                  <p style={{ fontSize: 12, color: 'var(--danger-text)', marginTop: 6 }}>{voucherError}</p>
                )}
                {appliedVoucher && (
                  <p style={{ fontSize: 12, color: 'var(--success-text)', fontWeight: 600, marginTop: 6 }}>
                    <Check size={13} style={{ verticalAlign: -2 }} aria-hidden="true" /> {appliedVoucher.code}: {appliedVoucher.label}
                  </p>
                )}
              </div>
            </div>
          </Card>

          <Card title="Ringkasan Pembayaran QRIS Pas" subtitle="Nominal terkunci otomatis tanpa perlu ketik ulang.">
            <div className="stack-sm" style={{ fontSize: 13.5 }}>
              <div className="row-between">
                <span style={{ color: 'var(--cocoa-soft)' }}>Subtotal Produk ({totals.totalQty} item)</span>
                <span>{formatRupiah(totals.basePrice)}</span>
              </div>
              <div className="row-between">
                <span style={{ color: 'var(--cocoa-soft)' }}>Biaya Kerumitan Desain</span>
                <span>{formatRupiah(totals.designFee)}</span>
              </div>
              <div className="row-between">
                <span style={{ color: 'var(--cocoa-soft)' }}>Add-ons &amp; Lilin</span>
                <span>{formatRupiah(totals.addonsFee)}</span>
              </div>
              <div className="row-between">
                <span style={{ color: 'var(--cocoa-soft)' }}>
                  {deliveryMode === 'pickup' ? 'Self Pick-up' : `Pengiriman (${effectiveVehicle === 'car' ? 'Mobil' : 'Motor'})`}
                </span>
                <span>{formatRupiah(totals.deliveryFee)}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="row-between" style={{ color: 'var(--success-text)', fontWeight: 600 }}>
                  <span>Diskon Voucher ({appliedVoucher?.code})</span>
                  <span>-{formatRupiah(totals.discountAmount)}</span>
                </div>
              )}

              <div
                className="row-between"
                style={{
                  borderTop: '2px solid var(--border-soft)',
                  paddingTop: 12,
                  marginTop: 6,
                  fontSize: 17,
                  fontWeight: 800,
                }}
              >
                <span>Total Bayar QRIS</span>
                <span style={{ color: 'var(--primary)' }}>{formatRupiah(totals.total)}</span>
              </div>

              <div style={{ paddingTop: 10 }}>
                <label className="cv-terms-check">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                  />
                  <span>
                    Saya menyetujui ketentuan pemesanan Cakevelys (pembayaran lunas di muka, handmade, dan ubah jadwal maks. H-1).
                  </span>
                </label>

                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ marginTop: 4, paddingInline: 0 }}
                  onClick={() => setShowFullTerms((v) => !v)}
                >
                  {showFullTerms ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
                  <span>{showFullTerms ? 'Sembunyikan 8 Ketentuan' : 'Lihat 8 Ketentuan Lengkap'}</span>
                </button>

                {showFullTerms && (
                  <ol className="cv-terms-mini">
                    {TERMS_RULES.map((rule, idx) => (
                      <li key={idx}>{rule}</li>
                    ))}
                  </ol>
                )}
              </div>

              {formError && <AlertBanner tone="danger" title="Periksa formulir checkout" description={formError} />}

              <Button
                type="submit"
                variant="primary"
                style={{ width: '100%', minHeight: 48, marginTop: 6 }}
                disabled={dailyLoad.isFull}
              >
                <QrCode size={17} aria-hidden="true" />
                <span>Bayar Sekarang via QRIS Pas · {formatRupiah(totals.total)}</span>
              </Button>
            </div>
          </Card>
        </div>
      </form>
    </div>
  );
}

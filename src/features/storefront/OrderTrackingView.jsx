import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Check, Copy } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  Badge,
  Button,
  Card,
  AlertBanner,
  EmptyState,
  formatRupiah,
  formatDateId,
  PAYMENT_STATUS_META,
  ORDER_STATUS_META,
} from '../../components/ui';

// 6 Tahapan Status Pesanan Sisi Pelanggan
const TRACKING_STAGES = [
  {
    key: 'pending_payment',
    title: 'Menunggu Pembayaran',
    desc: 'Pesanan telah dibuat. Silakan scan QRIS Dinamis dan unggah bukti bayar.',
    icon: '💳',
  },
  {
    key: 'waiting_verification',
    title: 'Verifikasi Pembayaran',
    desc: 'Bukti pembayaran sedang dicek oleh admin toko.',
    icon: '🔍',
  },
  {
    key: 'paid',
    title: 'Lunas & Antrean Produksi',
    desc: 'Pembayaran valid. Bahan baku dialokasikan dan masuk antrean dapur.',
    icon: '📝',
  },
  {
    key: 'in_progress',
    title: 'Sedang Dibuat (Dapur)',
    desc: 'Baker sedang memanggang kue dan menghias pesanan sesuai referensi.',
    icon: '🎂',
  },
  {
    key: 'ready_to_deliver',
    title: 'Siap Dikirim / Diambil',
    desc: 'Kue sudah lolos quality check dan siap diambil/diantar kurir.',
    icon: '🛵',
  },
  {
    key: 'completed',
    title: 'Pesanan Selesai',
    desc: 'Kue telah diterima dengan baik. Terima kasih telah memesan!',
    icon: '🎉',
  },
];

function formatIgDisplay(ig) {
  const clean = String(ig || '').trim();
  if (!clean || clean === '-') return '';
  return ` (${clean.startsWith('@') ? clean : `@${clean}`})`;
}

export default function OrderTrackingView({ initialOrderCode = '', onPayOrder }) {
  const { currentTenant, orders, trackOrderByCode } = useStore();

  const [inputCode, setInputCode] = useState(initialOrderCode || '');
  const [searchedCode, setSearchedCode] = useState(initialOrderCode || '');
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyCode = async (code) => {
    if (!code) return;
    try {
      await navigator.clipboard?.writeText(code);
      setCopiedCode(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(false);
    }
  };

  // Perbarui saat initialOrderCode berganti (misal navigasi dari halaman pembayaran)
  useEffect(() => {
    if (initialOrderCode) {
      setInputCode(initialOrderCode);
      setSearchedCode(initialOrderCode);
    }
  }, [initialOrderCode]);

  // Cari pesanan berdasarkan searchCode
  const trackedOrder = useMemo(() => {
    if (!searchedCode) return null;
    return trackOrderByCode(searchedCode);
  }, [searchedCode, trackOrderByCode, orders]);

  // Daftar pesanan toko saat ini untuk demo quick search
  const recentStoreOrders = useMemo(() => {
    return orders.filter((o) => o.businessId === currentTenant.id).slice(0, 5);
  }, [orders, currentTenant]);

  const handleSearch = (e) => {
    e?.preventDefault();
    setSearchedCode(inputCode.trim().toUpperCase());
  };

  const handleSelectQuickCode = (code) => {
    setInputCode(code);
    setSearchedCode(code);
  };

  // Menentukan indeks progres saat ini di linimasa
  const currentStageIndex = useMemo(() => {
    if (!trackedOrder) return 0;

    if (trackedOrder.orderStatus === 'completed') return 5;
    if (trackedOrder.orderStatus === 'ready_to_deliver') return 4;
    if (trackedOrder.orderStatus === 'in_progress') return 3;

    // Belum masuk progress produksi dapur:
    if (trackedOrder.paymentStatus === 'paid') return 2;
    if (trackedOrder.paymentStatus === 'waiting_verification') return 1;
    return 0; // pending_payment
  }, [trackedOrder]);

  // Cek apakah pesanan masih memenuhi syarat reschedule (Maks H-1)
  const rescheduleEligibility = useMemo(() => {
    if (!trackedOrder) return { eligible: false, reason: '' };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deliveryD = new Date(trackedOrder.deliveryDate);
    deliveryD.setHours(0, 0, 0, 0);

    const diffDays = Math.round((deliveryD - today) / (1000 * 60 * 60 * 24));

    if (trackedOrder.orderStatus === 'completed') {
      return { eligible: false, reason: 'Pesanan sudah berstatus selesai.' };
    }
    if (trackedOrder.orderStatus === 'ready_to_deliver' || trackedOrder.orderStatus === 'in_progress') {
      return { eligible: false, reason: 'Kue sedang / sudah selesai diproduksi di dapur.' };
    }
    if (diffDays <= 0) {
      return {
        eligible: false,
        reason: 'Hari pengiriman adalah hari ini. Perubahan jadwal hanya dilayani paling lambat satu hari sebelum pengiriman.',
      };
    }
    if (diffDays < 1) {
      return {
        eligible: false,
        reason: 'Batas waktu perubahan jadwal satu hari sebelum pengiriman telah terlewati.',
      };
    }

    return {
      eligible: true,
      reason: `Memenuhi syarat (${diffDays} hari sebelum pengiriman). Tolong segera hubungi admin lewat WhatsApp untuk konfirmasi tanggal baru.`,
    };
  }, [trackedOrder]);

  const paymentMeta = trackedOrder ? PAYMENT_STATUS_META[trackedOrder.paymentStatus] : null;
  const orderMeta = trackedOrder ? ORDER_STATUS_META[trackedOrder.orderStatus] : null;

  return (
    <div className="stack-md">
      {/* Box Pencarian Kode Pesanan */}
      <Card
        title="Lacak Status Pesanan Anda"
        subtitle={`Masukkan kode pesanan Anda (contoh: ${recentStoreOrders[0]?.orderCode || 'CV-2026-001'})`}
      >
        <form onSubmit={handleSearch} className="tracking-search-form">
          <input
            type="text"
            className="input"
            style={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: 1 }}
            placeholder="Ketik kode pesanan (misal: CV-2026-001)"
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
          />
          <Button type="submit" variant="primary">
            🔍 Lacak Pesanan
          </Button>
        </form>

        {/* Demo Quick Search Chips */}
        {recentStoreOrders.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginRight: 8 }}>
              Contoh kode pesanan aktif di {currentTenant.name}:
            </span>
            <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
              {recentStoreOrders.map((ord) => (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => handleSelectQuickCode(ord.orderCode)}
                  className={`tracking-quick-chip ${searchedCode === ord.orderCode ? 'is-active' : ''}`}
                >
                  {ord.orderCode} ({ord.customerName})
                </button>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Hasil Pelacakan */}
      {!searchedCode ? (
        <EmptyState
          title="Masukkan Kode Pesanan untuk Memulai Pelacakan"
          description="Kode pesanan didapatkan setelah Anda menyelesaikan formulir pemesanan kue custom Cakevelys."
        />
      ) : !trackedOrder ? (
        <EmptyState
          title={`Pesanan dengan kode "${searchedCode}" tidak ditemukan`}
          description="Periksa kembali kode pesanan Anda atau coba klik salah satu contoh kode di atas."
        />
      ) : (
        <div key={trackedOrder.orderCode} className="stack-md tracking-result-stage">
          {/* Header Ringkasan Pesanan & Badges */}
          <div
            style={{
              padding: '16px 20px',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 14,
              border: '1px solid var(--border-soft)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
              <div>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Kode Pesanan Resmi</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 2 }}>
                  <h2 style={{ fontSize: 22, margin: 0, color: 'var(--primary)', letterSpacing: 0.5 }}>
                    {trackedOrder.orderCode}
                  </h2>
                  <button
                    type="button"
                    className={`copy-code-btn ${copiedCode ? 'is-copied' : ''}`.trim()}
                    onClick={() => handleCopyCode(trackedOrder.orderCode)}
                  >
                    {copiedCode ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                    <span>{copiedCode ? 'Kode tersalin' : 'Salin kode'}</span>
                  </button>
                </div>
                <div style={{ fontSize: 12, color: 'var(--cocoa-soft)', marginTop: 2 }}>
                  Dibuat pada: {trackedOrder.createdAt || 'Hari ini'} · Toko: {currentTenant.name}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {trackedOrder.isSameDay && <Badge tone="warning">⚡ Same-Day Order</Badge>}
                <Badge tone={paymentMeta?.tone || 'neutral'}>
                  💳 {paymentMeta?.label || trackedOrder.paymentStatus}
                </Badge>
                <Badge tone={orderMeta?.tone || 'neutral'}>
                  📦 {orderMeta?.label || trackedOrder.orderStatus}
                </Badge>
              </div>
            </div>
          </div>

          {/* Alert Status Khusus jika Belum Bayar */}
          {trackedOrder.paymentStatus === 'pending_payment' && (
            <AlertBanner
              tone="warning"
              title="Pesanan Menunggu Pembayaran"
              description="Kue belum masuk antrean produksi dapur sampai pembayaran selesai diverifikasi. Klik tombol di bawah untuk bayar via QRIS."
              action={
                <Button variant="primary" onClick={() => onPayOrder?.(trackedOrder)}>
                  Bayar Sekarang via QRIS Dinamis →
                </Button>
              }
            />
          )}

          {/* Alert Khusus jika Menunggu Verifikasi */}
          {trackedOrder.paymentStatus === 'waiting_verification' && (
            <AlertBanner
              tone="info"
              title="Bukti Pembayaran Sedang Diverifikasi Admin"
              description={`Bukti "${trackedOrder.paymentProofName}" sedang dicocokkan dengan mutasi rekening toko. Segera hubungi WhatsApp jika butuh konfirmasi cepat.`}
            />
          )}

          {/* Linimasa / Visual Progress Stepper 6 Tahap */}
          <Card title="Status Progres Pengerjaan & Pengiriman" subtitle="Pantau setiap tahap pesanan Anda secara langsung.">
            <div className="tracking-progress-meta">
              <span>Tahap {currentStageIndex + 1} dari {TRACKING_STAGES.length}</span>
              <strong>{TRACKING_STAGES[currentStageIndex]?.title}</strong>
            </div>
            <div className="tracking-progress-rail" aria-hidden="true">
              <div
                className="tracking-progress-fill"
                style={{ '--track-progress': (currentStageIndex / (TRACKING_STAGES.length - 1)).toFixed(4) }}
              />
            </div>

            <div style={{ padding: '10px 0' }}>
              <div className="tracking-stages-grid">
                {TRACKING_STAGES.map((stage, idx) => {
                  const isPassed = idx < currentStageIndex;
                  const isCurrent = idx === currentStageIndex;

                  let borderCol = 'var(--border-soft)';
                  let bgCol = 'var(--bg-canvas)';
                  let iconBg = '#eee';
                  let textColor = 'var(--text-muted)';

                  if (isPassed) {
                    borderCol = '#2d6a4f';
                    bgCol = 'rgba(45, 106, 79, 0.05)';
                    iconBg = '#2d6a4f';
                    textColor = 'var(--cocoa)';
                  } else if (isCurrent) {
                    borderCol = 'var(--primary)';
                    bgCol = 'rgba(181, 72, 93, 0.08)';
                    iconBg = 'var(--primary)';
                    textColor = 'var(--primary)';
                  }

                  return (
                    <div
                      key={stage.key}
                      className={`tracking-stage-card ${isPassed ? 'is-passed' : ''} ${isCurrent ? 'is-current' : ''}`}
                      style={{
                        borderColor: borderCol,
                        backgroundColor: bgCol,
                        '--stage-idx': idx,
                      }}
                    >
                      <div
                        className="tracking-stage-icon"
                        style={{
                          backgroundColor: isPassed || isCurrent ? iconBg : '#e2d9cf',
                          color: isPassed || isCurrent ? '#ffffff' : '#8c7e74',
                        }}
                      >
                        {isPassed ? '✓' : stage.icon}
                      </div>

                      <div className="tracking-stage-copy">
                        <div className="tracking-stage-title" style={{ color: textColor }}>
                          {stage.title}
                        </div>
                        <div className="tracking-stage-desc">
                          {isCurrent ? (
                            <span className="tracking-live-pill">
                              <span className="tracking-live-dot" aria-hidden="true" />
                              Sedang Berjalan
                            </span>
                          ) : (
                            stage.desc
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>

          {/* Grid Informasi Rinci Pesanan & Edukasi Pelanggan */}
          <div className="grid-2" style={{ alignItems: 'start' }}>
            {/* Kolom Kiri: Detail Desain & Produk */}
            <Card title="Detail Desain & Personalisasi Kue">
              <div className="stack-sm" style={{ fontSize: 13 }}>
                <div className="row-between">
                  <span style={{ color: 'var(--text-muted)' }}>Pemesan:</span>
                  <span style={{ fontWeight: 600 }}>
                    {trackedOrder.customerName}{formatIgDisplay(trackedOrder.customerInstagram)}
                  </span>
                </div>
                <div className="row-between">
                  <span style={{ color: 'var(--text-muted)' }}>Produk Pesanan:</span>
                  <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                    {trackedOrder.items?.[0]?.name || 'Custom Cake'}
                  </span>
                </div>
                <div className="row-between">
                  <span style={{ color: 'var(--text-muted)' }}>Varian Rasa:</span>
                  <span>{trackedOrder.items?.[0]?.flavor || 'Standar'}</span>
                </div>
                <div className="row-between">
                  <span style={{ color: 'var(--text-muted)' }}>Ukuran Kue:</span>
                  <span>{trackedOrder.items?.[0]?.size || 'Standar'}</span>
                </div>
                <div className="row-between">
                  <span style={{ color: 'var(--text-muted)' }}>Tingkat Kerumitan:</span>
                  <Badge tone="info">{trackedOrder.items?.[0]?.complexity || 'Standar'}</Badge>
                </div>

                {/* Tulisan di Atas Kue */}
                <div style={{ marginTop: 6 }}>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: 12 }}>
                    Tulisan pada Kue atau Cookie:
                  </span>
                  <div
                    style={{
                      marginTop: 4,
                      padding: '10px 14px',
                      borderRadius: 8,
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px dashed var(--border-soft)',
                      fontStyle: 'italic',
                      fontWeight: 700,
                      color: 'var(--cocoa)',
                    }}
                  >
                    &ldquo;{trackedOrder.items?.[0]?.cakeText || 'Tanpa tulisan'}&rdquo;
                  </div>
                </div>

                {/* Add-ons */}
                <div style={{ marginTop: 6 }}>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: 12 }}>
                    Add-ons Tambahan:
                  </span>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                    {(trackedOrder.items?.[0]?.addons || []).length > 0 ? (
                      trackedOrder.items[0].addons.map((add, idx) => (
                        <span
                          key={idx}
                          style={{
                            padding: '3px 8px',
                            borderRadius: 6,
                            backgroundColor: 'rgba(181, 72, 93, 0.08)',
                            color: 'var(--primary)',
                            fontSize: 11,
                            fontWeight: 600,
                          }}
                        >
                          + {add}
                        </span>
                      ))
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Tidak ada add-ons</span>
                    )}
                  </div>
                </div>

                {/* Foto Referensi Desain */}
                {trackedOrder.referenceImageUrl && (
                  <div style={{ marginTop: 10 }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: 12, marginBottom: 6 }}>
                      Referensi Desain yang Diunggah:
                    </span>
                    <img
                      src={trackedOrder.referenceImageUrl}
                      alt="Referensi Desain Pelanggan"
                      className="tracking-ref-frame"
                      decoding="async"
                    />
                  </div>
                )}
              </div>
            </Card>

            {/* Kolom Kanan: Jadwal, Rincian Biaya, & Ketentuan Reschedule */}
            <div className="stack-md">
              {/* Jadwal Pengiriman */}
              <Card title="Jadwal & Pengiriman">
                <div className="stack-sm" style={{ fontSize: 13 }}>
                  <div className="row-between">
                    <span style={{ color: 'var(--text-muted)' }}>Tanggal Pengiriman:</span>
                    <span style={{ fontWeight: 700 }}>{formatDateId(trackedOrder.deliveryDate)}</span>
                  </div>
                  <div className="row-between">
                    <span style={{ color: 'var(--text-muted)' }}>Estimasi Jam Pengantaran:</span>
                    <span style={{ fontWeight: 600 }}>{trackedOrder.deliveryTime || '13:00'} WIB</span>
                  </div>
                  <div className="row-between">
                    <span style={{ color: 'var(--text-muted)' }}>Metode Kirim:</span>
                    <Badge tone="neutral">{trackedOrder.deliveryMethod}</Badge>
                  </div>
                  {trackedOrder.deliveryAddress ? (
                    <div style={{ paddingTop: 8, borderTop: '1px solid var(--border-soft)' }}>
                      <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>Alamat pengiriman:</div>
                      <div style={{ fontWeight: 600, lineHeight: 1.6 }}>{trackedOrder.deliveryAddress}</div>
                    </div>
                  ) : String(trackedOrder.deliveryMethod || '').toLowerCase().includes('pick') && (
                    <div style={{ paddingTop: 8, borderTop: '1px solid var(--border-soft)' }}>
                      <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>Lokasi Pengambilan (Self Pick Up):</div>
                      <div style={{ fontWeight: 600 }}>📍 {currentTenant.city || 'Banyumanik, Semarang'}</div>
                      {currentTenant.mapsUrl && (
                        <a
                          href={currentTenant.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ display: 'inline-block', marginTop: 4, fontSize: 12, fontWeight: 700, color: 'var(--primary)' }}
                        >
                          Buka Cakevelys di Google Maps ↗
                        </a>
                      )}
                    </div>
                  )}
                  <div className="row-between">
                    <span style={{ color: 'var(--text-muted)' }}>Status Pembayaran:</span>
                    <Badge tone={paymentMeta?.tone || 'neutral'}>{paymentMeta?.label}</Badge>
                  </div>
                  {trackedOrder.paymentProofName && (
                    <div className="row-between">
                      <span style={{ color: 'var(--text-muted)' }}>Bukti Bayar Tersimpan:</span>
                      <span style={{ fontSize: 12, fontFamily: 'monospace' }}>
                        📎 {trackedOrder.paymentProofName}
                      </span>
                    </div>
                  )}
                </div>
              </Card>

              {/* Rincian Harga Transparan */}
              <Card title="Rincian Biaya Transparan">
                <div className="stack-sm" style={{ fontSize: 13 }}>
                  <div className="row-between">
                    <span>Base Cake</span>
                    <span>{formatRupiah(trackedOrder.pricing?.basePrice)}</span>
                  </div>
                  <div className="row-between">
                    <span>Biaya Desain Khusus</span>
                    <span>{formatRupiah(trackedOrder.pricing?.designFee)}</span>
                  </div>
                  <div className="row-between">
                    <span>Ongkos Kirim</span>
                    <span>{formatRupiah(trackedOrder.pricing?.deliveryFee)}</span>
                  </div>
                  <div className="row-between">
                    <span>Add-ons Tambahan</span>
                    <span>{formatRupiah(trackedOrder.pricing?.addonsFee)}</span>
                  </div>
                  <div
                    className="row-between"
                    style={{
                      borderTop: '2px solid var(--border-soft)',
                      paddingTop: 8,
                      fontWeight: 800,
                      fontSize: 15,
                    }}
                  >
                    <span>Total Pembayaran:</span>
                    <span style={{ color: 'var(--primary)' }}>{formatRupiah(trackedOrder.pricing?.total)}</span>
                  </div>
                </div>
              </Card>

              {/* Edukasi Ketentuan Toko & Ubah Jadwal */}
              <Card
                title="Ketentuan Pembatalan dan Ubah Jadwal"
                subtitle="Sesuai ketentuan resmi pemesanan kue custom Cakevelys"
              >
                <div className="stack-sm" style={{ fontSize: 12, color: 'var(--cocoa-soft)' }}>
                  <p>
                    <strong>Kebijakan Pembatalan:</strong> Semua pembayaran yang sudah dilakukan{' '}
                    <strong>tidak dapat dibatalkan maupun dikembalikan</strong>.
                    Kami tidak menerima tambahan atau perubahan desain pada hari pengerjaan.
                  </p>
                  <p>
                    <strong>Kebijakan Ubah Jadwal dan Ketahanan Produk:</strong> Perubahan jadwal hanya dilayani{' '}
                    <strong>paling lambat satu hari sebelum pengiriman</strong> sesuai ketersediaan slot. Cake bertahan kurang lebih 5 hari di kulkas, Cookies 2 minggu di kulkas, serta Mentai 1 hari di suhu ruang atau 2 hari di kulkas.
                  </p>

                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 8,
                      backgroundColor: rescheduleEligibility.eligible
                        ? 'rgba(74, 124, 89, 0.1)'
                        : 'rgba(214, 69, 41, 0.1)',
                      color: rescheduleEligibility.eligible ? '#2d6a4f' : '#b91c1c',
                      fontWeight: 600,
                      marginTop: 4,
                    }}
                  >
                    {rescheduleEligibility.eligible ? '✓ ' : '✕ '} {rescheduleEligibility.reason}
                  </div>

                  <div style={{ marginTop: 8 }}>
                    <Button
                      variant="secondary"
                      onClick={() => setShowRescheduleModal(!showRescheduleModal)}
                      style={{ width: '100%' }}
                    >
                      {showRescheduleModal ? 'Tutup Info Kontak' : 'Hubungi Admin Toko untuk Ubah Jadwal'}
                    </Button>
                  </div>

                  {showRescheduleModal && (
                    <div
                      className="conditional-reveal"
                      style={{
                        marginTop: 10,
                        padding: 12,
                        borderRadius: 8,
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-soft)',
                        fontSize: 12,
                      }}
                    >
                      <strong>Kontak dan Lokasi Resmi {currentTenant.name}:</strong>
                      <div style={{ marginTop: 4 }}>
                        Lokasi: <strong>{currentTenant.city || 'Banyumanik, Semarang'}</strong>
                      </div>
                      <div>
                        Instagram: <strong>@{currentTenant.instagram?.replace(/^@/, '') || 'cakevelys'}</strong>
                      </div>
                      <div>
                        WhatsApp: <strong>{currentTenant.phone || '0812 3456 7890'}</strong>
                      </div>
                      <div style={{ marginTop: 4, color: 'var(--text-muted)' }}>
                        Format pesan: &ldquo;Halo Admin {currentTenant.name}, saya ingin konsultasi perubahan jadwal pesanan{' '}
                        {trackedOrder.orderCode} atas nama {trackedOrder.customerName}.&rdquo;
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

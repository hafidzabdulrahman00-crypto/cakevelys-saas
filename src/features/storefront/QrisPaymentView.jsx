import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Check, Copy, Loader2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Badge, Button, Card, AlertBanner, formatRupiah, formatDateId, PAYMENT_STATUS_META } from '../../components/ui';
import { convertStaticToDynamicQris, generateQrisDataUrl } from '../../utils/qris';

const DEMO_PROOF_PRESETS = [
  'bukti_transfer_bca_lunas.jpg',
  'bukti_qris_gopay_sukses.png',
  'struk_m-banking_mandiri.jpg',
  'bukti_bayar_dana_transaksi.jpg',
];

function formatIgDisplay(ig) {
  const clean = String(ig || '').trim();
  if (!clean || clean === '-') return '';
  return ` (${clean.startsWith('@') ? clean : `@${clean}`})`;
}

export default function QrisPaymentView({ order, onTrackOrder }) {
  const { currentTenant, uploadPaymentProof, orders } = useStore();

  // Ambil data order terkini dari context jika ada perubahan status
  const currentOrder = useMemo(() => {
    if (!order) return null;
    return orders.find((o) => o.id === order.id) || order;
  }, [orders, order]);

  const [qrisResult, setQrisResult] = useState(null);
  const [qrisDataUrl, setQrisDataUrl] = useState('');
  const [qrisError, setQrisError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Countdown timer (15 menit simulasi dari pembuatan)
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(15 * 60);

  // Form bukti bayar
  const [selectedFileName, setSelectedFileName] = useState(DEMO_PROOF_PRESETS[0]);
  const [customFileNote, setCustomFileNote] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyOrderCode = async () => {
    const code = currentOrder?.orderCode;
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

  // Konversi QRIS Statis ke Dinamis Nominal Pas
  useEffect(() => {
    if (!currentOrder || !currentTenant) return;

    setIsGenerating(true);
    setQrisError('');

    try {
      const totalAmount = currentOrder.pricing?.total || 0;
      const staticQris = currentTenant.staticQrisString;

      const converted = convertStaticToDynamicQris(staticQris, totalAmount);
      if (!converted.ok) {
        setQrisError(converted.error || 'Gagal mengubah QRIS statis menjadi dinamis.');
        setIsGenerating(false);
        return;
      }

      setQrisResult(converted);

      // Render QR code PNG Data URL
      generateQrisDataUrl(converted.dynamicQris)
        .then((url) => {
          setQrisDataUrl(url);
          setIsGenerating(false);
        })
        .catch((err) => {
          setQrisError('Gagal merender gambar QRIS: ' + (err?.message || err));
          setIsGenerating(false);
        });
    } catch (err) {
      setQrisError('Terjadi kesalahan konversi QRIS: ' + (err?.message || err));
      setIsGenerating(false);
    }
  }, [currentOrder?.id, currentOrder?.pricing?.total, currentTenant]);

  // Efek countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (totalSec) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleUploadProof = (e) => {
    e.preventDefault();
    if (!currentOrder) return;

    setIsUploading(true);
    const finalProofName = customFileNote ? `${customFileNote.replace(/\s+/g, '_')}.jpg` : selectedFileName;

    setTimeout(() => {
      uploadPaymentProof(currentOrder.id, finalProofName);
      setIsUploading(false);
      setUploadSuccessMsg('Bukti pembayaran berhasil diunggah! Status pesanan kini Menunggu Verifikasi.');
    }, 180);
  };

  if (!currentOrder) {
    return (
      <Card title="Pembayaran QRIS Dinamis">
        <div style={{ textAlign: 'center', padding: '30px 10px' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
            Belum ada pesanan aktif yang dipilih untuk pembayaran.
          </p>
          <Button variant="secondary" onClick={() => onTrackOrder?.()}>
            Lacak Pesanan Saya
          </Button>
        </div>
      </Card>
    );
  }

  const paymentMeta = PAYMENT_STATUS_META[currentOrder.paymentStatus] || {
    label: currentOrder.paymentStatus,
    tone: 'neutral',
  };

  const isPaid = currentOrder.paymentStatus === 'paid';
  const isWaitingVerification = currentOrder.paymentStatus === 'waiting_verification';

  return (
    <div className="stack-md">
      {/* Alert Banner Status */}
      {isPaid ? (
        <AlertBanner
          tone="success"
          title="Pembayaran Berhasil Diverifikasi (LUNAS)"
          description={`Pesanan ${currentOrder.orderCode} telah diverifikasi oleh tim ${currentTenant.name}. Pesanan Anda sekarang dijadwalkan masuk dapur produksi.`}
        />
      ) : isWaitingVerification ? (
        <AlertBanner
          tone="info"
          title="Bukti Pembayaran Sedang Diverifikasi Admin"
          description={`Bukti file "${currentOrder.paymentProofName}" sudah tersimpan. Tim Cakevelys sedang mencocokkan mutasi rekening. Anda dapat mengecek status berkala di menu Lacak Pesanan.`}
        />
      ) : (
        <AlertBanner
          tone="warning"
          title="Menunggu Pembayaran QRIS Dinamis (Opsi 2)"
          description={`Selesaikan pembayaran sebelum batas waktu berakhir (${formatCountdown(timeLeftSeconds)} tersisa). Nominal terkunci otomatis di aplikasi bank Anda.`}
        />
      )}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Kolom Kiri: Tampilan QRIS Dinamis & Instruksi */}
        <Card
          title="QRIS Dinamis Nominal Pas"
          subtitle={`Merchant: ${currentTenant.name} (${currentTenant.city || 'Banyumanik, Semarang'})`}
          action={<Badge tone={paymentMeta.tone}>{paymentMeta.label}</Badge>}
        >
          <div className="stack-md" style={{ textAlign: 'center' }}>
            {/* Countdown Box */}
            {!isPaid && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  margin: '0 auto',
                  padding: '6px 14px',
                  borderRadius: 20,
                  backgroundColor: timeLeftSeconds < 180 ? 'rgba(214, 69, 41, 0.1)' : 'rgba(74, 124, 89, 0.1)',
                  color: timeLeftSeconds < 180 ? '#b91c1c' : '#2d6a4f',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                <span>⏱️ Sisa Waktu Bayar:</span>
                <span style={{ fontSize: 16, fontFamily: 'monospace' }}>{formatCountdown(timeLeftSeconds)}</span>
              </div>
            )}

            {/* Nominal Terkunci */}
            <div
              style={{
                backgroundColor: 'var(--bg-canvas)',
                padding: '12px 16px',
                borderRadius: 12,
                border: '1px dashed var(--border-soft)',
              }}
            >
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total Pembayaran (Terkunci Otomatis di QR):</div>
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 900,
                  color: 'var(--primary)',
                  letterSpacing: '-0.5px',
                  marginTop: 2,
                }}
              >
                {formatRupiah(currentOrder.pricing?.total)}
              </div>
              <div style={{ fontSize: 11, color: 'var(--cocoa-soft)', marginTop: 6, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span>Kode Order: <strong>{currentOrder.orderCode}</strong> · Tag 54 EMVCo disisipkan</span>
                <button
                  type="button"
                  className={`copy-code-btn ${copiedCode ? 'is-copied' : ''}`.trim()}
                  onClick={handleCopyOrderCode}
                >
                  {copiedCode ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                  <span>{copiedCode ? 'Kode tersalin' : 'Salin kode'}</span>
                </button>
              </div>
            </div>

            {/* QR Code Container */}
            <div className={`qris-frame-card ${!isPaid && !isWaitingVerification && qrisDataUrl ? 'is-awaiting-scan' : ''}`.trim()}>
              {isGenerating ? (
                <div className="qris-skeleton-wrap">
                  <div className="qris-skeleton-box" aria-hidden="true" />
                  <p style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>Menyiapkan QRIS dinamis nominal pas...</p>
                </div>
              ) : qrisError ? (
                <div style={{ minHeight: 160, padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--danger-text)', fontSize: 12 }}>
                  {qrisError}
                </div>
              ) : qrisDataUrl ? (
                <div className="qris-ready-reveal">
                  <div className="qris-header-bar">
                    <span style={{ fontSize: 13, fontWeight: 900, letterSpacing: 1, color: '#d90429' }}>QRIS</span>
                    <span style={{ fontSize: 10, color: '#666', fontWeight: 600 }}>GPN · STANDAR NASIONAL</span>
                  </div>
                  <img
                    src={qrisDataUrl}
                    alt={`QRIS Dinamis ${currentOrder.orderCode}`}
                    className="qris-code-image"
                    decoding="async"
                  />
                  <div style={{ marginTop: 8, fontSize: 11, fontWeight: 700, color: 'var(--cocoa)' }}>
                    {qrisResult?.merchantName || currentTenant.name}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                    NMID / ID: 936000000000000001
                  </div>
                  {qrisResult?.isDemo && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 10,
                        right: 10,
                        background: '#fef3c7',
                        color: '#92400e',
                        fontSize: 9,
                        padding: '2px 6px',
                        borderRadius: 4,
                        fontWeight: 700,
                      }}
                    >
                      SIMULASI DEMO
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            {/* Info Keunggulan QRIS Dinamis Opsi 2 */}
            <div
              style={{
                fontSize: 12,
                color: 'var(--text-muted)',
                backgroundColor: 'rgba(181, 72, 93, 0.05)',
                padding: '8px 12px',
                borderRadius: 8,
                textAlign: 'left',
              }}
            >
              💡 <strong>Mengapa Nominal Pas?</strong> Sistem Cakevelys menggunakan konversi EMVCo Opsi 2. Saat QR
              discan di aplikasi m-banking atau e-wallet (BCA, Mandiri, BRI, GoPay, ShopeePay, Dana, OVO), nominal{' '}
              <strong>{formatRupiah(currentOrder.pricing?.total)}</strong> langsung terisi otomatis tanpa perlu ketik
              manual. Mencegah salah transfer!
            </div>

            {/* Tombol Simpan QR */}
            {qrisDataUrl && (
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                <a
                  href={qrisDataUrl}
                  download={`QRIS_${currentOrder.orderCode}.png`}
                  className="btn btn-secondary"
                  style={{ textDecoration: 'none', fontSize: 12 }}
                >
                  📥 Unduh Gambar QRIS
                </a>
              </div>
            )}
          </div>
        </Card>

        {/* Kolom Kanan: Rincian Tagihan & Unggah Bukti Bayar */}
        <div className="stack-md">
          {/* Card Rincian Ringkas Pesanan */}
          <Card title="Ringkasan Tagihan Pesanan" subtitle={`Tanggal Pengiriman: ${formatDateId(currentOrder.deliveryDate)} (${currentOrder.deliveryTime} WIB)`}>
            <div className="stack-sm" style={{ fontSize: 13 }}>
              <div className="row-between">
                <span style={{ color: 'var(--text-muted)' }}>Pemesan:</span>
                <span style={{ fontWeight: 600 }}>{currentOrder.customerName}{formatIgDisplay(currentOrder.customerInstagram)}</span>
              </div>
              <div className="row-between">
                <span style={{ color: 'var(--text-muted)' }}>Produk:</span>
                <span style={{ fontWeight: 600 }}>{currentOrder.items?.[0]?.name || 'Custom Cake'}</span>
              </div>
              <div className="row-between">
                <span style={{ color: 'var(--text-muted)' }}>Varian dan Ukuran:</span>
                <span>
                  {currentOrder.items?.[0]?.flavor || 'Standar'}
                  {currentOrder.items?.[0]?.shape ? `, bentuk ${currentOrder.items[0].shape}` : ''} ({currentOrder.items?.[0]?.size || 'Standar'})
                </span>
              </div>
              <div className="row-between">
                <span style={{ color: 'var(--text-muted)' }}>Metode Kirim:</span>
                <Badge tone="neutral">{currentOrder.deliveryMethod}</Badge>
              </div>

              <div style={{ borderTop: '1px solid var(--border-soft)', margin: '8px 0' }} />

              <div className="row-between">
                <span>Harga Dasar ({currentOrder.items?.[0]?.size || 'Standar'})</span>
                <span>{formatRupiah(currentOrder.pricing?.basePrice)}</span>
              </div>
              <div className="row-between">
                <span>Biaya Desain ({currentOrder.items?.[0]?.complexity || 'Standar'})</span>
                <span>{formatRupiah(currentOrder.pricing?.designFee)}</span>
              </div>
              <div className="row-between">
                <span>Biaya Pengiriman ({currentOrder.deliveryMethod})</span>
                <span>{formatRupiah(currentOrder.pricing?.deliveryFee)}</span>
              </div>
              <div className="row-between">
                <span>Tambahan Dekorasi dan Lilin</span>
                <span>{formatRupiah(currentOrder.pricing?.addonsFee)}</span>
              </div>

              <div
                className="row-between"
                style={{
                  borderTop: '2px solid var(--border-soft)',
                  paddingTop: 8,
                  marginTop: 4,
                  fontWeight: 800,
                  fontSize: 15,
                }}
              >
                <span>Total Tagihan:</span>
                <span style={{ color: 'var(--primary)' }}>{formatRupiah(currentOrder.pricing?.total)}</span>
              </div>
            </div>
          </Card>

          {/* Form Unggah Bukti Bayar */}
          <Card
            title="Konfirmasi Pembayaran"
            subtitle="Tolong unggah tangkapan layar bukti pembayaran QRIS Anda."
          >
            {isPaid ? (
              <div style={{ textAlign: 'center', padding: '16px 8px' }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>
                <h4 style={{ color: '#2d6a4f' }}>Pembayaran Anda Sudah Terverifikasi Lunas!</h4>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                  Terima kasih! Pesanan Anda sedang diproses oleh tim pastry kami.
                </p>
                <div style={{ marginTop: 14 }}>
                  <Button variant="primary" onClick={() => onTrackOrder?.(currentOrder.orderCode)}>
                    Lacak Progres di Order Tracking →
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUploadProof} className="stack-md">
                {uploadSuccessMsg && (
                  <div
                    className="conditional-reveal"
                    style={{
                      padding: '10px 14px',
                      borderRadius: 8,
                      backgroundColor: 'rgba(74, 124, 89, 0.1)',
                      color: '#2d6a4f',
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    ✓ {uploadSuccessMsg}
                  </div>
                )}

                {currentOrder.paymentProofName && (
                  <div
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-soft)',
                      fontSize: 12,
                    }}
                  >
                    📎 Bukti tersimpan saat ini: <strong>{currentOrder.paymentProofName}</strong>
                    <span style={{ display: 'block', color: 'var(--text-muted)', marginTop: 2 }}>
                      Anda dapat mengunggah ulang jika bukti sebelumnya salah atau buram.
                    </span>
                  </div>
                )}

                <div className="field">
                  <label>Pilih File Bukti Pembayaran (Demo Cepat):</label>
                  <select
                    className="select"
                    value={selectedFileName}
                    onChange={(e) => setSelectedFileName(e.target.value)}
                  >
                    {DEMO_PROOF_PRESETS.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>Atau Beri Nama File Bukti Kustom:</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="misal: bca_20261123_hafidz.jpg"
                    value={customFileNote}
                    onChange={(e) => setCustomFileNote(e.target.value)}
                  />
                </div>

                <div className="row-between payment-action-row" style={{ marginTop: 8 }}>
                  <Button type="submit" variant="primary" disabled={isUploading}>
                    {isUploading ? (
                      <>
                        <Loader2 size={15} className="icon-spin" aria-hidden="true" />
                        <span>Mengunggah bukti...</span>
                      </>
                    ) : (
                      '📤 Kirim Bukti Pembayaran'
                    )}
                  </Button>

                  <Button type="button" variant="secondary" onClick={() => onTrackOrder?.(currentOrder.orderCode)}>
                    Lacak Pesanan →
                  </Button>
                </div>
              </form>
            )}
          </Card>

          {/* Panduan 4 Langkah Pembayaran */}
          <Card title="Cara Melakukan Pembayaran">
            <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.6, color: 'var(--cocoa-soft)' }}>
              <li>Buka aplikasi m-Banking (BCA, Mandiri, BRI, BNI) atau e-Wallet (GoPay, OVO, ShopeePay, DANA).</li>
              <li>Pilih menu <strong>Scan QR / Bayar QRIS</strong> lalu arahkan kamera ke barcode di samping.</li>
              <li>Pastikan nama merchant tertera <strong>{currentTenant.name}</strong> dan nominal pas <strong>{formatRupiah(currentOrder.pricing?.total)}</strong>.</li>
              <li>Konfirmasi PIN, simpan bukti transaksi, lalu upload pada formulir di atas.</li>
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}

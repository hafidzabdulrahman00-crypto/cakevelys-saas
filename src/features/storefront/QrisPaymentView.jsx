import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Clock3, Copy, Download, Info, Loader2, MessageCircle, Upload } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AlertBanner, Badge, Button, Card, PAYMENT_STATUS_META, formatDateId, formatRupiah } from '../../components/ui';
import { CAKEVELYS_QRIS_POSTER_URL, convertStaticToDynamicQris, generateQrisDataUrl } from '../../utils/qris';
import { buildOrderConfirmationWaMessage, buildWhatsAppUrl } from '../../utils/whatsapp';

function formatIgDisplay(ig) {
  const clean = String(ig || '').trim();
  if (!clean || clean === '-') return '';
  return ` (${clean.startsWith('@') ? clean : `@${clean}`})`;
}

export default function QrisPaymentView({ order, onTrackOrder, onOrderAnother }) {
  const { currentTenant, uploadPaymentProof, getOrderPhone, orders } = useStore();

  const currentOrder = useMemo(() => {
    if (!order) return null;
    return orders.find((o) => o.id === order.id) || order;
  }, [orders, order]);

  const [qrisResult, setQrisResult] = useState(null);
  const [qrisDataUrl, setQrisDataUrl] = useState('');
  const [qrisError, setQrisError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [qrisDisplayMode, setQrisDisplayMode] = useState('dynamic');

  const [timeLeftSeconds, setTimeLeftSeconds] = useState(15 * 60);
  const [proofPreviewUrl, setProofPreviewUrl] = useState('');
  const [proofFileName, setProofFileName] = useState('');
  const [proofNote, setProofNote] = useState('');
  const [proofError, setProofError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState('');
  const [showReuploadForm, setShowReuploadForm] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedWaMsg, setCopiedWaMsg] = useState(false);
  const copyTimerRef = useRef(null);
  const copyWaTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (copyWaTimerRef.current) clearTimeout(copyWaTimerRef.current);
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

  useEffect(() => {
    if (!currentOrder || !currentTenant) return;

    setIsGenerating(true);
    setQrisError('');

    try {
      const totalAmount = currentOrder.pricing?.total || 0;
      const converted = convertStaticToDynamicQris(currentTenant.staticQrisString, totalAmount);
      if (!converted.ok) {
        setQrisError(converted.error || 'Gagal menyiapkan kode QRIS nominal pas.');
        setIsGenerating(false);
        return;
      }

      setQrisResult(converted);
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

  const handleProofFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setProofError('');

    if (!file.type.startsWith('image/')) {
      setProofError('Tolong pilih file gambar JPG, PNG, atau WEBP.');
      event.target.value = '';
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setProofError('Ukuran foto bukti transfer maksimal 8 MB. Pilih foto yang lebih kecil lalu unggah ulang.');
      event.target.value = '';
      return;
    }

    setProofFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const maxDim = 960;
        const scale = Math.min(1, maxDim / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setProofPreviewUrl(String(reader.result || ''));
          return;
        }
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        setProofPreviewUrl(canvas.toDataURL('image/jpeg', 0.82));
      };
      image.onerror = () => setProofPreviewUrl(String(reader.result || ''));
      image.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleUploadProof = (e) => {
    e.preventDefault();
    if (!currentOrder) return;
    setProofError('');

    const payload = proofPreviewUrl || proofNote.trim() || proofFileName.trim();
    if (!payload) {
      setProofError('Tolong pilih foto bukti transfer QRIS atau isi nama referensi bukti bayar.');
      return;
    }

    setIsUploading(true);
    setTimeout(() => {
      uploadPaymentProof(currentOrder.id, payload);
      setIsUploading(false);
      setShowReuploadForm(false);
      setUploadSuccessMsg('Bukti pembayaran tersimpan. Lanjutkan klik tombol WhatsApp di bawah agar admin segera memverifikasi pesananmu.');
    }, 150);
  };

  if (!currentOrder) return null;

  const paymentMeta = PAYMENT_STATUS_META[currentOrder.paymentStatus] || {
    label: currentOrder.paymentStatus,
    tone: 'neutral',
  };
  const isPaid = currentOrder.paymentStatus === 'paid';
  const isWaitingVerification = currentOrder.paymentStatus === 'waiting_verification';

  const proofSummaryText = proofNote.trim()
    ? `${proofFileName ? `${proofFileName} · ` : ''}${proofNote.trim()}`
    : proofFileName ||
      (currentOrder.paymentProofName && !String(currentOrder.paymentProofName).startsWith('data:image/')
        ? currentOrder.paymentProofName
        : 'Foto bukti transfer sudah diunggah di website');

  const waConfirmMessage = buildOrderConfirmationWaMessage({
    order: currentOrder,
    tenant: currentTenant,
    customerPhone: getOrderPhone(currentOrder),
    proofNote: proofSummaryText,
  });
  const waConfirmUrl = buildWhatsAppUrl(currentTenant.whatsappNumber, waConfirmMessage);

  const handleCopyWaMessage = async () => {
    try {
      await navigator.clipboard?.writeText(waConfirmMessage);
      setCopiedWaMsg(true);
      if (copyWaTimerRef.current) clearTimeout(copyWaTimerRef.current);
      copyWaTimerRef.current = setTimeout(() => setCopiedWaMsg(false), 1800);
    } catch {
      setCopiedWaMsg(false);
    }
  };

  return (
    <div className="stack-md" id="pembayaran-qris">
      <div className="row-between" style={{ gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2 className="cv-section-h2">Pembayaran QRIS Nominal Pas</h2>
          <p className="cv-section-sub">
            Scan QRIS di bawah ini agar nominal {formatRupiah(currentOrder.pricing?.total)} terisi otomatis.
          </p>
        </div>
        {onOrderAnother && (
          <Button variant="secondary" onClick={onOrderAnother}>
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Kembali ke Katalog Menu</span>
          </Button>
        )}
      </div>

      {isPaid ? (
        <AlertBanner
          tone="success"
          title="Pembayaran Terverifikasi Lunas"
          description={`Pesanan ${currentOrder.orderCode} sudah masuk jadwal produksi dapur ${currentTenant.name}.`}
        />
      ) : isWaitingVerification ? (
        <AlertBanner
          tone="info"
          title="Bukti Transfer Sedang Diverifikasi Admin"
          description="Bukti pembayaran sudah masuk ke antrean admin. Kamu dapat memantau progresnya di bagian Lacak Pesanan."
        />
      ) : (
        <AlertBanner
          tone="warning"
          title="Menunggu Pembayaran QRIS"
          description={`Selesaikan pembayaran dalam ${formatCountdown(timeLeftSeconds)} agar jadwal produksi segera diproses.`}
        />
      )}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <Card
          title="QRIS Nominal Pas"
          subtitle={`${currentTenant.name} · ${currentTenant.city || 'Banyumanik, Semarang'}`}
          action={<Badge tone={paymentMeta.tone}>{paymentMeta.label}</Badge>}
        >
          <div className="stack-md" style={{ textAlign: 'center' }}>
            {!isPaid && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  margin: '0 auto',
                  padding: '6px 14px',
                  borderRadius: 10,
                  backgroundColor: timeLeftSeconds < 180 ? 'var(--danger-bg)' : 'var(--success-bg)',
                  color: timeLeftSeconds < 180 ? 'var(--danger-text)' : 'var(--success-text)',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                <Clock3 size={15} aria-hidden="true" />
                <span>Batas Bayar:</span>
                <span style={{ fontSize: 15 }}>{formatCountdown(timeLeftSeconds)}</span>
              </div>
            )}

            <div
              style={{
                backgroundColor: 'var(--bg-canvas)',
                padding: '14px 16px',
                borderRadius: 12,
                border: '1px solid var(--border-soft)',
              }}
            >
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total Pembayaran Terkunci</div>
              <div
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 28,
                  fontWeight: 700,
                  color: 'var(--primary)',
                  marginTop: 2,
                }}
              >
                {formatRupiah(currentOrder.pricing?.total)}
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--cocoa-soft)',
                  marginTop: 6,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  flexWrap: 'wrap',
                }}
              >
                <span>Kode Pesanan: <strong>{currentOrder.orderCode}</strong></span>
                <button
                  type="button"
                  className={`copy-code-btn ${copiedCode ? 'is-copied' : ''}`.trim()}
                  onClick={handleCopyOrderCode}
                >
                  {copiedCode ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                  <span>{copiedCode ? 'Tersalin' : 'Salin kode'}</span>
                </button>
              </div>
            </div>

            <div className="qris-mode-switch" role="tablist" aria-label="Mode tampilan QRIS">
              <button
                type="button"
                role="tab"
                aria-selected={qrisDisplayMode === 'dynamic'}
                className={`qris-mode-btn ${qrisDisplayMode === 'dynamic' ? 'is-active' : ''}`.trim()}
                onClick={() => setQrisDisplayMode('dynamic')}
              >
                QRIS Nominal Pas
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={qrisDisplayMode === 'poster'}
                className={`qris-mode-btn ${qrisDisplayMode === 'poster' ? 'is-active' : ''}`.trim()}
                onClick={() => setQrisDisplayMode('poster')}
              >
                Poster QRIS Resmi
              </button>
            </div>

            <div className="qris-frame-card">
              {qrisDisplayMode === 'poster' ? (
                <div className="qris-ready-reveal">
                  <img
                    src={CAKEVELYS_QRIS_POSTER_URL}
                    alt={`Poster QRIS Resmi ${currentTenant.name} NMID ${qrisResult?.nmid || 'ID1021117240601'}`}
                    className="qris-poster-image"
                    decoding="async"
                  />
                  <div style={{ marginTop: 8, fontSize: 11.5, color: 'var(--text-muted)' }}>
                    NMID: <strong>{qrisResult?.nmid || 'ID1021117240601'}</strong> · Masukkan nominal pas{' '}
                    <strong>{formatRupiah(currentOrder.pricing?.total)}</strong>
                  </div>
                </div>
              ) : isGenerating ? (
                <div className="qris-skeleton-wrap">
                  <div className="qris-skeleton-box" aria-hidden="true" />
                  <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Menyiapkan QRIS nominal pas...</p>
                </div>
              ) : qrisError ? (
                <div style={{ minHeight: 160, padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--danger-text)', fontSize: 13 }}>
                  {qrisError}
                </div>
              ) : qrisDataUrl ? (
                <div className="qris-ready-reveal">
                  <div className="qris-header-bar">
                    <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1, color: '#8c233e' }}>QRIS</span>
                    <span style={{ fontSize: 10.5, color: 'var(--text-muted)', fontWeight: 600 }}>GPN · STANDAR NASIONAL</span>
                  </div>
                  <img
                    src={qrisDataUrl}
                    alt={`QRIS Pembayaran ${currentOrder.orderCode}`}
                    className="qris-code-image"
                    width="220"
                    height="220"
                    decoding="async"
                  />
                  <div style={{ marginTop: 8, fontSize: 12.5, fontWeight: 700, color: 'var(--text-main)' }}>
                    {qrisResult?.merchantName || currentTenant.name}
                  </div>
                  {qrisResult?.nmid && (
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--cocoa-soft)', marginTop: 2 }}>
                      NMID: {qrisResult.nmid}
                    </div>
                  )}
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    Nominal terkunci otomatis via EMVCo Tag 54
                  </div>
                </div>
              ) : null}
            </div>

            <div
              style={{
                fontSize: 12.5,
                color: 'var(--cocoa-soft)',
                backgroundColor: 'var(--bg-subtle)',
                padding: '10px 14px',
                borderRadius: 10,
                textAlign: 'left',
                display: 'flex',
                gap: 8,
                alignItems: 'flex-start',
              }}
            >
              <Info size={16} style={{ flexShrink: 0, marginTop: 2, color: 'var(--primary)' }} aria-hidden="true" />
              {qrisDisplayMode === 'poster' ? (
                <span>
                  Scan poster QRIS resmi <strong>{qrisResult?.merchantName || currentTenant.name}</strong> (NMID:{' '}
                  <strong>{qrisResult?.nmid || 'ID1021117240601'}</strong>) dari m-banking atau e-wallet, lalu masukkan nominal pas{' '}
                  <strong>{formatRupiah(currentOrder.pricing?.total)}</strong>.
                </span>
              ) : (
                <span>
                  Saat QRIS dipindai dari aplikasi m-banking atau e-wallet, nominal{' '}
                  <strong>{formatRupiah(currentOrder.pricing?.total)}</strong> langsung terisi otomatis tanpa mengetik ulang.
                </span>
              )}
            </div>

            {(qrisDisplayMode === 'poster' || qrisDataUrl) && (
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                {qrisDisplayMode === 'poster' ? (
                  <a
                    href={CAKEVELYS_QRIS_POSTER_URL}
                    download="QRIS_Resmi_Cakevelys.jpg"
                    className="btn btn-secondary"
                  >
                    <Download size={15} aria-hidden="true" />
                    <span>Unduh Poster QRIS Resmi</span>
                  </a>
                ) : (
                  <a
                    href={qrisDataUrl}
                    download={`QRIS_${currentOrder.orderCode}.png`}
                    className="btn btn-secondary"
                  >
                    <Download size={15} aria-hidden="true" />
                    <span>Unduh QRIS Nominal Pas</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </Card>

        <div className="stack-md">
          <Card
            title="Ringkasan Tagihan Pesanan"
            subtitle={`Jadwal: ${formatDateId(currentOrder.deliveryDate)} (${currentOrder.deliveryTime} WIB)`}
          >
            <div className="stack-sm" style={{ fontSize: 13 }}>
              <div className="row-between">
                <span style={{ color: 'var(--text-muted)' }}>Pemesan:</span>
                <span style={{ fontWeight: 600 }}>
                  {currentOrder.customerName}
                  {formatIgDisplay(currentOrder.customerInstagram)}
                </span>
              </div>
              <div className="row-between">
                <span style={{ color: 'var(--text-muted)' }}>Produk:</span>
                <span style={{ fontWeight: 600 }}>{currentOrder.items?.[0]?.name || 'Custom Cake'}</span>
              </div>
              <div className="row-between">
                <span style={{ color: 'var(--text-muted)' }}>Varian & Ukuran:</span>
                <span>
                  {currentOrder.items?.[0]?.flavor || 'Standar'}
                  {currentOrder.items?.[0]?.shape ? `, ${currentOrder.items[0].shape}` : ''} ({currentOrder.items?.[0]?.size || 'Standar'})
                </span>
              </div>
              <div className="row-between">
                <span style={{ color: 'var(--text-muted)' }}>Pengambilan / Kirim:</span>
                <Badge tone="neutral">{currentOrder.deliveryMethod}</Badge>
              </div>

              <div style={{ borderTop: '1px solid var(--border-soft)', margin: '6px 0' }} />

              <div className="row-between">
                <span>Harga Dasar ({currentOrder.items?.[0]?.size || 'Standar'})</span>
                <span>{formatRupiah(currentOrder.pricing?.basePrice)}</span>
              </div>
              <div className="row-between">
                <span>Biaya Desain ({currentOrder.items?.[0]?.complexity || 'Standar'})</span>
                <span>{formatRupiah(currentOrder.pricing?.designFee)}</span>
              </div>
              <div className="row-between">
                <span>Tambahan Dekorasi & Lilin</span>
                <span>{formatRupiah(currentOrder.pricing?.addonsFee)}</span>
              </div>
              <div className="row-between">
                <span>Pengiriman ({currentOrder.deliveryMethod})</span>
                <span>{formatRupiah(currentOrder.pricing?.deliveryFee)}</span>
              </div>

              <div
                className="row-between"
                style={{
                  borderTop: '2px solid var(--border-soft)',
                  paddingTop: 10,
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

          <Card
            title="Unggah Bukti & Konfirmasi WhatsApp"
            subtitle="Unggah tangkapan layar bukti bayar QRIS, lalu kirim konfirmasi pesanan ke WhatsApp Admin."
          >
            {isPaid ? (
              <div className="stack-md" style={{ padding: '6px 4px' }}>
                <div style={{ textAlign: 'center' }}>
                  <h4 style={{ color: 'var(--success-text)', fontSize: 16 }}>Pembayaran Sudah Lunas</h4>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
                    Pesananmu sedang dijadwalkan di dapur {currentTenant.name}.
                  </p>
                </div>
                <div className="row-gap" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Button variant="primary" onClick={() => onTrackOrder?.(currentOrder.orderCode)}>
                    Pantau Progres Pesanan
                  </Button>
                  <a
                    href={waConfirmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                  >
                    <MessageCircle size={15} aria-hidden="true" />
                    <span>Chat Admin via WhatsApp</span>
                  </a>
                </div>
              </div>
            ) : isWaitingVerification && !showReuploadForm ? (
              <div className="stack-md">
                <AlertBanner
                  tone="success"
                  title="Bukti Transfer Tersimpan"
                  description={
                    uploadSuccessMsg ||
                    'Bukti pembayaran sudah masuk ke sistem. Klik tombol WhatsApp di bawah untuk mengirim rincian pesanan ke Admin Dapur.'
                  }
                />

                <div className="cv-wa-confirm-box">
                  <div className="row-between" style={{ gap: 8, marginBottom: 8 }}>
                    <strong style={{ fontSize: 13, color: 'var(--success-text)' }}>
                      Pratinjau Pesan Konfirmasi WhatsApp
                    </strong>
                    <button
                      type="button"
                      className={`copy-code-btn ${copiedWaMsg ? 'is-copied' : ''}`.trim()}
                      onClick={handleCopyWaMessage}
                    >
                      {copiedWaMsg ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                      <span>{copiedWaMsg ? 'Pesan Tersalin' : 'Salin Detail Pesanan'}</span>
                    </button>
                  </div>
                  <pre className="cv-wa-preview-text">{waConfirmMessage}</pre>
                </div>

                <a
                  href={waConfirmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                  style={{
                    background: 'var(--success-text)',
                    color: '#fff',
                    width: '100%',
                    justifyContent: 'center',
                    minHeight: 46,
                  }}
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>Konfirmasi Pesanan ke WhatsApp Admin</span>
                </a>

                <div className="row-between payment-action-row" style={{ gap: 8, flexWrap: 'wrap' }}>
                  <Button type="button" variant="secondary" onClick={() => onTrackOrder?.(currentOrder.orderCode)}>
                    Buka Halaman Lacak Pesanan
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setShowReuploadForm(true)}>
                    Unggah Ulang Bukti Transfer
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUploadProof} className="stack-md">
                {proofError && <AlertBanner tone="danger" title="Unggah bukti gagal" description={proofError} />}

                <div className="field">
                  <label htmlFor="qris-proof-file">Foto Bukti Pembayaran (JPG / PNG / WEBP)</label>
                  <input
                    id="qris-proof-file"
                    type="file"
                    accept="image/*"
                    className="input"
                    onChange={handleProofFileChange}
                  />
                  <span className="field-hint">
                    {proofFileName ? `File dipilih: ${proofFileName}` : 'Maksimal ukuran file 8 MB.'}
                  </span>
                </div>

                {proofPreviewUrl && (
                  <img
                    src={proofPreviewUrl}
                    alt="Pratinjau bukti transfer QRIS"
                    style={{
                      width: '100%',
                      maxHeight: 200,
                      objectFit: 'contain',
                      borderRadius: 10,
                      border: '1px solid var(--border-soft)',
                      background: 'var(--bg-canvas)',
                    }}
                  />
                )}

                <div className="field">
                  <label htmlFor="qris-proof-note">Catatan Nomor Referensi / Nama Pengirim (Opsional jika sudah unggah foto)</label>
                  <input
                    id="qris-proof-note"
                    type="text"
                    className="input"
                    placeholder="Contoh: Transfer BCA a.n. Nabila Putri"
                    value={proofNote}
                    onChange={(e) => setProofNote(e.target.value)}
                  />
                </div>

                <div className="row-between payment-action-row">
                  <Button type="submit" variant="primary" disabled={isUploading}>
                    {isUploading ? (
                      <>
                        <Loader2 size={15} className="icon-spin" aria-hidden="true" />
                        <span>Mengirim bukti...</span>
                      </>
                    ) : (
                      <>
                        <Upload size={15} aria-hidden="true" />
                        <span>Kirim Bukti Pembayaran</span>
                      </>
                    )}
                  </Button>

                  {isWaitingVerification ? (
                    <Button type="button" variant="secondary" onClick={() => setShowReuploadForm(false)}>
                      Kembali ke Konfirmasi WA
                    </Button>
                  ) : (
                    <Button type="button" variant="secondary" onClick={() => onTrackOrder?.(currentOrder.orderCode)}>
                      Lacak Pesanan
                    </Button>
                  )}
                </div>
              </form>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

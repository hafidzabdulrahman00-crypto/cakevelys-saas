import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CakeSlice,
  Check,
  ClipboardCheck,
  Copy,
  CreditCard,
  MapPin,
  MessageCircle,
  MessageSquareWarning,
  PackageCheck,
  Search,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  AlertBanner,
  Badge,
  Button,
  EmptyState,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  formatDateId,
  formatRupiah,
} from '../../components/ui';
import { resolutionLabel } from '../crm/utils';
import { buildWhatsAppUrl } from '../../utils/whatsapp';

const TRACKING_STAGES = [
  { key: 'pending_payment', title: 'Menunggu Pembayaran', desc: 'Scan QRIS dan unggah bukti transfer.', icon: CreditCard },
  { key: 'waiting_verification', title: 'Verifikasi QRIS', desc: 'Admin mencocokkan bukti bayar.', icon: Search },
  { key: 'paid', title: 'Lunas & Antrean', desc: 'Masuk jadwal produksi dapur.', icon: ClipboardCheck },
  { key: 'in_progress', title: 'Sedang Dihias', desc: 'Kue dipanggang dan didekorasi.', icon: CakeSlice },
  { key: 'ready_to_deliver', title: 'Siap Diambil / Kirim', desc: 'Siap diambil atau dikirim kurir.', icon: Truck },
  { key: 'completed', title: 'Pesanan Selesai', desc: 'Pesanan telah diterima pelanggan.', icon: PackageCheck },
];

export default function OrderTrackingView({
  initialOrderCode = '',
  initialPhoneLast4 = '',
  onPayOrder,
  onOpenComplaint,
}) {
  const { currentTenant, orders, complaints, trackOrderByCode } = useStore();

  const [inputCode, setInputCode] = useState(initialOrderCode || '');
  const [phoneLast4, setPhoneLast4] = useState(initialPhoneLast4 || '');
  const [queryState, setQueryState] = useState(() =>
    initialOrderCode
      ? {
          code: initialOrderCode,
          last4: initialPhoneLast4 || '',
          bypass: !(initialPhoneLast4 && initialPhoneLast4.length === 4),
        }
      : { code: '', last4: '', bypass: false }
  );
  const [lookupError, setLookupError] = useState('');
  const [showRescheduleInfo, setShowRescheduleInfo] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (initialOrderCode) {
      setInputCode(initialOrderCode);
      if (initialPhoneLast4) setPhoneLast4(initialPhoneLast4);
      setQueryState({
        code: initialOrderCode,
        last4: initialPhoneLast4 || '',
        bypass: !(initialPhoneLast4 && initialPhoneLast4.length === 4),
      });
      setLookupError('');
    } else if (initialPhoneLast4) {
      setPhoneLast4((prev) => prev || initialPhoneLast4);
    }
  }, [initialOrderCode, initialPhoneLast4]);

  const trackedOrder = useMemo(() => {
    if (!queryState.code) return null;
    return trackOrderByCode(queryState.code, queryState.last4, queryState.bypass);
  }, [queryState, trackOrderByCode, orders]);

  const orderComplaints = useMemo(() => {
    if (!trackedOrder) return [];
    return complaints.filter(
      (item) => item.orderId === trackedOrder.id || item.orderCode === trackedOrder.orderCode
    );
  }, [complaints, trackedOrder]);

  const handleSearch = (e) => {
    e?.preventDefault();
    setLookupError('');
    const code = inputCode.trim().toUpperCase();
    const last4 = phoneLast4.replace(/\D/g, '').slice(-4);
    if (!code) {
      setLookupError('Tolong masukkan kode pesanan terlebih dahulu.');
      return;
    }
    if (last4.length !== 4) {
      setLookupError('Tolong masukkan 4 digit terakhir nomor WhatsApp pemesan.');
      return;
    }
    setQueryState({ code, last4, bypass: false });
  };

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

  const currentStageIndex = useMemo(() => {
    if (!trackedOrder) return 0;
    if (trackedOrder.orderStatus === 'completed') return 5;
    if (trackedOrder.orderStatus === 'ready_to_deliver') return 4;
    if (trackedOrder.orderStatus === 'in_progress') return 3;
    if (trackedOrder.paymentStatus === 'paid') return 2;
    if (trackedOrder.paymentStatus === 'waiting_verification') return 1;
    return 0;
  }, [trackedOrder]);

  const rescheduleEligibility = useMemo(() => {
    if (!trackedOrder) return { eligible: false, reason: '' };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deliveryD = new Date(`${trackedOrder.deliveryDate}T00:00:00`);
    const diffDays = Math.round((deliveryD - today) / (1000 * 60 * 60 * 24));

    if (trackedOrder.orderStatus === 'completed') {
      return { eligible: false, reason: 'Pesanan sudah berstatus selesai.' };
    }
    if (trackedOrder.orderStatus === 'ready_to_deliver' || trackedOrder.orderStatus === 'in_progress') {
      return { eligible: false, reason: 'Kue sedang atau sudah selesai dikerjakan di dapur.' };
    }
    if (diffDays < 1) {
      return {
        eligible: false,
        reason: 'Perubahan jadwal hanya dilayani paling lambat H-1 sebelum tanggal pengambilan atau kirim.',
      };
    }
    return {
      eligible: true,
      reason: `Memenuhi syarat H-1 (${diffDays} hari sebelum jadwal). Hubungi admin via WhatsApp untuk konfirmasi tanggal baru.`,
    };
  }, [trackedOrder]);

  const paymentMeta = trackedOrder ? PAYMENT_STATUS_META[trackedOrder.paymentStatus] : null;
  const orderMeta = trackedOrder ? ORDER_STATUS_META[trackedOrder.orderStatus] : null;

  return (
    <div className="cv-utility-card" id="lacak-pesanan">
      <div>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', letterSpacing: '0.04em' }}>
          LACAK PESANAN PRIVAT
        </span>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 600, marginTop: 4 }}>
          Pantau progres kue dari verifikasi sampai siap diambil
        </h3>
        <p style={{ fontSize: 14, color: 'var(--cocoa-soft)', marginTop: 6 }}>
          Masukkan kode pesanan dan 4 digit terakhir nomor WhatsApp pemesan untuk menjaga privasi data pelanggan.
        </p>
      </div>

      <form onSubmit={handleSearch} className="stack-sm">
        <div className="grid-2">
          <div className="field">
            <label htmlFor="track-order-code">Kode Pesanan</label>
            <input
              id="track-order-code"
              type="text"
              className="input"
              style={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.04em' }}
              placeholder="Contoh: CV-2026-002"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="track-phone-last4">4 Digit Terakhir WhatsApp</label>
            <input
              id="track-phone-last4"
              type="text"
              inputMode="numeric"
              maxLength={4}
              className="input"
              placeholder="Contoh: 1024"
              value={phoneLast4}
              onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
            />
          </div>
        </div>

        {lookupError && <AlertBanner tone="danger" title="Data pencarian belum lengkap" description={lookupError} />}

        <Button
          type="submit"
          style={{ background: 'var(--espresso)', color: '#fff', width: '100%' }}
        >
          <Search size={15} aria-hidden="true" />
          <span>Cek Status Dapur</span>
        </Button>
      </form>

      {!queryState.code ? (
        <div
          style={{
            background: 'var(--bg-subtle)',
            borderRadius: 12,
            padding: '12px 14px',
          }}
        >
          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-main)', marginBottom: 8 }}>
            Tahapan Status Produksi Cakevelys
          </div>
          <div className="cv-chip-row">
            {TRACKING_STAGES.map((stage, i) => (
              <span
                key={stage.key}
                style={{
                  fontSize: 11.5,
                  fontWeight: 600,
                  padding: '4px 9px',
                  borderRadius: 6,
                  background: i <= 2 ? 'var(--success-bg)' : 'var(--bg-surface)',
                  color: i <= 2 ? 'var(--success-text)' : 'var(--text-muted)',
                }}
              >
                {i + 1}. {stage.title}
              </span>
            ))}
          </div>
        </div>
      ) : !trackedOrder ? (
        <EmptyState
          title="Pesanan tidak ditemukan atau digit WA tidak cocok"
          description="Periksa kembali kode pesanan dan 4 digit terakhir nomor WhatsApp yang digunakan saat memesan."
        />
      ) : (
        <div className="stack-md tracking-result-stage">
          <div
            style={{
              padding: '14px 16px',
              background: 'var(--bg-canvas)',
              borderRadius: 12,
              border: '1px solid var(--border-soft)',
            }}
          >
            <div className="row-between" style={{ gap: 10 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 18, color: 'var(--primary)' }}>{trackedOrder.orderCode}</strong>
                  <button
                    type="button"
                    className={`copy-code-btn ${copiedCode ? 'is-copied' : ''}`.trim()}
                    onClick={() => handleCopyCode(trackedOrder.orderCode)}
                  >
                    {copiedCode ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                    <span>{copiedCode ? 'Tersalin' : 'Salin'}</span>
                  </button>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  {trackedOrder.items?.[0]?.name || 'Custom Cake'} · {formatDateId(trackedOrder.deliveryDate)} ({trackedOrder.deliveryTime || '13:00'} WIB)
                </div>
              </div>
              <div className="row-gap">
                {trackedOrder.isSameDay && <Badge tone="warning">Same-Day</Badge>}
                <Badge tone={paymentMeta?.tone || 'neutral'}>{paymentMeta?.label || trackedOrder.paymentStatus}</Badge>
                <Badge tone={orderMeta?.tone || 'neutral'}>{orderMeta?.label || trackedOrder.orderStatus}</Badge>
              </div>
            </div>

            {(trackedOrder.paymentStatus === 'pending_payment' || trackedOrder.paymentStatus === 'waiting_verification') &&
              onPayOrder && (
                <div style={{ marginTop: 12 }}>
                  <Button variant="primary" size="sm" onClick={() => onPayOrder(trackedOrder)}>
                    {trackedOrder.paymentStatus === 'waiting_verification'
                      ? 'Buka Bukti Transfer & Konfirmasi WhatsApp'
                      : 'Lanjutkan Pembayaran QRIS'}
                  </Button>
                </div>
              )}
          </div>

          <div>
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

            <div className="cv-chip-row">
              {TRACKING_STAGES.map((stage, idx) => {
                const Icon = stage.icon;
                const done = idx <= currentStageIndex;
                const active = idx === currentStageIndex;
                return (
                  <div
                    key={stage.key}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 10px',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: active ? 700 : 600,
                      background: active ? 'var(--primary-soft)' : done ? 'var(--success-bg)' : 'var(--bg-subtle)',
                      color: active ? 'var(--primary-hover)' : done ? 'var(--success-text)' : 'var(--text-muted)',
                      border: active ? '1px solid var(--primary)' : '1px solid transparent',
                    }}
                  >
                    <Icon size={13} aria-hidden="true" />
                    <span>{stage.title}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            style={{
              padding: '12px 14px',
              borderRadius: 10,
              background: 'var(--bg-subtle)',
              fontSize: 12.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div className="row-between">
              <span style={{ color: 'var(--text-muted)' }}>Total Tagihan</span>
              <strong style={{ color: 'var(--primary)' }}>{formatRupiah(trackedOrder.pricing?.total)}</strong>
            </div>
            <div className="row-between">
              <span style={{ color: 'var(--text-muted)' }}>Pengiriman / Ambil</span>
              <span>{trackedOrder.deliveryMethod}</span>
            </div>
            <div style={{ color: rescheduleEligibility.eligible ? 'var(--success-text)' : 'var(--cocoa-soft)', fontWeight: 600, marginTop: 2 }}>
              {rescheduleEligibility.reason}
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowRescheduleInfo((v) => !v)}
              style={{ marginTop: 4 }}
            >
              {showRescheduleInfo ? 'Tutup Kontak Ubah Jadwal' : 'Hubungi Admin untuk Ubah Jadwal'}
            </Button>
            {showRescheduleInfo && (
              <div className="stack-sm" style={{ paddingTop: 6, fontSize: 12, color: 'var(--cocoa-soft)' }}>
                <div>Instagram: <strong>@{currentTenant.instagram || 'cakevelys'}</strong></div>
                <div>Lokasi: <strong>{currentTenant.city || 'Banyumanik, Semarang'}</strong></div>
                <div>
                  Pesan WhatsApp: &ldquo;Halo Admin {currentTenant.name}, saya ingin ubah jadwal pesanan {trackedOrder.orderCode}.&rdquo;
                </div>
                <a
                  href={buildWhatsAppUrl(
                    currentTenant.whatsappNumber,
                    `Halo Admin ${currentTenant.name}, saya ingin mengajukan ubah jadwal (H-1) untuk pesanan ${trackedOrder.orderCode}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm"
                  style={{ background: 'var(--success-text)', color: '#fff', alignSelf: 'flex-start' }}
                >
                  <MessageCircle size={14} aria-hidden="true" />
                  <span>Chat WhatsApp Ubah Jadwal</span>
                </a>
              </div>
            )}
          </div>

          {orderComplaints.length > 0 && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                border: '1px solid var(--border-soft)',
                background: 'var(--bg-canvas)',
              }}
              className="stack-sm"
            >
              <div className="row-between">
                <strong style={{ fontSize: 13 }}>Status Komplain Pesanan ({orderComplaints.length})</strong>
                {onOpenComplaint && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onOpenComplaint(trackedOrder.orderCode, phoneLast4)}
                  >
                    Buka Halaman Komplain
                  </Button>
                )}
              </div>
              {orderComplaints.map((cmp) => (
                <div key={cmp.id} style={{ fontSize: 12.5, paddingTop: 6, borderTop: '1px solid var(--border-soft)' }}>
                  <div className="row-between" style={{ gap: 6, flexWrap: 'wrap' }}>
                    <strong>{cmp.category}</strong>
                    <div className="row-gap">
                      <Badge tone={cmp.resolutionType === 'refund_20' ? 'warning' : 'info'}>
                        {resolutionLabel(cmp.resolutionType)}
                      </Badge>
                      <Badge tone={cmp.status === 'open' ? 'danger' : 'success'}>
                        {cmp.status === 'open' ? 'Diproses Admin' : 'Selesai'}
                      </Badge>
                    </div>
                  </div>
                  <p style={{ marginTop: 4, color: 'var(--cocoa-soft)', whiteSpace: 'pre-line' }}>{cmp.description}</p>
                </div>
              ))}
            </div>
          )}

          {trackedOrder.paymentStatus === 'paid' && onOpenComplaint && (
            <div
              className="row-between"
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                border: '1px solid var(--border-soft)',
                background: 'var(--bg-surface)',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ fontSize: 12.5, color: 'var(--cocoa-soft)' }}>
                <strong style={{ display: 'block', color: 'var(--text-main)' }}>Ada kendala pada pesanan yang diterima?</strong>
                <span>Ajukan komplain produksi agar langsung masuk ke antrean admin dapur.</span>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => onOpenComplaint(trackedOrder.orderCode, phoneLast4)}
              >
                <MessageSquareWarning size={14} aria-hidden="true" />
                <span>Ajukan Komplain Produksi</span>
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  MessageSquareWarning,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  Wallet,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  formatDateId,
  formatRupiah,
} from '../../components/ui';
import { calculateRefund20, resolutionLabel } from '../crm/utils';
import { buildComplaintWaMessage, buildWhatsAppUrl } from '../../utils/whatsapp';

const COMPLAINT_CATEGORIES = [
  'Salah Rasa / Tekstur',
  'Salah Detail Dekorasi',
  'Salah Lettering / Tulisan',
  'Salah Ukuran / Bentuk',
  'Rusak Saat Pengiriman',
  'Lainnya',
];

const RESOLUTION_OPTIONS = [
  {
    key: 'remake',
    label: 'Buat Ulang / Ganti Produk',
    description: 'Kue dibuat ulang sesuai detail pesanan tanpa kompensasi tunai.',
    icon: RotateCcw,
  },
  {
    key: 'refund_20',
    label: 'Kompensasi Refund 20%',
    description: 'Pengembalian 20% dari harga produk dan biaya desain.',
    icon: Wallet,
  },
];

export default function CustomerComplaintPage({
  initialOrderCode = '',
  initialPhoneLast4 = '',
  onPayOrder,
  onBackToTrack,
}) {
  const { currentTenant, orders, complaints, trackOrderByCode, createComplaint } = useStore();

  const [inputCode, setInputCode] = useState(initialOrderCode || '');
  const [phoneLast4, setPhoneLast4] = useState(initialPhoneLast4 || '');
  const [queryState, setQueryState] = useState(() => {
    if (initialOrderCode && initialPhoneLast4 && initialPhoneLast4.length === 4) {
      return { code: initialOrderCode, last4: initialPhoneLast4, bypass: false };
    }
    if (initialOrderCode) {
      return { code: initialOrderCode, last4: '', bypass: true };
    }
    return { code: '', last4: '', bypass: false };
  });
  const [lookupError, setLookupError] = useState('');

  const [category, setCategory] = useState(COMPLAINT_CATEGORIES[0]);
  const [resolutionType, setResolutionType] = useState('remake');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedComplaint, setSubmittedComplaint] = useState(null);

  useEffect(() => {
    if (initialOrderCode) {
      setInputCode(initialOrderCode);
      setPhoneLast4(initialPhoneLast4 || '');
      setQueryState(
        initialPhoneLast4 && initialPhoneLast4.length === 4
          ? { code: initialOrderCode, last4: initialPhoneLast4, bypass: false }
          : { code: initialOrderCode, last4: '', bypass: true }
      );
      setLookupError('');
      setSubmittedComplaint(null);
    } else if (initialPhoneLast4) {
      setPhoneLast4((prev) => prev || initialPhoneLast4);
    }
  }, [initialOrderCode, initialPhoneLast4]);

  const verifiedOrder = useMemo(() => {
    if (!queryState.code) return null;
    return trackOrderByCode(queryState.code, queryState.last4, queryState.bypass);
  }, [queryState, trackOrderByCode, orders]);

  const orderComplaints = useMemo(() => {
    if (!verifiedOrder) return [];
    return complaints.filter(
      (item) => item.orderId === verifiedOrder.id || item.orderCode === verifiedOrder.orderCode
    );
  }, [complaints, verifiedOrder]);

  const estimatedRefund20 = verifiedOrder ? calculateRefund20(verifiedOrder) : 0;

  const handleVerifyOrder = (e) => {
    e.preventDefault();
    setLookupError('');
    setSubmittedComplaint(null);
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

  const handleSubmitComplaint = (e) => {
    e.preventDefault();
    setFormError('');
    if (!verifiedOrder || verifiedOrder.paymentStatus !== 'paid') return;

    if (description.trim().length < 10) {
      setFormError('Tolong tuliskan kronologi atau detail kendala minimal 10 karakter agar admin mudah menindaklanjuti.');
      return;
    }

    const created = createComplaint({
      orderId: verifiedOrder.id,
      orderCode: verifiedOrder.orderCode,
      customerId: verifiedOrder.customerId || '',
      customerName: verifiedOrder.customerName,
      category,
      description: description.trim(),
      resolutionType,
      compensationAmount: resolutionType === 'refund_20' ? estimatedRefund20 : 0,
      status: 'open',
    });

    setSubmittedComplaint(created);
    setDescription('');
    setCategory(COMPLAINT_CATEGORIES[0]);
    setResolutionType('remake');
  };

  const paymentMeta = verifiedOrder ? PAYMENT_STATUS_META[verifiedOrder.paymentStatus] : null;
  const orderMeta = verifiedOrder ? ORDER_STATUS_META[verifiedOrder.orderStatus] : null;
  const waComplaintUrl = submittedComplaint
    ? buildWhatsAppUrl(
        currentTenant.whatsappNumber,
        buildComplaintWaMessage({ complaint: submittedComplaint, order: verifiedOrder, tenant: currentTenant })
      )
    : '';

  return (
    <div className="stack-md" id="komplain-pelanggan">
      <div className="cv-subpage-header">
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', letterSpacing: '0.04em' }}>
          LAYANAN KOMPLAIN PRODUKSI
        </span>
        <h1 className="cv-section-h2" style={{ marginTop: 6 }}>
          Ajukan komplain atau pantau tindak lanjut pesananmu
        </h1>
        <p className="cv-section-sub" style={{ maxWidth: 680 }}>
          Laporan kendala kue yang kamu kirim di sini langsung terhubung ke menu <strong>Pelanggan &amp; Komplain</strong> di dashboard admin dapur {currentTenant.name} agar segera diproses.
        </p>
      </div>

      <div className="cv-utility-grid" style={{ alignItems: 'start' }}>
        <div className="stack-md">
          <Card
            title="1. Verifikasi Kode Pesanan"
            subtitle="Masukkan kode pesanan dan 4 digit terakhir WhatsApp saat memesan."
          >
            <form onSubmit={handleVerifyOrder} className="stack-sm">
              <div className="grid-2">
                <div className="field">
                  <label htmlFor="complaint-order-code">Kode Pesanan</label>
                  <input
                    id="complaint-order-code"
                    type="text"
                    className="input"
                    style={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.04em' }}
                    placeholder="Contoh: CV-2026-002"
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="complaint-phone-last4">4 Digit Terakhir WhatsApp</label>
                  <input
                    id="complaint-phone-last4"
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

              {lookupError && <AlertBanner tone="danger" title="Data verifikasi belum lengkap" description={lookupError} />}

              <Button type="submit" style={{ background: 'var(--espresso)', color: '#fff', width: '100%' }}>
                <Search size={15} aria-hidden="true" />
                <span>Verifikasi Pesanan</span>
              </Button>
            </form>
          </Card>

          <Card
            title="Ketentuan Garansi Produksi"
            subtitle="Alur penanganan kendala terpisah dari pembatalan pesanan."
          >
            <div className="stack-sm" style={{ fontSize: 13.5, color: 'var(--cocoa-soft)', lineHeight: 1.6 }}>
              <div className="row-gap" style={{ alignItems: 'flex-start' }}>
                <ShieldAlert size={16} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
                <span>
                  Berlaku untuk pesanan berstatus <strong>Lunas</strong> apabila terjadi kesalahan rasa, dekorasi, tulisan, ukuran, atau kerusakan pengiriman.
                </span>
              </div>
              <div className="row-gap" style={{ alignItems: 'flex-start' }}>
                <RotateCcw size={16} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
                <span>
                  Opsi penyelesaian: <strong>Buat Ulang / Ganti Produk</strong> atau <strong>Kompensasi 20%</strong> (dihitung otomatis dari harga produk + biaya desain).
                </span>
              </div>
              {onBackToTrack && (
                <div style={{ paddingTop: 6 }}>
                  <Button type="button" variant="secondary" size="sm" onClick={() => onBackToTrack(inputCode, phoneLast4)}>
                    Kembali ke Halaman Lacak Pesanan
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="stack-md">
          {!queryState.code ? (
            <Card title="2. Form & Status Komplain">
              <EmptyState
                title="Verifikasi pesananmu terlebih dahulu"
                description="Setelah kode pesanan dan 4 digit WhatsApp cocok, form pengajuan komplain dan riwayat tindak lanjut admin akan tampil di sini."
              />
            </Card>
          ) : !verifiedOrder ? (
            <Card title="2. Hasil Verifikasi">
              <EmptyState
                title="Pesanan tidak ditemukan atau digit WA tidak cocok"
                description="Periksa kembali kode pesanan dan 4 digit terakhir nomor WhatsApp yang kamu gunakan saat checkout."
              />
            </Card>
          ) : (
            <>
              <Card
                title={`Pesanan ${verifiedOrder.orderCode}`}
                subtitle={`${verifiedOrder.items?.[0]?.name || 'Custom Cake'} · ${formatDateId(verifiedOrder.deliveryDate)} (${verifiedOrder.deliveryTime || '13:00'} WIB)`}
                action={
                  <div className="row-gap">
                    <Badge tone={paymentMeta?.tone || 'neutral'}>{paymentMeta?.label || verifiedOrder.paymentStatus}</Badge>
                    <Badge tone={orderMeta?.tone || 'neutral'}>{orderMeta?.label || verifiedOrder.orderStatus}</Badge>
                  </div>
                }
              >
                <div className="row-between" style={{ fontSize: 13 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Pemesan</span>
                  <strong>{verifiedOrder.customerName}</strong>
                </div>
                <div className="row-between" style={{ fontSize: 13, marginTop: 6 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Total Tagihan</span>
                  <strong style={{ color: 'var(--primary)' }}>{formatRupiah(verifiedOrder.pricing?.total)}</strong>
                </div>
              </Card>

              {submittedComplaint && (
                <Card title="Komplain Berhasil Dikirim ke Admin">
                  <div className="stack-md">
                    <AlertBanner
                      tone="success"
                      title={`Laporan untuk ${submittedComplaint.orderCode} sudah masuk`}
                      description="Komplainmu otomatis muncul di menu Pelanggan & Komplain admin dapur. Kamu juga dapat mengirim notifikasi langsung lewat WhatsApp di bawah."
                    />
                    <a
                      href={waComplaintUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn"
                      style={{ background: 'var(--success-text)', color: '#fff', width: '100%', justifyContent: 'center' }}
                    >
                      <MessageCircle size={16} aria-hidden="true" />
                      <span>Kirim Detail Komplain ke WhatsApp Admin</span>
                    </a>
                  </div>
                </Card>
              )}

              {verifiedOrder.paymentStatus !== 'paid' ? (
                <Card title="2. Pengajuan Komplain Belum Tersedia">
                  <AlertBanner
                    tone="warning"
                    title="Pesanan belum berstatus Lunas"
                    description="Komplain produksi hanya berlaku untuk pesanan yang sudah terverifikasi Lunas. Jika ingin melanjutkan pembayaran atau ubah jadwal H-1, gunakan tombol di bawah."
                  />
                  {onPayOrder && (
                    <div style={{ marginTop: 12 }}>
                      <Button variant="primary" size="sm" onClick={() => onPayOrder(verifiedOrder)}>
                        Buka Pembayaran QRIS &amp; Konfirmasi WA
                      </Button>
                    </div>
                  )}
                </Card>
              ) : (
                <Card
                  title="2. Ajukan Komplain Produksi"
                  subtitle="Laporan langsung masuk ke antrean Admin Pelanggan & Komplain."
                >
                  <form onSubmit={handleSubmitComplaint} className="stack-md">
                    {formError && <AlertBanner tone="danger" title="Periksa isi laporan" description={formError} />}

                    <div className="field">
                      <label htmlFor="cust-complaint-category">Kategori Kendala *</label>
                      <select
                        id="cust-complaint-category"
                        className="select"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                      >
                        {COMPLAINT_CATEGORIES.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--cocoa)', marginBottom: 8 }}>
                        Pilihan Penyelesaian *
                      </span>
                      <div className="grid-2">
                        {RESOLUTION_OPTIONS.map((opt) => {
                          const Icon = opt.icon;
                          const active = resolutionType === opt.key;
                          return (
                            <button
                              key={opt.key}
                              type="button"
                              onClick={() => setResolutionType(opt.key)}
                              style={{
                                textAlign: 'left',
                                cursor: 'pointer',
                                border: `1px solid ${active ? 'var(--primary)' : 'var(--border-soft)'}`,
                                borderRadius: 'var(--radius-sm)',
                                padding: 12,
                                background: active ? 'var(--primary-soft)' : 'var(--bg-surface)',
                              }}
                            >
                              <div className="row-gap" style={{ marginBottom: 4 }}>
                                <Icon size={15} style={{ color: 'var(--primary)' }} aria-hidden="true" />
                                <strong style={{ fontSize: 13, color: 'var(--text-main)' }}>{opt.label}</strong>
                              </div>
                              <p style={{ fontSize: 12, color: 'var(--cocoa-soft)' }}>{opt.description}</p>
                              {opt.key === 'refund_20' && (
                                <strong style={{ display: 'block', marginTop: 6, fontSize: 12.5, color: 'var(--primary)' }}>
                                  Estimasi: {formatRupiah(estimatedRefund20)}
                                </strong>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="field">
                      <label htmlFor="cust-complaint-desc">Detail Kendala yang Ditemukan *</label>
                      <textarea
                        id="cust-complaint-desc"
                        className="textarea"
                        rows={4}
                        placeholder="Jelaskan kendala pada rasa, tulisan, dekorasi, atau kondisi kue saat diterima."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </div>

                    <Button type="submit" variant="primary" style={{ width: '100%' }}>
                      <Send size={15} aria-hidden="true" />
                      <span>Kirim Komplain ke Admin Dapur</span>
                    </Button>
                  </form>
                </Card>
              )}

              <Card
                title={`Riwayat Komplain Pesanan (${orderComplaints.length})`}
                subtitle="Status diperbarui otomatis saat admin menindaklanjuti di menu Pelanggan & Komplain."
              >
                {orderComplaints.length === 0 ? (
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    Belum ada laporan komplain untuk pesanan {verifiedOrder.orderCode}.
                  </p>
                ) : (
                  <div className="stack-sm">
                    {orderComplaints.map((cmp) => {
                      const isOpen = cmp.status === 'open';
                      return (
                        <div
                          key={cmp.id}
                          style={{
                            border: '1px solid var(--border-soft)',
                            borderRadius: 10,
                            padding: 12,
                            background: 'var(--bg-canvas)',
                          }}
                        >
                          <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
                            <div className="row-gap">
                              <MessageSquareWarning size={14} style={{ color: 'var(--primary)' }} aria-hidden="true" />
                              <strong style={{ fontSize: 13 }}>{cmp.category}</strong>
                            </div>
                            <div className="row-gap">
                              <Badge tone={cmp.resolutionType === 'refund_20' ? 'warning' : 'info'}>
                                {resolutionLabel(cmp.resolutionType)}
                              </Badge>
                              <Badge tone={isOpen ? 'danger' : 'success'}>
                                {isOpen ? 'Menunggu Tindak Lanjut Admin' : 'Selesai Ditangani'}
                              </Badge>
                            </div>
                          </div>
                          <p style={{ marginTop: 8, fontSize: 13, whiteSpace: 'pre-line', color: 'var(--text-main)' }}>
                            {cmp.description}
                          </p>
                          <div className="row-between" style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                            <span>Diajukan: {formatDateId(cmp.createdAt)}</span>
                            <strong style={{ color: cmp.compensationAmount > 0 ? 'var(--primary)' : 'var(--text-muted)' }}>
                              {cmp.resolutionType === 'refund_20'
                                ? `Kompensasi ${formatRupiah(cmp.compensationAmount)}`
                                : 'Buat ulang produk'}
                            </strong>
                          </div>
                          {!isOpen && (
                            <div
                              style={{
                                marginTop: 8,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                fontSize: 12,
                                color: 'var(--success-text)',
                                fontWeight: 600,
                              }}
                            >
                              <CheckCircle2 size={14} aria-hidden="true" />
                              <span>Kasus telah ditandai selesai oleh admin dapur.</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

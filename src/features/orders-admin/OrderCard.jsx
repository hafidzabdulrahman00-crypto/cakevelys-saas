import React, { useState } from 'react';
import { Badge, Button, formatRupiah, formatDateId, PAYMENT_STATUS_META, ORDER_STATUS_META } from '../../components/ui';

const KITCHEN_STEPS = [
  { key: 'unprocessed', label: '1. Antrean Dapur', desc: 'Menunggu antrean oven/baking' },
  { key: 'in_progress', label: '2. Sedang Dibuat', desc: 'Baking & dekorasi kue' },
  { key: 'ready_to_deliver', label: '3. Siap Kirim', desc: 'Packaging & tunggu kurir' },
  { key: 'completed', label: '4. Selesai', desc: 'Diterima pelanggan' },
];

export default function OrderCard({
  order,
  onVerifyPayment,
  onMarkExpired,
  onUpdateStatus,
  onOpenReschedule,
  onViewProof,
  onViewReference,
  onOpenComplaintForm,
}) {
  const [showCostDetails, setShowCostDetails] = useState(false);

  const paymentMeta = PAYMENT_STATUS_META[order.paymentStatus] || {
    label: order.paymentStatus,
    tone: 'neutral',
  };
  const orderMeta = ORDER_STATUS_META[order.orderStatus] || {
    label: order.orderStatus,
    tone: 'neutral',
  };

  const isPaid = order.paymentStatus === 'paid';
  const isWaitingVerification = order.paymentStatus === 'waiting_verification';
  const isPending = order.paymentStatus === 'pending_payment';
  const isExpired = order.paymentStatus === 'expired';

  // Urutan indeks tahapan pengerjaan dapur
  const currentStepIndex = KITCHEN_STEPS.findIndex((s) => s.key === order.orderStatus);

  const handleNextStatus = () => {
    if (!isPaid) return;
    if (order.orderStatus === 'unprocessed') {
      onUpdateStatus(order.id, 'in_progress');
    } else if (order.orderStatus === 'in_progress') {
      onUpdateStatus(order.id, 'ready_to_deliver');
    } else if (order.orderStatus === 'ready_to_deliver') {
      onUpdateStatus(order.id, 'completed');
    }
  };

  const nextStatusLabel =
    order.orderStatus === 'unprocessed'
      ? 'Mulai Kerjakan di Dapur →'
      : order.orderStatus === 'in_progress'
      ? 'Kue Selesai & Siap Kirim →'
      : order.orderStatus === 'ready_to_deliver'
      ? 'Tandai Pesanan Selesai ✓'
      : null;

  return (
    <div
      id={`order-card-${order.id}`}
      style={{
        background: 'var(--bg-surface)',
        border: isWaitingVerification
          ? '2px solid var(--info-text)'
          : isPaid && order.orderStatus !== 'completed'
          ? '1px solid var(--primary-soft)'
          : '1px solid var(--border-soft)',
        borderRadius: 'var(--radius-md)',
        boxShadow: isWaitingVerification ? '0 4px 14px rgba(24, 87, 148, 0.12)' : 'var(--shadow-sm)',
        padding: 18,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        position: 'relative',
        transition: 'all 0.2s ease',
      }}
    >
      {/* Highlight Pita jika Menunggu Verifikasi Pembayaran */}
      {isWaitingVerification && (
        <div
          style={{
            position: 'absolute',
            top: -10,
            right: 18,
            background: 'var(--info-text)',
            color: '#fff',
            fontSize: 11,
            fontWeight: 800,
            padding: '3px 10px',
            borderRadius: 999,
            boxShadow: '0 2px 6px rgba(24, 87, 148, 0.25)',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          ⚡ Perlu Verifikasi Bukti QRIS
        </div>
      )}

      {/* Baris Atas: Kode Order, Tanggal & Metode Kirim */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: 16,
                fontWeight: 800,
                color: 'var(--primary)',
                fontFamily: 'monospace',
                background: 'var(--primary-soft)',
                padding: '2px 8px',
                borderRadius: 6,
              }}
            >
              {order.orderCode}
            </span>
            <Badge tone={paymentMeta.tone}>{paymentMeta.label}</Badge>
            <Badge tone={orderMeta.tone}>Dapur: {orderMeta.label}</Badge>
            {order.isSameDay && <Badge tone="warning">⚡ Same-Day</Badge>}
          </div>

          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
            Dipesan: {order.createdAt || '-'}
          </div>
        </div>

        {/* Jadwal Pengiriman */}
        <div style={{ textAlign: 'right', fontSize: 13 }}>
          <div style={{ color: 'var(--cocoa-soft)', fontSize: 12 }}>Jadwal Kirim / Ambil:</div>
          <div style={{ fontWeight: 800, color: 'var(--cocoa)', fontSize: 15 }}>
            {formatDateId(order.deliveryDate)} • Jam {order.deliveryTime || '13:00'}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            Metode: <strong>{order.deliveryMethod || 'Kurir Instant'}</strong>
          </div>
        </div>
      </div>

      {/* Grid Informasi: Pelanggan & Produk */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 14,
          background: 'var(--bg-subtle)',
          borderRadius: 'var(--radius-sm)',
          padding: 14,
        }}
      >
        {/* Kolom 1: Profil Pelanggan */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--cocoa-soft)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            👤 Data Pemesan
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--cocoa)' }}>
            {order.customerName}
          </div>
          <div style={{ fontSize: 13, color: 'var(--cocoa-soft)', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div>📸 Instagram: <strong>{order.customerInstagram || '-'}</strong></div>
            {order.customerPhone && <div>📱 WhatsApp: <strong>{order.customerPhone}</strong></div>}
            {order.paymentDeadline && !isPaid && !isExpired && (
              <div style={{ color: 'var(--danger-text)', fontSize: 12, marginTop: 4 }}>
                ⏳ Batas Bayar: <strong>{order.paymentDeadline}</strong>
              </div>
            )}
          </div>
        </div>

        {/* Kolom 2: Rincian Kue & Lettering */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--cocoa-soft)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            🎂 Detail Produk & Dapur
          </div>
          {order.items?.map((item, idx) => (
            <div key={idx} style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <div style={{ fontWeight: 700, color: 'var(--cocoa)' }}>
                {item.name} {item.size ? `(${item.size})` : ''}
              </div>
              <div style={{ color: 'var(--cocoa-soft)' }}>
                Varian Rasa: <strong>{item.flavor || '-'}</strong>
              </div>
              <div
                style={{
                  background: '#fff',
                  border: '1px solid var(--border-soft)',
                  padding: '6px 10px',
                  borderRadius: 6,
                  color: 'var(--primary)',
                  fontSize: 12,
                }}
              >
                <strong>Lettering Ucapan:</strong> &ldquo;{item.inscription || item.cakeText || '-'}&rdquo;
              </div>
              {item.addonsNote && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Tambahan: {item.addonsNote}
                </div>
              )}
              <div style={{ fontSize: 11, color: 'var(--cocoa-soft)', marginTop: 2 }}>
                ⏱️ Estimasi Waktu Dapur: <strong>{item.estimatedHours || 3.5} jam</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tombol Preview Visual: Foto Referensi Desain & Bukti Transfer QRIS */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {/* Tombol Bukti Transfer QRIS */}
        <button
          type="button"
          onClick={() => onViewProof(order)}
          style={{
            flex: '1 1 180px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 12px',
            borderRadius: 'var(--radius-sm)',
            border: order.paymentProofName ? '1px solid var(--info-border)' : '1px dashed var(--border-strong)',
            background: order.paymentProofName ? 'var(--info-bg)' : 'var(--bg-canvas)',
            cursor: 'pointer',
            fontSize: 12,
            fontFamily: 'inherit',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>🧾</span>
            <span style={{ fontWeight: 600, color: 'var(--cocoa)' }}>Bukti Transfer QRIS</span>
          </div>
          {order.paymentProofName ? (
            <Badge tone="info">Lihat Bukti</Badge>
          ) : (
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Belum Unggah</span>
          )}
        </button>

        {/* Tombol Foto Referensi Desain */}
        <button
          type="button"
          onClick={() => onViewReference(order)}
          style={{
            flex: '1 1 180px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 12px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-soft)',
            background: 'var(--bg-canvas)',
            cursor: 'pointer',
            fontSize: 12,
            fontFamily: 'inherit',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>🎨</span>
            <span style={{ fontWeight: 600, color: 'var(--cocoa)' }}>Referensi Desain Kue</span>
          </div>
          <Badge tone="neutral">Detail Desain</Badge>
        </button>
      </div>

      {/* Rincian 4 Komponen Biaya (Accordion / Toggle) */}
      <div
        style={{
          border: '1px solid var(--border-soft)',
          borderRadius: 'var(--radius-sm)',
          overflow: 'hidden',
        }}
      >
        <button
          type="button"
          onClick={() => setShowCostDetails(!showCostDetails)}
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 14px',
            background: 'var(--bg-subtle)',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: 13,
            fontWeight: 700,
            color: 'var(--cocoa)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>💰 Breakdown 4 Komponen Biaya:</span>
            <span style={{ fontSize: 15, color: 'var(--primary)', fontWeight: 800 }}>
              {formatRupiah(order.pricing?.total || 0)}
            </span>
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {showCostDetails ? '▲ Tutup Rincian' : '▼ Buka Rincian Biaya'}
          </span>
        </button>

        {showCostDetails && (
          <div style={{ padding: '12px 16px', background: '#fff', fontSize: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>1. Harga Pokok Kue (Base Cake):</span>
              <strong>{formatRupiah(order.pricing?.basePrice || 0)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>2. Ongkos Desain & Kerumitan Dekorasi:</span>
              <strong>{formatRupiah(order.pricing?.designFee || 0)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>3. Ongkos Kirim ({order.deliveryMethod || 'Kurir'}):</span>
              <strong>{formatRupiah(order.pricing?.deliveryFee || 0)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>4. Biaya Tambahan / Lilin / Aksesoris:</span>
              <strong>{formatRupiah(order.pricing?.addonsFee || 0)}</strong>
            </div>
            <div
              style={{
                borderTop: '1px dashed var(--border-soft)',
                paddingTop: 8,
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13,
                fontWeight: 800,
                color: 'var(--cocoa)',
              }}
            >
              <span>Total Full Payment:</span>
              <span style={{ color: 'var(--primary)' }}>{formatRupiah(order.pricing?.total || 0)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Stepper Status Pengerjaan Dapur (unprocessed -> in_progress -> ready_to_deliver -> completed) */}
      <div
        style={{
          background: isPaid ? 'var(--bg-subtle)' : '#fdfaf6',
          borderRadius: 'var(--radius-sm)',
          padding: 14,
          border: '1px solid var(--border-soft)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--cocoa-soft)', textTransform: 'uppercase' }}>
            🍳 Alur Produksi Dapur (Khusus Order Lunas)
          </span>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--cocoa)' }}>
            Status Saat Ini: <strong>{orderMeta.label}</strong>
          </span>
        </div>

        {/* Stepper Visual Bullets */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, position: 'relative' }}>
          {KITCHEN_STEPS.map((step, idx) => {
            const isCompleted = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;
            return (
              <div
                key={step.key}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 4,
                }}
              >
                <div
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    background: isCurrent
                      ? 'var(--primary)'
                      : isCompleted
                      ? 'var(--success-text)'
                      : 'var(--border-strong)',
                    color: '#fff',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  {isCompleted ? '✓' : idx + 1}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: isCurrent ? 700 : 500,
                    color: isCurrent ? 'var(--cocoa)' : 'var(--text-muted)',
                    lineHeight: 1.2,
                  }}
                >
                  {step.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* Notifikasi jika pesanan belum lunas */}
        {!isPaid ? (
          <div
            style={{
              fontSize: 12,
              color: 'var(--warning-text)',
              background: 'var(--warning-bg)',
              border: '1px solid var(--warning-border)',
              padding: '6px 10px',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            ⚠️ Pesanan belum masuk jadwal produksi aktif sebelum status pembayaran diverifikasi Lunas.
          </div>
        ) : (
          /* Tombol Next Step Produksi */
          nextStatusLabel && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
              <Button size="sm" variant="primary" onClick={handleNextStatus}>
                {nextStatusLabel}
              </Button>
            </div>
          )
        )}
      </div>

      {/* Baris Tombol Aksi Admin */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
          borderTop: '1px solid var(--border-soft)',
          paddingTop: 12,
        }}
      >
        {/* Tombol Aksi Verifikasi Pembayaran */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(isWaitingVerification || isPending) && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => onVerifyPayment(order.id)}
              style={{ backgroundColor: 'var(--success-text)' }}
            >
              ✓ Verifikasi 1-Klik: Lunas
            </Button>
          )}

          {isPending && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => onMarkExpired(order.id)}
            >
              Tandai Kedaluwarsa
            </Button>
          )}
        </div>

        {/* Tombol Reschedule & Komplain CRM */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onOpenReschedule(order)}
          >
            📅 Reschedule (Maks. H-1)
          </Button>

          {isPaid && onOpenComplaintForm && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onOpenComplaintForm(order)}
              style={{ color: 'var(--cocoa-soft)' }}
            >
              ⚠️ Komplain Produksi
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

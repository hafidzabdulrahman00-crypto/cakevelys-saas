import React from 'react';
import { Button, Badge, formatRupiah } from '../../components/ui';

export default function ProofModal({ isOpen, onClose, title, type, data }) {
  if (!isOpen || !data) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(45, 34, 27, 0.65)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--bg-surface)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-md)',
          maxWidth: 480,
          width: '100%',
          overflow: 'hidden',
          border: '1px solid var(--border-soft)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-soft)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 18 }}>{type === 'proof' ? '🧾' : '🎨'}</span>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--cocoa)' }}>
              {title || (type === 'proof' ? 'Bukti Pembayaran QRIS' : 'Foto Referensi Desain')}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 20,
              cursor: 'pointer',
              color: 'var(--cocoa-soft)',
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        <div style={{ padding: 20 }}>
          {type === 'proof' ? (
            <div
              style={{
                background: '#fdfbf7',
                border: '1px dashed var(--border-strong)',
                borderRadius: 'var(--radius-md)',
                padding: 18,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Status Transaksi</span>
                <Badge tone={data.paymentStatus === 'paid' ? 'success' : 'info'}>
                  {data.paymentStatus === 'paid' ? '✓ Lunas Terverifikasi' : '⏳ Menunggu Verifikasi'}
                </Badge>
              </div>

              <div
                style={{
                  textAlign: 'center',
                  padding: '14px 0',
                  borderTop: '1px solid var(--border-soft)',
                  borderBottom: '1px solid var(--border-soft)',
                }}
              >
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Nominal Pembayaran (Full Payment)</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--cocoa)', marginTop: 4 }}>
                  {formatRupiah(data.pricing?.total || 0)}
                </div>
                <div style={{ fontSize: 11, color: 'var(--cocoa-soft)', marginTop: 4 }}>
                  Metode: QRIS Dinamis (Opsi 2 - EMVCo CRC16)
                </div>
              </div>

              <div style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Kode Pesanan:</span>
                  <strong>{data.orderCode}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Nama Pengunggah:</span>
                  <span>{data.customerName}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Nama File Bukti:</span>
                  <span style={{ fontFamily: 'monospace', color: 'var(--primary)' }}>
                    {data.paymentProofName || 'bukti-qris.jpg'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Waktu Masuk:</span>
                  <span>{data.createdAt || '-'}</span>
                </div>
              </div>

              <div
                style={{
                  background: 'var(--success-bg)',
                  border: '1px solid var(--success-border)',
                  color: 'var(--success-text)',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 11,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span>🔒</span>
                <span>Bukti bayar terekam aman di sistem Cakevelys SaaS Cloudflare D1.</span>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {data.referenceImageUrl ? (
                <div
                  style={{
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    border: '1px solid var(--border-soft)',
                    maxHeight: 320,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#f8f4ee',
                  }}
                >
                  <img
                    src={data.referenceImageUrl}
                    alt="Referensi Desain Kue"
                    style={{ maxWidth: '100%', maxHeight: 320, objectFit: 'contain' }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    background: 'var(--bg-blush)',
                    border: '1px dashed var(--primary)',
                    borderRadius: 'var(--radius-md)',
                    padding: 30,
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span style={{ fontSize: 40 }}>🎂</span>
                  <div style={{ fontWeight: 700, color: 'var(--cocoa)' }}>Desain Kue Custom Standar</div>
                  <div style={{ fontSize: 12, color: 'var(--cocoa-soft)', maxWidth: 280 }}>
                    Pelanggan tidak mengunggah gambar eksternal; pesanan mengikuti deskripsi varian rasa dan teks ucapan kue di formulir.
                  </div>
                </div>
              )}

              <div
                style={{
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: 12,
                  fontSize: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ fontWeight: 700, color: 'var(--cocoa)' }}>Detail Tulisan & Catatan Dekorasi:</div>
                {data.items?.map((item, idx) => (
                  <div key={idx} style={{ paddingLeft: 8, borderLeft: '2px solid var(--primary)' }}>
                    <div><strong>Produk:</strong> {item.name} ({item.flavor || '-'})</div>
                    {item.inscription && (
                      <div style={{ color: 'var(--primary)', fontWeight: 600 }}>
                        <strong>Lettering:</strong> &ldquo;{item.inscription}&rdquo;
                      </div>
                    )}
                    {item.addonsNote && (
                      <div style={{ color: 'var(--text-muted)' }}>
                        <strong>Catatan/Topper:</strong> {item.addonsNote}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div
          style={{
            padding: '12px 20px',
            borderTop: '1px solid var(--border-soft)',
            display: 'flex',
            justifyContent: 'flex-end',
            background: 'var(--bg-subtle)',
          }}
        >
          <Button variant="secondary" size="sm" onClick={onClose}>
            Tutup
          </Button>
        </div>
      </div>
    </div>
  );
}

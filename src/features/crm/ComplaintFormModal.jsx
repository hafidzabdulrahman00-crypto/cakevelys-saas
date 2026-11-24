import React, { useState, useEffect } from 'react';
import { Button, Badge, formatRupiah, formatDateId } from '../../components/ui';

const COMPLAINT_CATEGORIES = [
  'Salah Huruf / Lettering Kue',
  'Salah Varian Rasa / Isian',
  'Kerusakan Dekorasi / Cacat Fisik',
  'Keterlambatan Produksi Dapur',
  'Kemasan / Packaging Rusak',
  'Lainnya',
];

export default function ComplaintFormModal({ isOpen, onClose, orders, onCreateComplaint, initialOrder }) {
  if (!isOpen) return null;

  // Daftar pesanan yang dapat dikomplain (terutama yang sudah lunas atau selesai)
  const eligibleOrders = orders.filter((o) => o.paymentStatus !== 'expired');

  const [selectedOrderId, setSelectedOrderId] = useState(initialOrder?.id || eligibleOrders[0]?.id || '');
  const [category, setCategory] = useState(COMPLAINT_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [resolutionType, setResolutionType] = useState('refund_20'); // 'refund_20' | 'remake'
  const [customAmount, setCustomAmount] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const currentSelectedOrder = eligibleOrders.find((o) => o.id === selectedOrderId) || initialOrder || null;

  // Hitung patokan kompensasi 20% otomatis dari total harga pesanan
  const orderTotal = currentSelectedOrder?.pricing?.total || 0;
  const calculated20Percent = Math.round(orderTotal * 0.2);

  // Set nilai awal kompensasi saat order berganti
  useEffect(() => {
    if (resolutionType === 'refund_20') {
      setCustomAmount(String(calculated20Percent));
    } else {
      setCustomAmount('0');
    }
  }, [selectedOrderId, resolutionType, calculated20Percent]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!currentSelectedOrder) {
      setErrorMsg('Pilih pesanan yang terkait dengan komplain.');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('Deskripsi komplain kesalahan produksi wajib diisi.');
      return;
    }

    const finalCompensation =
      resolutionType === 'refund_20' ? Number(customAmount) || calculated20Percent : 0;

    onCreateComplaint({
      orderId: currentSelectedOrder.id,
      orderCode: currentSelectedOrder.orderCode,
      customerId: currentSelectedOrder.customerId,
      customerName: currentSelectedOrder.customerName,
      category,
      description: description.trim(),
      resolutionType,
      compensationAmount: finalCompensation,
      status: 'open',
    });

    onClose();
  };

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
          maxWidth: 540,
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
            <span style={{ fontSize: 18 }}>⚠️</span>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--cocoa)' }}>
              Pencatatan Komplain Kesalahan Produksi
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

        <form onSubmit={handleSubmit} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Banner Aturan Bisnis */}
          <div
            style={{
              background: 'var(--info-bg)',
              border: '1px solid var(--info-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px 12px',
              fontSize: 12,
              color: 'var(--info-text)',
            }}
          >
            <strong>💡 Perhatian Sesuai Aturan Bisnis Cakevelys:</strong>
            <div style={{ marginTop: 2 }}>
              Modul ini <strong>khusus kesalahan produksi dapur</strong> (salah huruf, salah rasa, rusak), terpisah dari aturan tidak ada cancel/refund pesanan sepihak oleh pelanggan.
            </div>
          </div>

          {errorMsg && (
            <div
              style={{
                background: 'var(--danger-bg)',
                border: '1px solid var(--danger-border)',
                color: 'var(--danger-text)',
                padding: '8px 12px',
                borderRadius: 'var(--radius-sm)',
                fontSize: 12,
              }}
            >
              {errorMsg}
            </div>
          )}

          {/* Pilih Pesanan Terkait */}
          <div className="field">
            <label htmlFor="orderSelect">Pilih Pesanan yang Dikomplain *</label>
            <select
              id="orderSelect"
              className="select"
              value={selectedOrderId}
              onChange={(e) => setSelectedOrderId(e.target.value)}
              required
            >
              {eligibleOrders.map((ord) => (
                <option key={ord.id} value={ord.id}>
                  {ord.orderCode} — {ord.customerName} ({formatDateId(ord.deliveryDate)}) [
                  {formatRupiah(ord.pricing?.total || 0)}]
                </option>
              ))}
            </select>
          </div>

          {/* Detail Pesanan Terpilih */}
          {currentSelectedOrder && (
            <div
              style={{
                background: 'var(--bg-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: 12,
                fontSize: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Nama Pemesan:</span>
                <strong>{currentSelectedOrder.customerName} ({currentSelectedOrder.customerInstagram || '-'})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Produk:</span>
                <span>
                  {currentSelectedOrder.items?.[0]?.name} ({currentSelectedOrder.items?.[0]?.flavor || '-'})
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Total Pembayaran Pesanan:</span>
                <span style={{ fontWeight: 800, color: 'var(--primary)' }}>
                  {formatRupiah(orderTotal)}
                </span>
              </div>
            </div>
          )}

          {/* Kategori Komplain */}
          <div className="field">
            <label htmlFor="complaintCategory">Kategori Kesalahan Produksi *</label>
            <select
              id="complaintCategory"
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {COMPLAINT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Deskripsi Kesalahan */}
          <div className="field">
            <label htmlFor="complaintDesc">Deskripsi Kejadian / Kesalahan Dapur *</label>
            <textarea
              id="complaintDesc"
              className="textarea"
              rows={3}
              placeholder="Jelaskan detail kesalahan, misalnya: Lettering nama terbalik, varian rasa tertukar dari Belgian Chocolate ke Vanilla, dekorasi bunga hancur saat kurir..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          {/* Pilihan Opsi Resolusi: Remake vs Refund 20% */}
          <div className="field">
            <label>Opsi Penyelesaian (Sesuai SOP Cakevelys)</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginTop: 4 }}>
              {/* Opsi 1: Refund 20% */}
              <div
                onClick={() => setResolutionType('refund_20')}
                style={{
                  border: resolutionType === 'refund_20' ? '2px solid var(--primary)' : '1px solid var(--border-soft)',
                  background: resolutionType === 'refund_20' ? 'var(--primary-soft)' : '#fff',
                  borderRadius: 'var(--radius-sm)',
                  padding: 12,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="radio"
                    name="resolution"
                    checked={resolutionType === 'refund_20'}
                    onChange={() => setResolutionType('refund_20')}
                  />
                  <strong style={{ fontSize: 13, color: 'var(--cocoa)' }}>Kompensasi 20% (Refund)</strong>
                </div>
                <div style={{ fontSize: 11, color: 'var(--cocoa-soft)' }}>
                  Pengembalian dana ±20% harga produk sebagai kompensasi goodwill.
                </div>
              </div>

              {/* Opsi 2: Buat Ulang (Remake) */}
              <div
                onClick={() => setResolutionType('remake')}
                style={{
                  border: resolutionType === 'remake' ? '2px solid var(--primary)' : '1px solid var(--border-soft)',
                  background: resolutionType === 'remake' ? 'var(--primary-soft)' : '#fff',
                  borderRadius: 'var(--radius-sm)',
                  padding: 12,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="radio"
                    name="resolution"
                    checked={resolutionType === 'remake'}
                    onChange={() => setResolutionType('remake')}
                  />
                  <strong style={{ fontSize: 13, color: 'var(--cocoa)' }}>Buat Ulang (Remake)</strong>
                </div>
                <div style={{ fontSize: 11, color: 'var(--cocoa-soft)' }}>
                  Dapur membuatkan kue baru pengganti secara gratis.
                </div>
              </div>
            </div>
          </div>

          {/* Input Nominal Kompensasi jika opsi refund_20 */}
          {resolutionType === 'refund_20' ? (
            <div
              style={{
                background: 'var(--warning-bg)',
                border: '1px solid var(--warning-border)',
                borderRadius: 'var(--radius-sm)',
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--warning-text)' }}>
                  Patokan Hitungan 20% dari Total ({formatRupiah(orderTotal)}):
                </span>
                <Badge tone="warning">{formatRupiah(calculated20Percent)}</Badge>
              </div>

              <div className="field">
                <label htmlFor="compensationInput" style={{ fontSize: 12 }}>
                  Nominal Kompensasi yang Diberikan ke Pelanggan (Rp):
                </label>
                <input
                  id="compensationInput"
                  type="number"
                  className="input"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder={String(calculated20Percent)}
                  required
                />
                <div className="field-hint" style={{ fontSize: 11 }}>
                  ⚠️ Nominal kompensasi ini otomatis tercatat di Laporan Keuangan Back-Office (SCM & Finance Anggota 4) sebagai pengurang laba bersih.
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                background: 'var(--bg-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '10px 12px',
                fontSize: 12,
                color: 'var(--cocoa-soft)',
              }}
            >
              ℹ️ Opsi <strong>Buat Ulang</strong>: Tidak ada kompensasi dana tunai (Rp 0). Dapur menjadwalkan ulang pembuatan kue dengan spesifikasi yang benar.
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 8,
              borderTop: '1px solid var(--border-soft)',
              paddingTop: 16,
            }}
          >
            <Button variant="secondary" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Catat Komplain
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, RotateCcw, Wallet } from 'lucide-react';
import { AlertBanner, Badge, Button, formatDateId, formatRupiah } from '../../../components/ui';
import Modal from './Modal';
import { calculateRefund20 } from '../utils';

const CATEGORIES = [
  'Salah Rasa / Tekstur',
  'Salah Detail Dekorasi',
  'Salah Lettering / Tulisan',
  'Salah Ukuran / Bentuk',
  'Rusak Saat Pengiriman',
  'Lainnya',
];

const RESOLUTIONS = [
  {
    key: 'remake',
    label: 'Buat Ulang / Ganti Produk',
    description: 'Produk dibuat ulang sesuai pesanan. Tidak ada kompensasi tunai.',
    icon: RotateCcw,
  },
  {
    key: 'refund_20',
    label: 'Refund 20%',
    description: 'Kompensasi tunai dihitung otomatis dari harga produk + biaya desain.',
    icon: Wallet,
  },
];

export default function ComplaintFormDialog({
  open,
  orders,
  customers,
  initialCustomerId,
  initialOrderId,
  onClose,
  onSubmit,
}) {
  const [orderId, setOrderId] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [resolutionType, setResolutionType] = useState('remake');

  const eligibleOrders = useMemo(
    () =>
      orders
        .filter((order) => order.paymentStatus === 'paid')
        .sort((a, b) => String(b.deliveryDate || '').localeCompare(String(a.deliveryDate || ''))),
    [orders]
  );

  useEffect(() => {
    if (!open) return;
    const preferred = initialOrderId || eligibleOrders.find((order) => order.customerId === initialCustomerId)?.id || eligibleOrders[0]?.id || '';
    setOrderId(preferred);
  }, [open, initialOrderId, initialCustomerId, eligibleOrders]);

  const order = eligibleOrders.find((item) => item.id === orderId) || null;
  const customer = customers.find((item) => item.id === order?.customerId);
  const compensation = resolutionType === 'refund_20' ? calculateRefund20(order) : 0;
  const canSubmit = Boolean(order) && description.trim().length > 0;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      orderId: order.id,
      orderCode: order.orderCode,
      customerId: order.customerId || '',
      customerName: order.customerName || customer?.name || '-',
      category,
      description: description.trim(),
      resolutionType,
      compensationAmount: compensation,
      status: 'open',
    });
    setCategory(CATEGORIES[0]);
    setDescription('');
    setResolutionType('remake');
  };

  return (
    <Modal
      open={open}
      title="Catat Komplain Kesalahan Produksi"
      subtitle="Alur ini terpisah dari pembatalan pelanggan. Komplain menempel pada ID pesanan."
      onClose={onClose}
      width={720}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="complaint-form" disabled={!canSubmit}>
            Simpan Komplain
          </Button>
        </>
      }
    >
      <form id="complaint-form" onSubmit={handleSubmit} className="stack-md">
        <AlertBanner
          tone="warning"
          title="Bukan pembatalan / refund pesanan lunas"
          description="Gunakan form ini hanya untuk kesalahan produksi. Refund 20% di sini adalah kompensasi kesalahan produksi, bukan refund pembatalan."
        />

        <div className="field">
          <label>Pesanan Terkait *</label>
          <select className="select" value={orderId} onChange={(event) => setOrderId(event.target.value)}>
            <option value="">Pilih pesanan lunas...</option>
            {eligibleOrders.map((item) => (
              <option key={item.id} value={item.id}>
                {item.orderCode} — {item.customerName} ({formatDateId(item.deliveryDate)})
              </option>
            ))}
          </select>
          <span className="field-hint">Hanya pesanan dengan pembayaran Lunas yang dapat dikomplain.</span>
        </div>

        {order && (
          <div
            style={{
              border: '1px solid var(--border-soft)',
              borderRadius: 'var(--radius-sm)',
              padding: 12,
              background: 'var(--bg-canvas)',
            }}
          >
            <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
              <div className="row-gap">
                <Badge tone="primary">{order.orderCode}</Badge>
                <strong style={{ fontSize: 13 }}>{order.customerName}</strong>
              </div>
              <span style={{ fontSize: 13, fontWeight: 700 }}>{formatRupiah(order.pricing?.total)}</span>
            </div>
            <p style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
              {(order.items || []).map((item) => item.name).join(', ') || '-'}
            </p>
            <p style={{ marginTop: 4, fontSize: 11, color: 'var(--text-muted)' }}>
              Patokan kompensasi: 20% × (produk {formatRupiah(order.pricing?.basePrice)} + desain{' '}
              {formatRupiah(order.pricing?.designFee)}) = <strong>{formatRupiah(calculateRefund20(order))}</strong>
            </p>
          </div>
        )}

        <div className="grid-2">
          <div className="field">
            <label>Kategori Masalah *</label>
            <select className="select" value={category} onChange={(event) => setCategory(event.target.value)}>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Kompensasi Otomatis</label>
            <input
              className="input"
              readOnly
              value={resolutionType === 'refund_20' ? formatRupiah(compensation) : 'Tidak ada (buat ulang)'}
              style={{ fontWeight: 700, color: 'var(--primary)' }}
            />
          </div>
        </div>

        <div className="field">
          <label>Deskripsi Kesalahan *</label>
          <textarea
            className="textarea"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Contoh: Lettering pada kue tertukar dari pesanan, padahal bukti referensi sudah sesuai."
          />
        </div>

        <div>
          <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--cocoa)', display: 'block', marginBottom: 8 }}>
            Pilihan Penyelesaian *
          </label>
          <div className="grid-2">
            {RESOLUTIONS.map((option) => {
              const Icon = option.icon;
              const active = resolutionType === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setResolutionType(option.key)}
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    border: `1px solid ${active ? 'var(--primary)' : 'var(--border-soft)'}`,
                    borderRadius: 'var(--radius-sm)',
                    padding: 12,
                    background: active ? 'var(--primary-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: active ? 'var(--primary)' : 'var(--cocoa)' }}>
                    <Icon size={16} />
                    <strong style={{ fontSize: 13 }}>{option.label}</strong>
                  </div>
                  <p style={{ marginTop: 6, fontSize: 11, color: 'var(--text-muted)' }}>{option.description}</p>
                  {option.key === 'refund_20' && order && (
                    <p style={{ marginTop: 6, fontSize: 12, fontWeight: 700, color: 'var(--primary)' }}>
                      Nominal: {formatRupiah(calculateRefund20(order))}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {resolutionType === 'refund_20' && (
          <p style={{ fontSize: 11, color: 'var(--warning-text)', display: 'flex', alignItems: 'center', gap: 5 }}>
            <AlertTriangle size={13} /> Nominal kompensasi otomatis masuk ke rekap keuangan Anggota 4.
          </p>
        )}
      </form>
    </Modal>
  );
}

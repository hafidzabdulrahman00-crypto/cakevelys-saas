import React, { useMemo, useState } from 'react';
import { AlertTriangle, CalendarDays, CheckCircle2 } from 'lucide-react';
import { AlertBanner, Badge, Button, formatDateId, formatRupiah } from '../../../components/ui';
import Modal from './Modal';
import { isRescheduleDateAllowed, todayIso, tomorrowIso } from '../utils';

export default function RescheduleDialog({ open, order, getDailyLoad, onClose, onSubmit }) {
  const [newDate, setNewDate] = useState(() => tomorrowIso());
  const [reason, setReason] = useState('');

  const minDate = tomorrowIso();
  const today = todayIso();
  const load = useMemo(() => (newDate ? getDailyLoad(newDate) : null), [newDate, getDailyLoad]);

  const errors = useMemo(() => {
    const list = [];
    if (!isRescheduleDateAllowed(newDate)) list.push('Tanggal baru minimal besok (H-1).');
    if (newDate === order?.deliveryDate) list.push('Tanggal baru harus berbeda dari tanggal saat ini.');
    if (load?.isFull) list.push('Kuota pada tanggal tersebut sudah penuh. Pilih tanggal lain.');
    if (!reason.trim()) list.push('Alasan perubahan wajib diisi.');
    return list;
  }, [newDate, order?.deliveryDate, load?.isFull, reason]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (errors.length > 0 || !order) return;
    onSubmit(order.id, newDate, reason.trim());
    setReason('');
  };

  if (!order) return null;

  return (
    <Modal
      open={open}
      title="Ubah Jadwal Pesanan (Reschedule)"
      subtitle={`${order.orderCode} (${order.customerName})`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={errors.length > 0}>
            <CalendarDays size={15} /> Simpan Tanggal Baru
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="stack-md">
        <AlertBanner
          tone="info"
          title="Kebijakan H-1"
          description="Perubahan tanggal hanya dapat dilakukan maksimal H-1. Tidak ada tombol pembatalan atau refund untuk pesanan yang sudah dibayar."
        />

        <div className="grid-2">
          <div className="field">
            <label>Tanggal pengiriman saat ini</label>
            <input className="input" value={formatDateId(order.deliveryDate)} readOnly />
          </div>
          <div className="field">
            <label>Tanggal pengiriman baru</label>
            <input
              type="date"
              className="input"
              min={minDate}
              value={newDate}
              onChange={(event) => setNewDate(event.target.value)}
            />
            <span className="field-hint">Hari ini: {formatDateId(today)} · Minimal: {formatDateId(minDate)}</span>
          </div>
        </div>

        {load && (
          <div
            style={{
              border: '1px solid var(--border-soft)',
              borderRadius: 'var(--radius-sm)',
              padding: 12,
              background: load.isFull ? 'var(--danger-bg)' : load.isWarning ? 'var(--warning-bg)' : 'var(--bg-canvas)',
            }}
          >
            <div className="row-between" style={{ marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>Kuota {formatDateId(newDate)}</span>
              <Badge tone={load.isFull ? 'danger' : load.isWarning ? 'warning' : 'success'}>
                {load.isFull ? 'Penuh' : load.isWarning ? 'Padat' : 'Tersedia'}
              </Badge>
            </div>
            <div className="progress-track">
              <div
                className={`progress-fill ${load.isFull ? 'danger' : load.isWarning ? 'warning' : ''}`}
                style={{ width: `${Math.min(100, Math.round((load.orderCount / load.maxOrders) * 100))}%` }}
              />
            </div>
            <div className="row-between" style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
              <span>
                {load.orderCount}/{load.maxOrders} pesanan · sisa {load.remainingSlots} slot
              </span>
              <span>
                {load.totalHours}/{load.maxHours} jam kerja
              </span>
            </div>
          </div>
        )}

        <div className="field">
          <label>Alasan perubahan</label>
          <textarea
            className="textarea"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Contoh: Pelanggan berhalangan hadir, diminta mundur satu hari."
          />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 10,
            fontSize: 13,
            padding: '8px 0',
          }}
        >
          <span style={{ color: 'var(--text-muted)' }}>Total pesanan (tidak berubah)</span>
          <strong style={{ color: 'var(--primary)' }}>{formatRupiah(order.pricing?.total)}</strong>
        </div>

        {errors.length > 0 ? (
          <AlertBanner
            tone="warning"
            title="Periksa kembali pengajuan"
            description={
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            }
          />
        ) : (
          <p style={{ fontSize: 12, color: 'var(--success-text)' }}>
            <CheckCircle2 size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
            Data siap disimpan. Riwayat perubahan akan tercatat otomatis.
          </p>
        )}

        {newDate <= today && (
          <p style={{ fontSize: 12, color: 'var(--danger-text)' }}>
            <AlertTriangle size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
            Tanggal hari ini atau sebelumnya tidak diizinkan.
          </p>
        )}
      </form>
    </Modal>
  );
}

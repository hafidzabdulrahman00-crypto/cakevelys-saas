import React, { useState } from 'react';
import { Button, Badge, AlertBanner, formatDateId } from '../../components/ui';

function getMinRescheduleDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const y = tomorrow.getFullYear();
  const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const d = String(tomorrow.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTodayDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function RescheduleModal({ isOpen, onClose, order, onReschedule, getDailyLoad }) {
  if (!isOpen || !order) return null;

  const todayStr = getTodayDate();
  const minDate = getMinRescheduleDate();

  // Aturan H-1: jika deliveryDate adalah hari ini atau lampau, tidak dapat di-reschedule
  const isPastOrToday = order.deliveryDate <= todayStr;

  const [newDate, setNewDate] = useState(order.deliveryDate < minDate ? minDate : order.deliveryDate);
  const [reason, setReason] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Periksa kuota pada tanggal baru yang dipilih
  const dailyLoad = getDailyLoad ? getDailyLoad(newDate) : null;
  const isTargetFull = dailyLoad?.isFull;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newDate) {
      setErrorMsg('Pilih tanggal pengiriman baru.');
      return;
    }
    if (newDate <= todayStr) {
      setErrorMsg('Reschedule hanya diizinkan maksimal H-1 (mulai dari besok).');
      return;
    }
    if (newDate === order.deliveryDate) {
      setErrorMsg('Tanggal baru sama dengan tanggal pesanan saat ini.');
      return;
    }
    if (isTargetFull) {
      setErrorMsg('Kapasitas slot pengerjaan pada tanggal tersebut sudah penuh.');
      return;
    }

    onReschedule(order.id, newDate, reason || 'Permintaan reschedule pelanggan (H-1)');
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
          maxWidth: 520,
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
            <span style={{ fontSize: 18 }}>📅</span>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--cocoa)' }}>
              Penjadwalan Ulang (Reschedule Maks. H-1)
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

        <form onSubmit={handleSubmit} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Box Aturan Bisnis */}
          <div
            style={{
              background: 'var(--warning-bg)',
              border: '1px solid var(--warning-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px 14px',
              fontSize: 12,
              color: 'var(--warning-text)',
              lineHeight: 1.4,
            }}
          >
            <strong>⚠️ Ketentuan Wajib UMKM Cakevelys:</strong>
            <ul style={{ margin: '4px 0 0', paddingLeft: 16 }}>
              <li>Tidak melayani pembatalan pesanan sepihak atau pengembalian dana (No Cancel/Refund).</li>
              <li>Pelanggan hanya dapat mengajukan <strong>Reschedule maksimal H-1</strong> sebelum tanggal kirim awal.</li>
            </ul>
          </div>

          {isPastOrToday && (
            <AlertBanner
              tone="danger"
              title="Reschedule Tidak Diizinkan Hari Ini"
              description={`Pesanan ${order.orderCode} dijadwalkan untuk ${formatDateId(
                order.deliveryDate
              )} (Hari Ini / Sudah Lewat). Dapur sudah menyiapkan bahan dan proses produksi sehingga tidak dapat di-reschedule.`}
            />
          )}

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

          {/* Info Pesanan Terkait */}
          <div
            style={{
              background: 'var(--bg-subtle)',
              borderRadius: 'var(--radius-sm)',
              padding: 12,
              fontSize: 13,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Kode Pesanan:</span>
              <strong>{order.orderCode}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Pelanggan:</span>
              <span>{order.customerName} ({order.customerInstagram || '-'})</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Jadwal Semula:</span>
              <span style={{ fontWeight: 700, color: 'var(--cocoa)' }}>
                {formatDateId(order.deliveryDate)} (Pukul {order.deliveryTime || '13:00'})
              </span>
            </div>
          </div>

          {/* Form Input Tanggal Baru */}
          <div className="field">
            <label htmlFor="newDate">Pilih Tanggal Pengiriman Baru (Min. H-1)</label>
            <input
              id="newDate"
              type="date"
              className="input"
              min={minDate}
              value={newDate}
              disabled={isPastOrToday}
              onChange={(e) => {
                setNewDate(e.target.value);
                setErrorMsg('');
              }}
              required
            />
            <div className="field-hint">
              Hanya tanggal mulai dari besok ({formatDateId(minDate)}) ke depan yang dapat dipilih.
            </div>
          </div>

          {/* Indikator Kuota Tanggal Terpilih */}
          {dailyLoad && (
            <div
              style={{
                background: isTargetFull ? 'var(--danger-bg)' : dailyLoad.isWarning ? 'var(--warning-bg)' : 'var(--success-bg)',
                border: `1px solid ${
                  isTargetFull ? 'var(--danger-border)' : dailyLoad.isWarning ? 'var(--warning-border)' : 'var(--success-border)'
                }`,
                borderRadius: 'var(--radius-sm)',
                padding: '10px 12px',
                fontSize: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700 }}>
                  Kapasitas Slot {formatDateId(newDate)}:
                </span>
                <Badge tone={isTargetFull ? 'danger' : dailyLoad.isWarning ? 'warning' : 'success'}>
                  {isTargetFull ? 'Slot Penuh' : dailyLoad.isWarning ? 'Slot Padat' : 'Slot Tersedia'}
                </Badge>
              </div>
              <div style={{ marginTop: 4 }}>
                Terisi <strong>{dailyLoad.orderCount}/{dailyLoad.maxOrders} pesanan</strong> (sisa{' '}
                <strong>{dailyLoad.remainingSlots} slot</strong>) • Estimasi pengerjaan: {dailyLoad.totalHours}/
                {dailyLoad.maxHours} jam kerja.
              </div>
            </div>
          )}

          {/* Alasan Reschedule */}
          <div className="field">
            <label htmlFor="rescheduleReason">Alasan Reschedule (Opsional)</label>
            <textarea
              id="rescheduleReason"
              className="textarea"
              rows={2}
              placeholder="Contoh: Acara ultah keluarga diundur, permintaan pelanggan via WhatsApp..."
              value={reason}
              disabled={isPastOrToday}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>

          {/* Riwayat Reschedule jika sudah pernah dilakukan */}
          {order.rescheduleHistory && order.rescheduleHistory.length > 0 && (
            <div
              style={{
                borderTop: '1px solid var(--border-soft)',
                paddingTop: 10,
                fontSize: 12,
              }}
            >
              <div style={{ fontWeight: 700, color: 'var(--cocoa)', marginBottom: 6 }}>
                Riwayat Reschedule Sebelumnya ({order.rescheduleHistory.length}x):
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {order.rescheduleHistory.map((hist, i) => (
                  <div
                    key={i}
                    style={{
                      background: 'var(--bg-subtle)',
                      padding: '6px 10px',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div>
                      {formatDateId(hist.fromDate)} → <strong>{formatDateId(hist.toDate)}</strong>
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                      Alasan: &ldquo;{hist.reason}&rdquo; ({hist.changedAt})
                    </div>
                  </div>
                ))}
              </div>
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
              Tutup
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isPastOrToday || isTargetFull}
            >
              Simpan Jadwal Baru
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

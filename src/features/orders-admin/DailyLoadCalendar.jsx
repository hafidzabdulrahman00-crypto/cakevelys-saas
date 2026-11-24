import React, { useState } from 'react';
import { Badge, formatRupiah, formatDateId } from '../../components/ui';

function offsetDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function DailyLoadCalendar({ orders, getDailyLoad, currentTenant, onSelectOrder }) {
  const todayStr = offsetDate(0);
  const tomorrowStr = offsetDate(1);
  const dayAfterStr = offsetDate(2);

  const [selectedDate, setSelectedDate] = useState(todayStr);

  const loadInfo = getDailyLoad ? getDailyLoad(selectedDate) : null;
  const ordersOnDate = orders.filter(
    (o) => o.deliveryDate === selectedDate && o.paymentStatus !== 'expired'
  );

  const percentageOrders = loadInfo?.maxOrders
    ? Math.min(100, Math.round((loadInfo.orderCount / loadInfo.maxOrders) * 100))
    : 0;
  const percentageHours = loadInfo?.maxHours
    ? Math.min(100, Math.round((loadInfo.totalHours / loadInfo.maxHours) * 100))
    : 0;

  return (
    <div
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-soft)',
        borderRadius: 'var(--radius-md)',
        padding: 18,
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--cocoa)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>📆</span> Jadwal & Kapasitas Dapur Harian
          </h3>
          <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
            Pantau slot kuota maksimal ({currentTenant.maxOrdersPerDay || 5} pesanan / {currentTenant.maxHoursPerDay || 9} jam pengerjaan).
          </p>
        </div>

        {/* Quick Date Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setSelectedDate(todayStr)}
            className={`btn btn-sm ${selectedDate === todayStr ? 'btn-primary' : 'btn-secondary'}`}
          >
            Hari Ini
          </button>
          <button
            type="button"
            onClick={() => setSelectedDate(tomorrowStr)}
            className={`btn btn-sm ${selectedDate === tomorrowStr ? 'btn-primary' : 'btn-secondary'}`}
          >
            Besok (H-1)
          </button>
          <button
            type="button"
            onClick={() => setSelectedDate(dayAfterStr)}
            className={`btn btn-sm ${selectedDate === dayAfterStr ? 'btn-primary' : 'btn-secondary'}`}
          >
            Lusa
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={{
              padding: '5px 8px',
              fontSize: 12,
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-strong)',
              fontFamily: 'inherit',
            }}
          />
        </div>
      </div>

      {/* Indikator Kuota Card */}
      {loadInfo && (
        <div
          style={{
            background: loadInfo.isFull
              ? 'var(--danger-bg)'
              : loadInfo.isWarning
              ? 'var(--warning-bg)'
              : 'var(--bg-subtle)',
            border: `1px solid ${
              loadInfo.isFull
                ? 'var(--danger-border)'
                : loadInfo.isWarning
                ? 'var(--warning-border)'
                : 'var(--border-soft)'
            }`,
            borderRadius: 'var(--radius-sm)',
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 800, fontSize: 14, color: 'var(--cocoa)' }}>
                {formatDateId(selectedDate)}
              </span>
              {selectedDate === todayStr && <Badge tone="primary">Hari Ini</Badge>}
              {selectedDate === tomorrowStr && <Badge tone="info">Besok</Badge>}
            </div>

            <Badge tone={loadInfo.isFull ? 'danger' : loadInfo.isWarning ? 'warning' : 'success'}>
              {loadInfo.isFull
                ? '🔴 Slot Penuh (Max Kuota)'
                : loadInfo.isWarning
                ? '🟡 Slot Padat (>= 80%)'
                : '🟢 Slot Aman Tersedia'}
            </Badge>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 12,
            }}
          >
            {/* Slot Pesanan */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                <span style={{ color: 'var(--cocoa-soft)' }}>Slot Pesanan Terisi:</span>
                <strong>
                  {loadInfo.orderCount} / {loadInfo.maxOrders} order ({loadInfo.remainingSlots} sisa)
                </strong>
              </div>
              <div className="progress-track">
                <div
                  className={`progress-fill ${
                    loadInfo.isFull ? 'danger' : loadInfo.isWarning ? 'warning' : ''
                  }`}
                  style={{ width: `${percentageOrders}%` }}
                />
              </div>
            </div>

            {/* Jam Kerja Estimasi */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                <span style={{ color: 'var(--cocoa-soft)' }}>Estimasi Jam Kerja Dapur:</span>
                <strong>
                  {loadInfo.totalHours} / {loadInfo.maxHours} jam ({percentageHours}%)
                </strong>
              </div>
              <div className="progress-track">
                <div
                  className={`progress-fill ${
                    loadInfo.isFull ? 'danger' : loadInfo.isWarning ? 'warning' : ''
                  }`}
                  style={{ width: `${percentageHours}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Daftar Pesanan pada Tanggal Terpilih */}
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--cocoa)', marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
          <span>Antrean Jadwal Kirim / Ambil ({ordersOnDate.length} Pesanan):</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Lunas: {ordersOnDate.filter((o) => o.paymentStatus === 'paid').length} | Belum Lunas:{' '}
            {ordersOnDate.filter((o) => o.paymentStatus !== 'paid').length}
          </span>
        </div>

        {ordersOnDate.length === 0 ? (
          <div
            style={{
              padding: 20,
              textAlign: 'center',
              background: 'var(--bg-canvas)',
              borderRadius: 'var(--radius-sm)',
              fontSize: 13,
              color: 'var(--text-muted)',
              border: '1px dashed var(--border-soft)',
            }}
          >
            Belum ada jadwal pesanan untuk tanggal {formatDateId(selectedDate)}.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {ordersOnDate.map((ord) => (
              <div
                key={ord.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-soft)',
                  background: 'var(--bg-surface)',
                  fontSize: 12,
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontWeight: 800, color: 'var(--primary)', fontFamily: 'monospace' }}>
                    {ord.orderCode}
                  </span>
                  <span>•</span>
                  <strong>{ord.customerName}</strong>
                  <span style={{ color: 'var(--text-muted)' }}>
                    ({ord.items?.[0]?.name || 'Kue'} • {ord.deliveryTime || '13:00'})
                  </span>
                  {ord.isSameDay && <Badge tone="warning">Same-Day</Badge>}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Badge tone={ord.paymentStatus === 'paid' ? 'success' : 'warning'}>
                    {ord.paymentStatus === 'paid' ? 'Lunas' : 'Menunggu Bayar'}
                  </Badge>
                  <Badge tone={ord.orderStatus === 'completed' ? 'success' : ord.orderStatus === 'ready_to_deliver' ? 'warning' : 'info'}>
                    {ord.orderStatus === 'unprocessed'
                      ? 'Dapur: Antrean'
                      : ord.orderStatus === 'in_progress'
                      ? 'Dapur: Dibuat'
                      : ord.orderStatus === 'ready_to_deliver'
                      ? 'Dapur: Siap Kirim'
                      : 'Selesai'}
                  </Badge>
                  {onSelectOrder && (
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => onSelectOrder(ord.id)}
                      style={{ padding: '3px 8px', fontSize: 11 }}
                    >
                      Lihat Kartu ↓
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

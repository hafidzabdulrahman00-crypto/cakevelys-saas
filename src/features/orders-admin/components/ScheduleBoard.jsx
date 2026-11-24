import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { Badge, Button, Card, PAYMENT_STATUS_META, ORDER_STATUS_META, formatDateId, formatRupiah } from '../../../components/ui';
import { addDays, todayIso } from '../utils';

function weekdayShort(dateStr) {
  return new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(new Date(`${dateStr}T00:00:00`));
}

function dayLabel(dateStr, today) {
  if (dateStr === today) return 'Hari Ini';
  if (dateStr === addDays(today, 1)) return 'Besok (H-1)';
  return '';
}

export default function ScheduleBoard({ orders, getDailyLoad, selectedDate, onSelectDate }) {
  const today = todayIso();
  const [offset, setOffset] = useState(0);

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(today, offset + index)),
    [today, offset]
  );

  const selectedLoad = useMemo(
    () => (selectedDate ? getDailyLoad(selectedDate) : null),
    [selectedDate, getDailyLoad]
  );

  const selectedOrders = useMemo(
    () => orders.filter((order) => order.deliveryDate === selectedDate),
    [orders, selectedDate]
  );

  return (
    <Card
      title="Jadwal Produksi & Kuota Harian"
      subtitle="Klik tanggal untuk menyaring antrean. Beban dihitung otomatis dari pesanan aktif."
      action={
        <div className="row-gap">
          <Button size="sm" variant="ghost" onClick={() => setOffset((value) => Math.max(0, value - 7))} disabled={offset === 0}>
            <ChevronLeft size={15} />
          </Button>
          <Badge tone="neutral">{formatDateId(days[0])} — {formatDateId(days[days.length - 1])}</Badge>
          <Button size="sm" variant="ghost" onClick={() => setOffset((value) => value + 7)}>
            <ChevronRight size={15} />
          </Button>
        </div>
      }
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
          gap: 8,
          overflowX: 'auto',
          paddingBottom: 4,
        }}
      >
        {days.map((date) => {
          const load = getDailyLoad(date);
          const isSelected = selectedDate === date;
          const tone = load.isFull ? 'danger' : load.isWarning ? 'warning' : 'success';
          const width = Math.min(100, Math.round((load.orderCount / load.maxOrders) * 100));

          return (
            <button
              key={date}
              type="button"
              onClick={() => onSelectDate(isSelected ? '' : date)}
              style={{
                minWidth: 104,
                textAlign: 'left',
                cursor: 'pointer',
                border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-soft)'}`,
                borderRadius: 'var(--radius-sm)',
                padding: 10,
                background: isSelected
                  ? 'var(--primary-soft)'
                  : load.isFull
                    ? 'var(--danger-bg)'
                    : 'var(--bg-surface)',
              }}
            >
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                {weekdayShort(date)}
              </div>
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--cocoa)' }}>
                {Number(date.slice(8, 10))}
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', minHeight: 14 }}>
                {dayLabel(date, today)}
              </div>
              <div style={{ marginTop: 6 }}>
                <div className="progress-track" style={{ height: 6 }}>
                  <div
                    className={`progress-fill ${tone === 'danger' ? 'danger' : tone === 'warning' ? 'warning' : ''}`}
                    style={{ width: `${width}%` }}
                  />
                </div>
                <div style={{ fontSize: 10, marginTop: 5, fontWeight: 700 }}>
                  {load.orderCount}/{load.maxOrders} · {load.totalHours} jam
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {selectedDate && selectedLoad && (
        <div
          style={{
            marginTop: 14,
            borderTop: '1px solid var(--border-soft)',
            paddingTop: 14,
          }}
        >
          <div className="row-between" style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <CalendarDays size={16} style={{ color: 'var(--primary)' }} />
              <strong style={{ fontSize: 14 }}>{formatDateId(selectedDate)}</strong>
              <Badge tone={selectedLoad.isFull ? 'danger' : selectedLoad.isWarning ? 'warning' : 'success'}>
                {selectedLoad.isFull ? 'Kuota Penuh' : selectedLoad.isWarning ? 'Kuota Padat' : 'Masih Tersedia'}
              </Badge>
            </div>
            <Button size="sm" variant="ghost" onClick={() => onSelectDate('')}>
              Tampilkan semua tanggal
            </Button>
          </div>

          <div className="row-gap" style={{ marginBottom: 10, fontSize: 12, color: 'var(--text-muted)' }}>
            <span>{selectedLoad.remainingSlots} slot tersisa</span>
            <span>·</span>
            <span>
              {selectedLoad.totalHours}/{selectedLoad.maxHours} jam estimasi
            </span>
            <span>·</span>
            <span>{selectedLoad.paidOrderCount} pesanan lunas</span>
          </div>

          {selectedOrders.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Belum ada pesanan pada tanggal ini.</p>
          ) : (
            <div className="stack-sm">
              {selectedOrders.map((order) => {
                const paymentMeta = PAYMENT_STATUS_META[order.paymentStatus] || { label: order.paymentStatus, tone: 'neutral' };
                const statusMeta = ORDER_STATUS_META[order.orderStatus] || { label: order.orderStatus, tone: 'neutral' };
                return (
                  <div
                    key={order.id}
                    className="row-between"
                    style={{
                      border: '1px solid var(--border-soft)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '8px 10px',
                      background: 'var(--bg-canvas)',
                    }}
                  >
                    <div className="row-gap">
                      <strong style={{ fontSize: 12 }}>{order.orderCode}</strong>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{order.customerName}</span>
                      <Badge tone={paymentMeta.tone}>{paymentMeta.label}</Badge>
                      <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700 }}>{formatRupiah(order.pricing?.total)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

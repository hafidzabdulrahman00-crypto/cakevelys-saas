import React from 'react';
import { ArrowUpRight, AlertCircle, Package, Clock3 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  Badge, Button, PageHeader,
  formatDateId, formatRupiah, ORDER_STATUS_META, PAYMENT_STATUS_META,
} from '../../components/ui';

function getOffsetIso(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export default function DashboardPage({ onNavigate }) {
  const { currentTenant, orders, inventory, getDailyLoad, getAlerts, getMonthlyFinanceSummary } = useStore();
  const today = getOffsetIso(0);
  const todayLoad = getDailyLoad(today);
  const alerts = getAlerts();
  const finance = getMonthlyFinanceSummary();
  const waitingPayment = orders.filter((order) => order.paymentStatus === 'waiting_verification');
  const activeOrders = orders.filter((order) => order.paymentStatus === 'paid' && order.orderStatus !== 'completed');
  const lowStock = inventory.filter((item) => Number(item.currentStock) <= Number(item.minThreshold));
  const otherAlerts = alerts.filter((alert) => !['payment', 'inventory'].includes(alert.module?.toLowerCase()));
  const latestOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt || b.created_at || 0) - new Date(a.createdAt || a.created_at || 0))
    .slice(0, 4);
  const attentionCount = waitingPayment.length + lowStock.length + otherAlerts.length;

  return (
    <div className="stack-md admin-dashboard" style={{ gap: 30 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: 11, letterSpacing: '.16em', textTransform: 'uppercase', marginBottom: 8 }}>RINGKASAN TOKO</div>
          <h1 style={{ font: '500 clamp(28px, 3vw, 38px)/1.15 Georgia, serif', letterSpacing: '-.04em', color: 'var(--cocoa)' }}>Selamat datang di Cakevelys.</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 8 }}>Aktivitas {currentTenant.name} · {formatDateId(today)}</p>
        </div>
        <Button variant="secondary" onClick={() => onNavigate('storefront')}>Lihat toko <ArrowUpRight size={14} /></Button>
      </div>

      <div className="dashboard-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', borderTop: '1px solid var(--border-soft)', borderBottom: '1px solid var(--border-soft)' }}>
        <div style={{ padding: '18px 20px 18px 0' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Pesanan aktif</div>
          <div style={{ color: 'var(--cocoa)', font: '500 30px Georgia, serif', marginTop: 5 }}>{activeOrders.length}</div>
        </div>
        <div style={{ padding: '18px 20px', borderLeft: '1px solid var(--border-soft)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Perlu dicek</div>
          <div style={{ color: 'var(--cocoa)', font: '500 30px Georgia, serif', marginTop: 5 }}>{attentionCount}</div>
        </div>
        <div style={{ padding: '18px 0 18px 20px', borderLeft: '1px solid var(--border-soft)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Penjualan selesai</div>
          <div style={{ color: 'var(--cocoa)', font: '500 23px Georgia, serif', marginTop: 9 }}>{formatRupiah(finance.totalSalesCompleted)}</div>
        </div>
      </div>

      <div className="dashboard-overview-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(260px, .8fr)', gap: 34, alignItems: 'start' }}>
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingBottom: 13, borderBottom: '1px solid var(--border-soft)' }}>
            <h2 style={{ font: '500 21px Georgia, serif', color: 'var(--cocoa)' }}>Perlu perhatian</h2>
            <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{attentionCount} hal</span>
          </div>
          {attentionCount === 0 ? (
            <p style={{ padding: '20px 0', color: 'var(--text-muted)', fontSize: 13 }}>Tidak ada hal mendesak. Semua berjalan baik.</p>
          ) : (
            <div>
              {waitingPayment.length > 0 && (
                <button type="button" onClick={() => onNavigate('orders-admin')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '16px 0', border: 0, borderBottom: '1px solid var(--border-soft)', background: 'transparent', textAlign: 'left', cursor: 'pointer', color: 'inherit' }}>
                  <Clock3 size={17} color="var(--cocoa-soft)" />
                  <span style={{ flex: 1, fontSize: 13 }}>{waitingPayment.length} pembayaran menunggu verifikasi</span>
                  <ArrowUpRight size={15} color="var(--text-muted)" />
                </button>
              )}
              {lowStock.length > 0 && (
                <button type="button" onClick={() => onNavigate('scm')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '16px 0', border: 0, borderBottom: '1px solid var(--border-soft)', background: 'transparent', textAlign: 'left', cursor: 'pointer', color: 'inherit' }}>
                  <Package size={17} color="var(--cocoa-soft)" />
                  <span style={{ flex: 1, fontSize: 13 }}>{lowStock.length} bahan perlu ditambah</span>
                  <ArrowUpRight size={15} color="var(--text-muted)" />
                </button>
              )}
              {otherAlerts.map((alert) => (
                <button key={alert.id} type="button" onClick={() => onNavigate(alert.targetPage)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '16px 0', border: 0, borderBottom: '1px solid var(--border-soft)', background: 'transparent', textAlign: 'left', cursor: 'pointer', color: 'inherit' }}>
                  <AlertCircle size={17} color="var(--cocoa-soft)" />
                  <span style={{ flex: 1, fontSize: 13 }}>{alert.title}</span>
                  <ArrowUpRight size={15} color="var(--text-muted)" />
                </button>
              ))}
            </div>
          )}
        </section>

        <section style={{ padding: '20px 22px', background: '#f4eee6' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: 10, letterSpacing: '.13em', textTransform: 'uppercase' }}>KAPASITAS HARI INI</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 7, marginTop: 13 }}>
            <span style={{ font: '500 38px Georgia, serif', color: 'var(--cocoa)' }}>{todayLoad.orderCount}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>dari {todayLoad.maxOrders} pesanan</span>
          </div>
          <div style={{ height: 3, background: '#e2d8cc', marginTop: 14 }}>
            <div style={{ height: '100%', width: Math.min(100, Math.round((todayLoad.orderCount / Math.max(1, todayLoad.maxOrders)) * 100)) + '%', background: 'var(--primary)' }} />
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 12 }}>
            {todayLoad.isFull ? 'Jadwal produksi hari ini sudah penuh.' : todayLoad.remainingSlots + ' slot masih tersedia.'}
          </p>
          <button type="button" onClick={() => onNavigate('orders-admin')} style={{ marginTop: 18, padding: 0, border: 0, background: 'transparent', color: 'var(--cocoa)', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
            Lihat jadwal <span aria-hidden="true">→</span>
          </button>
        </section>
      </div>

      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingBottom: 13, borderBottom: '1px solid var(--border-soft)' }}>
          <h2 style={{ font: '500 21px Georgia, serif', color: 'var(--cocoa)' }}>Pesanan terbaru</h2>
          <button type="button" onClick={() => onNavigate('orders-admin')} style={{ border: 0, background: 'transparent', color: 'var(--cocoa-soft)', fontSize: 12, cursor: 'pointer' }}>Lihat semua →</button>
        </div>
        {latestOrders.length === 0 ? (
          <p style={{ padding: '20px 0', color: 'var(--text-muted)', fontSize: 13 }}>Belum ada pesanan masuk.</p>
        ) : (
          <div>
            {latestOrders.map((order) => {
              const payment = PAYMENT_STATUS_META[order.paymentStatus] || { label: order.paymentStatus, tone: 'neutral' };
              const status = ORDER_STATUS_META[order.orderStatus] || { label: order.orderStatus, tone: 'neutral' };
              return (
                <button key={order.id} type="button" className="dashboard-latest-order" onClick={() => onNavigate('orders-admin')} style={{ width: '100%', display: 'grid', gridTemplateColumns: 'minmax(120px, 1fr) minmax(120px, 1.2fr) auto auto', alignItems: 'center', gap: 16, padding: '15px 0', border: 0, borderBottom: '1px solid var(--border-soft)', background: 'transparent', textAlign: 'left', cursor: 'pointer', color: 'inherit' }}>
                  <span>
                    <strong style={{ display: 'block', color: 'var(--cocoa)', fontSize: 12 }}>{order.orderCode}</strong>
                    <small style={{ color: 'var(--text-muted)', fontSize: 11 }}>{order.customerName}</small>
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{formatDateId(order.deliveryDate)}</span>
                  <span style={{ color: 'var(--cocoa)', fontSize: 12, fontWeight: 600 }}>{formatRupiah(order.pricing?.total)}</span>
                  <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                    <Badge tone={payment.tone}>{payment.label}</Badge>
                    <small style={{ color: 'var(--text-muted)', fontSize: 10 }}>{status.label}</small>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

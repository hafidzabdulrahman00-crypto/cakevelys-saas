import React from 'react';
import { ArrowUpRight, AlertCircle, Package, Clock3 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  Badge, Button, formatDateId, formatRupiah, ORDER_STATUS_META, PAYMENT_STATUS_META,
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
    <div className="admin-dashboard">
      <section className="dashboard-intro">
        <div>
          <p className="dashboard-kicker">Ringkasan toko</p>
          <h1>Selamat datang di Cakevelys.</h1>
          <p className="dashboard-date">{currentTenant.name} <span aria-hidden="true">·</span> {formatDateId(today)}</p>
        </div>
        <Button variant="secondary" onClick={() => onNavigate('storefront')}>Buka toko</Button>
      </section>

      <section className="dashboard-metrics" aria-label="Ringkasan kinerja toko">
        <div className="dashboard-metric">
          <span>Pesanan aktif</span>
          <strong>{activeOrders.length}</strong>
          <small>Pesanan yang sedang diproses</small>
        </div>
        <div className="dashboard-metric">
          <span>Perlu dicek</span>
          <strong>{attentionCount}</strong>
          <small>Pembayaran, stok, dan pemberitahuan</small>
        </div>
        <div className="dashboard-metric dashboard-metric-sales">
          <span>Penjualan selesai</span>
          <strong>{formatRupiah(finance.totalSalesCompleted)}</strong>
          <small>Berdasarkan pesanan selesai</small>
        </div>
      </section>

      <div className="dashboard-workspace">
        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <h2>Perlu perhatian</h2>
              <p>Hal yang perlu ditindaklanjuti hari ini.</p>
            </div>
            <span>{attentionCount} hal</span>
          </div>

          {attentionCount === 0 ? (
            <p className="dashboard-empty">Tidak ada hal mendesak. Semua berjalan baik.</p>
          ) : (
            <div className="dashboard-attention-list">
              {waitingPayment.length > 0 && (
                <button type="button" className="dashboard-attention-item" onClick={() => onNavigate('orders-admin')}>
                  <span className="dashboard-attention-icon"><Clock3 size={17} /></span>
                  <span className="dashboard-attention-copy">
                    <strong>{waitingPayment.length} pembayaran menunggu verifikasi</strong>
                    <small>Periksa bukti pembayaran pelanggan.</small>
                  </span>
                  <ArrowUpRight size={16} />
                </button>
              )}
              {lowStock.length > 0 && (
                <button type="button" className="dashboard-attention-item" onClick={() => onNavigate('scm')}>
                  <span className="dashboard-attention-icon"><Package size={17} /></span>
                  <span className="dashboard-attention-copy">
                    <strong>{lowStock.length} bahan perlu ditambah</strong>
                    <small>Periksa persediaan sebelum produksi.</small>
                  </span>
                  <ArrowUpRight size={16} />
                </button>
              )}
              {otherAlerts.map((alert) => (
                <button key={alert.id} type="button" className="dashboard-attention-item" onClick={() => onNavigate(alert.targetPage)}>
                  <span className="dashboard-attention-icon"><AlertCircle size={17} /></span>
                  <span className="dashboard-attention-copy">
                    <strong>{alert.title}</strong>
                    <small>Buka bagian terkait untuk melihat detail.</small>
                  </span>
                  <ArrowUpRight size={16} />
                </button>
              ))}
            </div>
          )}
        </section>

        <aside className="dashboard-capacity">
          <p className="dashboard-kicker">Produksi hari ini</p>
          <div className="dashboard-capacity-value">
            <strong>{todayLoad.orderCount}</strong>
            <span>dari {todayLoad.maxOrders} pesanan</span>
          </div>
          <div
            className="dashboard-capacity-track"
            role="progressbar"
            aria-label="Kapasitas pesanan hari ini"
            aria-valuemin={0}
            aria-valuemax={todayLoad.maxOrders}
            aria-valuenow={Math.min(todayLoad.orderCount, todayLoad.maxOrders)}
          >
            <span style={{ width: Math.min(100, Math.round((todayLoad.orderCount / Math.max(1, todayLoad.maxOrders)) * 100)) + '%' }} />
          </div>
          <p className="dashboard-capacity-note">
            {todayLoad.isFull ? 'Jadwal produksi hari ini sudah penuh.' : todayLoad.remainingSlots + ' slot masih tersedia.'}
          </p>
          <button type="button" className="dashboard-text-link" onClick={() => onNavigate('orders-admin')}>
            Lihat jadwal produksi
          </button>
        </aside>
      </div>

      <section className="dashboard-section dashboard-recent">
        <div className="dashboard-section-heading">
          <div>
            <h2>Pesanan terbaru</h2>
            <p>Empat pesanan yang paling baru masuk.</p>
          </div>
          <button type="button" className="dashboard-text-link" onClick={() => onNavigate('orders-admin')}>Semua pesanan</button>
        </div>

        {latestOrders.length === 0 ? (
          <p className="dashboard-empty">Belum ada pesanan masuk.</p>
        ) : (
          <div className="dashboard-order-list">
            {latestOrders.map((order) => {
              const payment = PAYMENT_STATUS_META[order.paymentStatus] || { label: order.paymentStatus, tone: 'neutral' };
              const status = ORDER_STATUS_META[order.orderStatus] || { label: order.orderStatus, tone: 'neutral' };
              return (
                <button key={order.id} type="button" className="dashboard-order-row" onClick={() => onNavigate('orders-admin')}>
                  <span className="dashboard-order-customer">
                    <strong>{order.customerName}</strong>
                    <small>{order.orderCode}</small>
                  </span>
                  <span className="dashboard-order-date">{formatDateId(order.deliveryDate)}</span>
                  <strong className="dashboard-order-total">{formatRupiah(order.pricing?.total)}</strong>
                  <span className="dashboard-order-status">
                    <Badge tone={payment.tone}>{payment.label}</Badge>
                    <small>{status.label}</small>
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

import React from 'react';
import {
  ArrowRight, ArrowUpRight, AlertCircle, Package, Clock3, Store, CalendarDays,
} from 'lucide-react';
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
    .slice(0, 5);
  const attentionCount = waitingPayment.length + lowStock.length + otherAlerts.length;
  const capacityPercent = Math.min(100, Math.round((todayLoad.orderCount / Math.max(1, todayLoad.maxOrders)) * 100));

  return (
    <div className="admin-dashboard editorial-dashboard">
      <header className="editorial-heading">
        <div className="editorial-heading-copy">
          <p className="editorial-overline">CAKEVELYS <span>/</span> RUANG KERJA</p>
          <h1>Hari yang baik<br /><em>dimulai dari sini.</em></h1>
          <p className="editorial-date"><CalendarDays size={14} /> {formatDateId(today)} <span>·</span> {currentTenant.name}</p>
        </div>
        <div className="editorial-heading-action">
          <span className="editorial-open-indicator"><i /> Studio beroperasi</span>
          <Button variant="secondary" onClick={() => onNavigate('storefront')}><Store size={15} /> Lihat toko</Button>
        </div>
        <span className="editorial-heading-index" aria-hidden="true">01</span>
      </header>

      <section className="editorial-hero" aria-label="Fokus operasional hari ini">
        <div className="editorial-hero-main">
          <div className="editorial-hero-label"><span>01</span> FOKUS HARI INI</div>
          <h2>{attentionCount > 0 ? 'Ada beberapa hal yang perlu dibereskan.' : 'Semua berjalan sesuai rencana.'}</h2>
          <p>{attentionCount > 0
            ? 'Selesaikan yang paling penting lebih dulu. Detailnya sudah kami rangkum di bawah.'
            : 'Tidak ada pekerjaan mendesak saat ini. Kamu bisa fokus pada pesanan yang sedang berjalan.'}</p>
          <div className="editorial-hero-foot">
            <strong>{String(attentionCount).padStart(2, '0')}</strong>
            <span>{attentionCount === 1 ? 'hal perlu perhatian' : 'hal perlu perhatian'}</span>
            {attentionCount > 0 && <button type="button" onClick={() => onNavigate(waitingPayment.length ? 'orders-admin' : lowStock.length ? 'scm' : 'orders-admin')}>Lihat prioritas <ArrowRight size={15} /></button>}
          </div>
        </div>
        <aside className="editorial-capacity">
          <div className="editorial-capacity-top"><span>KAPASITAS PRODUKSI</span><span>HARI INI</span></div>
          <div className="editorial-capacity-number"><strong>{String(todayLoad.orderCount).padStart(2, '0')}</strong><span>/ {String(todayLoad.maxOrders).padStart(2, '0')}</span></div>
          <div className="editorial-capacity-track"><span style={{ width: capacityPercent + '%' }} /></div>
          <div className="editorial-capacity-bottom">
            <span>{todayLoad.isFull ? 'Jadwal produksi penuh' : todayLoad.remainingSlots + ' slot masih tersedia'}</span>
            <button type="button" onClick={() => onNavigate('orders-admin')} aria-label="Lihat jadwal produksi"><ArrowUpRight size={17} /></button>
          </div>
          <div className="editorial-capacity-mark" aria-hidden="true">C.</div>
        </aside>
      </section>

      <section className="editorial-priorities">
        <div className="editorial-section-heading">
          <div><span className="editorial-section-number">A /</span><h2>Yang perlu ditangani</h2></div>
          <span className="editorial-section-meta">{attentionCount} PRIORITAS</span>
        </div>
        {attentionCount === 0 ? (
          <p className="editorial-empty">Belum ada hal yang membutuhkan tindakan. Nikmati jeda sejenak.</p>
        ) : (
          <div className="editorial-priority-list">
            {waitingPayment.length > 0 && (
              <button type="button" className="editorial-priority-row" onClick={() => onNavigate('orders-admin')}>
                <span className="editorial-priority-icon"><Clock3 size={17} /></span>
                <span className="editorial-priority-title"><strong>Pembayaran menunggu verifikasi</strong><small>Periksa bukti pembayaran dari pelanggan.</small></span>
                <span className="editorial-priority-count">{String(waitingPayment.length).padStart(2, '0')}</span>
                <ArrowUpRight size={17} />
              </button>
            )}
            {lowStock.length > 0 && (
              <button type="button" className="editorial-priority-row" onClick={() => onNavigate('scm')}>
                <span className="editorial-priority-icon"><Package size={17} /></span>
                <span className="editorial-priority-title"><strong>Persediaan bahan menipis</strong><small>Pastikan bahan tersedia sebelum produksi.</small></span>
                <span className="editorial-priority-count">{String(lowStock.length).padStart(2, '0')}</span>
                <ArrowUpRight size={17} />
              </button>
            )}
            {otherAlerts.map((alert) => (
              <button key={alert.id} type="button" className="editorial-priority-row" onClick={() => onNavigate(alert.targetPage)}>
                <span className="editorial-priority-icon"><AlertCircle size={17} /></span>
                <span className="editorial-priority-title"><strong>{alert.title}</strong><small>Buka bagian terkait untuk melihat detail.</small></span>
                <span className="editorial-priority-count">01</span>
                <ArrowUpRight size={17} />
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="editorial-performance">
        <div className="editorial-section-heading">
          <div><span className="editorial-section-number">B /</span><h2>Catatan performa</h2></div>
          <span className="editorial-section-meta">PESANAN SELESAI</span>
        </div>
        <div className="editorial-performance-grid">
          <div className="editorial-performance-item">
            <span>Pesanan berjalan</span><strong>{String(activeOrders.length).padStart(2, '0')}</strong><small>Sudah dibayar dan belum selesai</small>
          </div>
          <div className="editorial-performance-item">
            <span>Pesanan menunggu</span><strong>{String(waitingPayment.length).padStart(2, '0')}</strong><small>Menunggu verifikasi pembayaran</small>
          </div>
          <div className="editorial-performance-item editorial-performance-sales">
            <span>Total penjualan</span><strong>{formatRupiah(finance.totalSalesCompleted)}</strong><small>Dari pesanan yang telah selesai</small>
          </div>
        </div>
      </section>

      <section className="editorial-orders">
        <div className="editorial-section-heading">
          <div><span className="editorial-section-number">C /</span><h2>Pesanan terbaru</h2></div>
          <button type="button" className="editorial-all-link" onClick={() => onNavigate('orders-admin')}>Semua pesanan <ArrowRight size={15} /></button>
        </div>
        {latestOrders.length === 0 ? (
          <p className="editorial-empty">Belum ada pesanan masuk. Pesanan baru akan muncul di sini.</p>
        ) : (
          <div className="editorial-order-list">
            {latestOrders.map((order, index) => {
              const payment = PAYMENT_STATUS_META[order.paymentStatus] || { label: order.paymentStatus, tone: 'neutral' };
              const status = ORDER_STATUS_META[order.orderStatus] || { label: order.orderStatus, tone: 'neutral' };
              return (
                <button key={order.id} type="button" className="editorial-order-row" onClick={() => onNavigate('orders-admin')}>
                  <span className="editorial-order-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="editorial-order-customer"><strong>{order.customerName}</strong><small>{order.orderCode}</small></span>
                  <span className="editorial-order-date">{formatDateId(order.deliveryDate)}</span>
                  <span className="editorial-order-total">{formatRupiah(order.pricing?.total)}</span>
                  <span className="editorial-order-status"><Badge tone={payment.tone}>{payment.label}</Badge><small>{status.label}</small></span>
                  <ArrowUpRight className="editorial-order-arrow" size={16} />
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

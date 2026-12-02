import React from 'react';
import { ArrowRight, ArrowUpRight, AlertCircle, Package, Clock3, Store, CalendarDays } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  Badge, Button, formatDateId, formatRupiah, ORDER_STATUS_META, PAYMENT_STATUS_META,
} from '../../components/ui';

function getTodayIso() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

export default function DashboardPage({ onNavigate }) {
  const {
    currentTenant, orders, inventory, getAlerts, getMonthlyFinanceSummary,
  } = useStore();

  const today = getTodayIso();
  const alerts = getAlerts();
  const finance = getMonthlyFinanceSummary();
  const waitingPayment = orders.filter((order) => order.paymentStatus === 'waiting_verification');
  const activeOrders = orders.filter(
    (order) => order.paymentStatus === 'paid' && order.orderStatus !== 'completed',
  );
  const lowStock = inventory.filter(
    (item) => Number(item.currentStock) <= Number(item.minThreshold),
  );
  const otherAlerts = alerts.filter(
    (alert) => !['payment', 'inventory'].includes(alert.module?.toLowerCase()),
  );

  const attentionItems = [
    ...(waitingPayment.length ? [{
      id: 'payment',
      title: 'Verifikasi pembayaran',
      description: 'Periksa bukti pembayaran pelanggan.',
      count: waitingPayment.length,
      page: 'orders-admin',
      icon: <Clock3 size={17} />,
    }] : []),
    ...(lowStock.length ? [{
      id: 'inventory',
      title: 'Persediaan bahan menipis',
      description: 'Cek bahan sebelum jadwal produksi.',
      count: lowStock.length,
      page: 'scm',
      icon: <Package size={17} />,
    }] : []),
    ...otherAlerts.map((alert) => ({
      id: alert.id,
      title: alert.title,
      description: 'Buka bagian terkait untuk melihat detail.',
      count: 1,
      page: alert.targetPage || 'orders-admin',
      icon: <AlertCircle size={17} />,
    })),
  ];

  const latestOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt || b.created_at || 0) - new Date(a.createdAt || a.created_at || 0))
    .slice(0, 5);

  return (
    <div className="admin-dashboard editorial-clean-dashboard">
      <header className="editorial-clean-header">
        <div>
          <p className="editorial-clean-kicker">CAKEVELYS <span>/</span> RUANG KERJA</p>
          <h1>Ringkasan<span>.</span></h1>
          <p className="editorial-clean-date">
            <CalendarDays size={14} />
            {formatDateId(today)}
            <span className="editorial-clean-dot">·</span>
            {currentTenant?.name || 'Cakevelys'}
          </p>
        </div>
        <Button variant="secondary" onClick={() => onNavigate('storefront')}>
          <Store size={15} /> Lihat toko
        </Button>
      </header>

      <section className="editorial-clean-metrics" aria-label="Ringkasan bisnis">
        <div className="editorial-clean-metric">
          <span>Pesanan berjalan</span>
          <strong>{String(activeOrders.length).padStart(2, '0')}</strong>
          <small>Sudah dibayar, belum selesai</small>
        </div>
        <div className="editorial-clean-metric">
          <span>Perlu verifikasi</span>
          <strong>{String(waitingPayment.length).padStart(2, '0')}</strong>
          <small>Menunggu pemeriksaan pembayaran</small>
        </div>
        <div className="editorial-clean-metric editorial-clean-sales">
          <span>Penjualan selesai</span>
          <strong>{formatRupiah(finance.totalSalesCompleted)}</strong>
          <small>Total pesanan yang telah selesai</small>
        </div>
      </section>

      <section className="editorial-clean-section">
        <div className="editorial-clean-section-heading">
          <div>
            <span className="editorial-clean-overline">HARI INI</span>
            <h2>Perlu perhatian</h2>
          </div>
          {attentionItems.length > 0 && (
            <span className="editorial-clean-count">{attentionItems.length} hal</span>
          )}
        </div>
        {attentionItems.length === 0 ? (
          <p className="editorial-clean-empty">Tidak ada hal mendesak. Semua berjalan dengan baik.</p>
        ) : (
          <div className="editorial-clean-attention-list">
            {attentionItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className="editorial-clean-attention-row"
                onClick={() => onNavigate(item.page)}
              >
                <span className="editorial-clean-attention-icon">{item.icon}</span>
                <span className="editorial-clean-attention-copy">
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </span>
                <strong className="editorial-clean-attention-count">
                  {String(item.count).padStart(2, '0')}
                </strong>
                <ArrowUpRight size={16} />
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="editorial-clean-section editorial-clean-orders">
        <div className="editorial-clean-section-heading">
          <div>
            <span className="editorial-clean-overline">AKTIVITAS TERBARU</span>
            <h2>Pesanan terbaru</h2>
          </div>
          <button
            type="button"
            className="editorial-clean-link"
            onClick={() => onNavigate('orders-admin')}
          >
            Semua pesanan <ArrowRight size={15} />
          </button>
        </div>

        {latestOrders.length === 0 ? (
          <p className="editorial-clean-empty">Belum ada pesanan masuk.</p>
        ) : (
          <div className="editorial-clean-order-list">
            {latestOrders.map((order, index) => {
              const payment = PAYMENT_STATUS_META[order.paymentStatus] || {
                label: order.paymentStatus || 'Belum ada status',
                tone: 'neutral',
              };
              const status = ORDER_STATUS_META[order.orderStatus] || {
                label: order.orderStatus || 'Belum ada status',
                tone: 'neutral',
              };

              return (
                <button
                  key={order.id}
                  type="button"
                  className="editorial-clean-order-row"
                  onClick={() => onNavigate('orders-admin')}
                >
                  <span className="editorial-clean-order-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="editorial-clean-order-customer">
                    <strong>{order.customerName || 'Pelanggan'}</strong>
                    <small>{order.orderCode || '—'}</small>
                  </span>
                  <span className="editorial-clean-order-date">
                    {formatDateId(order.deliveryDate)}
                  </span>
                  <span className="editorial-clean-order-total">
                    {formatRupiah(order.pricing?.total)}
                  </span>
                  <span className="editorial-clean-order-status">
                    <Badge tone={payment.tone}>{payment.label}</Badge>
                    <small>{status.label}</small>
                  </span>
                  <ArrowUpRight className="editorial-clean-order-arrow" size={16} />
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

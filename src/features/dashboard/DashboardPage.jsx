import React from 'react';
import { ClipboardList, Clock3, Wallet, AlertTriangle, ArrowRight, CalendarDays, Plus } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  AlertBanner, Badge, Button, Card, PageHeader, StatCard,
  formatDateId, formatRupiah, ORDER_STATUS_META, PAYMENT_STATUS_META,
} from '../../components/ui';

function getOffsetIso(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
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
  const latestOrders = [...orders].sort((a, b) => new Date(b.createdAt || b.created_at || 0) - new Date(a.createdAt || a.created_at || 0)).slice(0, 5);

  return (
    <div className="stack-md admin-dashboard">
      <PageHeader
        title="Selamat datang di Cakevelys"
        subtitle={`Ini ringkasan aktivitas toko ${currentTenant.name} hari ini.`}
        actions={
          <>
            <Button variant="secondary" onClick={() => onNavigate('storefront')}>Lihat toko</Button>
            <Button variant="primary" onClick={() => onNavigate('orders-admin')}><Plus size={15} /> Kelola pesanan</Button>
          </>
        }
      />

      <div className="grid-4">
        <StatCard label="Pesanan aktif" value={activeOrders.length} hint="Sedang diproses atau disiapkan" icon={<ClipboardList size={18} />} />
        <StatCard label="Perlu dicek" value={waitingPayment.length} hint="Menunggu verifikasi pembayaran" icon={<Clock3 size={18} />} />
        <StatCard label="Penjualan selesai" value={formatRupiah(finance.totalSalesCompleted)} hint="Total pesanan yang selesai" icon={<Wallet size={18} />} />
        <StatCard label="Stok menipis" value={lowStock.length} hint="Bahan yang perlu diperhatikan" icon={<AlertTriangle size={18} />} />
      </div>

      <div className="admin-dashboard-focus">
        <Card title="Yang perlu dikerjakan" subtitle="Prioritas yang membutuhkan perhatianmu sekarang.">
          {waitingPayment.length > 0 || alerts.length > 0 || lowStock.length > 0 ? (
            <div className="stack-sm">
              {waitingPayment.length > 0 && (
                <div className="admin-task-row">
                  <div className="admin-task-icon"><Clock3 size={18} /></div>
                  <div className="admin-task-copy">
                    <strong>{waitingPayment.length} pembayaran menunggu verifikasi</strong>
                    <span>Periksa bukti pembayaran pelanggan.</span>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => onNavigate('orders-admin')}>Periksa <ArrowRight size={13} /></Button>
                </div>
              )}
              {lowStock.length > 0 && (
                <div className="admin-task-row">
                  <div className="admin-task-icon"><AlertTriangle size={18} /></div>
                  <div className="admin-task-copy">
                    <strong>{lowStock.length} bahan perlu ditambah</strong>
                    <span>Cek persediaan bahan baku toko.</span>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => onNavigate('scm')}>Lihat stok <ArrowRight size={13} /></Button>
                </div>
              )}
              {alerts.filter((alert) => !['payment', 'inventory'].includes(alert.module?.toLowerCase())).map((alert) => (
                <div className="admin-task-row" key={alert.id}>
                  <div className="admin-task-icon"><AlertTriangle size={18} /></div>
                  <div className="admin-task-copy">
                    <strong>{alert.title}</strong>
                    <span>{alert.description}</span>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => onNavigate(alert.targetPage)}>Lihat <ArrowRight size={13} /></Button>
                </div>
              ))}
            </div>
          ) : (
            <AlertBanner tone="success" title="Semua aman untuk sekarang" description="Belum ada pembayaran atau stok yang membutuhkan perhatian." />
          )}
        </Card>

        <Card title="Jadwal produksi hari ini" subtitle={formatDateId(today)} action={<CalendarDays size={18} color="var(--primary)" />}>
          <div className="admin-today-number">{todayLoad.orderCount}<span> / {todayLoad.maxOrders} pesanan</span></div>
          <div className="progress-track">
            <div className={`progress-fill ${todayLoad.isFull ? 'danger' : todayLoad.isWarning ? 'warning' : ''}`} style={{ width: `${Math.min(100, Math.round((todayLoad.orderCount / Math.max(1, todayLoad.maxOrders)) * 100))}%` }} />
          </div>
          <div className="row-between admin-today-foot">
            <span>{todayLoad.isFull ? 'Jadwal sudah penuh' : `Sisa ${todayLoad.remainingSlots} slot tersedia`}</span>
            <Badge tone={todayLoad.isFull ? 'danger' : todayLoad.isWarning ? 'warning' : 'success'}>{todayLoad.isFull ? 'Penuh' : 'Tersedia'}</Badge>
          </div>
          <Button block variant="secondary" onClick={() => onNavigate('orders-admin')}>Lihat jadwal pesanan <ArrowRight size={14} /></Button>
        </Card>
      </div>

      <Card title="Pesanan terbaru" subtitle="Pantau pesanan yang baru masuk ke tokomu." action={<Button size="sm" variant="secondary" onClick={() => onNavigate('orders-admin')}>Lihat semua</Button>}>
        {latestOrders.length === 0 ? (
          <div className="admin-empty-note">Belum ada pesanan masuk.</div>
        ) : (
          <div className="table-wrap">
            <table className="table admin-orders-table">
              <thead><tr><th>Pesanan</th><th>Pelanggan</th><th>Jadwal</th><th>Total</th><th>Pembayaran</th><th>Status</th></tr></thead>
              <tbody>
                {latestOrders.map((order) => {
                  const payment = PAYMENT_STATUS_META[order.paymentStatus] || { label: order.paymentStatus, tone: 'neutral' };
                  const status = ORDER_STATUS_META[order.orderStatus] || { label: order.orderStatus, tone: 'neutral' };
                  return (
                    <tr key={order.id}>
                      <td><strong>{order.orderCode}</strong><div className="admin-table-muted">{order.items?.[0]?.name || order.items?.[0]?.category || 'Pesanan kue'}</div></td>
                      <td>{order.customerName}</td>
                      <td>{formatDateId(order.deliveryDate)}<div className="admin-table-muted">{order.deliveryTime || ''}</div></td>
                      <td><strong>{formatRupiah(order.pricing?.total)}</strong></td>
                      <td><Badge tone={payment.tone}>{payment.label}</Badge></td>
                      <td><Badge tone={status.tone}>{status.label}</Badge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

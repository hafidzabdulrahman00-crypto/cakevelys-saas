import React from 'react';
import {
  ClipboardCheck,
  Clock,
  Wallet,
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Layers,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  PageHeader,
  StatCard,
  formatDateId,
  formatRupiah,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
} from '../../components/ui';

function getOffsetIso(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function DashboardPage({ onNavigate }) {
  const {
    currentTenant,
    orders,
    customers,
    suppliers,
    inventory,
    complaints,
    getDailyLoad,
    getAlerts,
    getMonthlyFinanceSummary,
  } = useStore();

  const today = getOffsetIso(0);
  const tomorrow = getOffsetIso(1);
  const dayAfter = getOffsetIso(2);

  const alerts = getAlerts();
  const finance = getMonthlyFinanceSummary();
  const activeOrders = orders.filter((o) => o.orderStatus !== 'completed' && o.paymentStatus !== 'expired');
  const waitingVerifyCount = orders.filter((o) => o.paymentStatus === 'waiting_verification').length;
  const lowStockCount = inventory.filter((i) => Number(i.currentStock) <= Number(i.minThreshold)).length;

  const scheduleDays = [
    { label: 'Hari Ini', load: getDailyLoad(today) },
    { label: 'Besok (H-1)', load: getDailyLoad(tomorrow) },
    { label: 'Lusa (H+2)', load: getDailyLoad(dayAfter) },
  ];

  return (
    <div className="stack-md">
      <PageHeader
        title="Dashboard & Pengingat Otomatis"
        subtitle={`Ringkasan terpadu Portal Pelanggan, ERP, SCM, dan CRM untuk ${currentTenant.name}.`}
        module="ERP + SCM + CRM"
        actions={
          <>
            <Button variant="secondary" onClick={() => onNavigate('storefront')}>
              Buka Portal Pelanggan
            </Button>
            <Button variant="primary" onClick={() => onNavigate('settings')}>
              Uji QRIS Dinamis
            </Button>
          </>
        }
      />

      {/* 4 Ringkasan Utama */}
      <div className="grid-4">
        <StatCard
          label="Pesanan Aktif"
          value={activeOrders.length}
          hint={`Dari total ${orders.length} pesanan tersimpan otomatis`}
          icon={<ClipboardCheck size={18} />}
        />
        <StatCard
          label="Perlu Verifikasi QRIS"
          value={waitingVerifyCount}
          hint="Sudah unggah bukti bayar, menunggu 1 klik Admin"
          icon={<Clock size={18} />}
        />
        <StatCard
          label="Penjualan Selesai"
          value={formatRupiah(finance.totalSalesCompleted)}
          hint={`Rata-rata ${formatRupiah(finance.averageOrderValue)} / order selesai`}
          icon={<Wallet size={18} />}
        />
        <StatCard
          label="Stok Bahan Menipis"
          value={lowStockCount}
          hint={`Dari ${inventory.length} bahan terpantau (batas <= min)`}
          icon={<AlertTriangle size={18} />}
        />
      </div>

      {/* Panel Pengingat Otomatis */}
      <Card
        title="Panel Pengingat Otomatis"
        subtitle="Menggantikan pengecekan manual pagi & sore — memantau batas bayar, jadwal padat, same-day, dan stok tipis."
        action={<Badge tone={alerts.length > 0 ? 'warning' : 'success'}>{alerts.length} Peringatan Aktif</Badge>}
      >
        {alerts.length === 0 ? (
          <AlertBanner
            tone="success"
            title="Semua operasional terpantau aman"
            description="Tidak ada pembayaran menggantung, jadwal penuh, atau bahan baku menipis saat ini."
          />
        ) : (
          <div className="stack-sm">
            {alerts.map((al) => (
              <AlertBanner
                key={al.id}
                tone={al.tone}
                title={`[${al.module}] ${al.title}`}
                description={al.description}
                action={
                  <Button variant="secondary" size="sm" onClick={() => onNavigate(al.targetPage)}>
                    Lihat <ArrowRight size={13} />
                  </Button>
                }
              />
            ))}
          </div>
        )}
      </Card>

      {/* Beban Slot Harian + Keterhubungan ERP-SCM-CRM */}
      <div className="grid-2">
        <Card
          title="Kuota Slot & Estimasi Jam Kerja (3 Hari ke Depan)"
          subtitle="Slot otomatis terbaca di halaman pemesanan pelanggan agar tidak melebihi kapasitas harian."
          action={<CalendarDays size={18} color="var(--primary)" />}
        >
          <div className="stack-md">
            {scheduleDays.map(({ label, load }) => {
              const orderPct = Math.min(100, Math.round((load.orderCount / load.maxOrders) * 100));
              const hourPct = Math.min(100, Math.round((load.totalHours / load.maxHours) * 100));
              const tone = load.isFull ? 'danger' : load.isWarning ? 'warning' : 'success';
              return (
                <div
                  key={load.date}
                  style={{
                    padding: 12,
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-soft)',
                    background: 'var(--bg-canvas)',
                  }}
                >
                  <div className="row-between" style={{ marginBottom: 8 }}>
                    <div>
                      <strong>{label}</strong>{' '}
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>({formatDateId(load.date)})</span>
                    </div>
                    <Badge tone={tone}>
                      {load.isFull ? 'Penuh' : `Sisa ${load.remainingSlots} slot`}
                    </Badge>
                  </div>
                  <div style={{ fontSize: 12, marginBottom: 4, display: 'flex', justifyContent: 'space-between' }}>
                    <span>Jumlah Pesanan</span>
                    <strong>
                      {load.orderCount} / {load.maxOrders} order
                    </strong>
                  </div>
                  <div className="progress-track" style={{ marginBottom: 8 }}>
                    <div className={`progress-fill ${tone === 'success' ? '' : tone}`} style={{ width: `${orderPct}%` }} />
                  </div>
                  <div style={{ fontSize: 12, marginBottom: 4, display: 'flex', justifyContent: 'space-between' }}>
                    <span>Estimasi Jam Kerja (Cake 3,5–6 jam | Cookies/Mentai 1–2 jam)</span>
                    <strong>
                      {load.totalHours} / {load.maxHours} jam
                    </strong>
                  </div>
                  <div className="progress-track">
                    <div className={`progress-fill ${tone === 'success' ? '' : tone}`} style={{ width: `${hourPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card
          title="Status Integrasi 1 Data Pesanan (SIM)"
          subtitle="Satu transaksi pesanan menghubungkan Portal Pelanggan, CRM, ERP, dan SCM pada bisnis yang aktif."
          action={<Layers size={18} color="var(--primary)" />}
        >
          <div className="stack-sm">
            <div className="row-between" style={{ padding: '10px 12px', background: 'var(--bg-subtle)', borderRadius: 8 }}>
              <div>
                <strong>CRM — Pelanggan & Komplain</strong>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Profil tersimpan otomatis dari order + catatan komplain terpisah dari pembatalan.
                </div>
              </div>
              <Badge tone="info">
                {customers.length} pelanggan • {complaints.length} komplain
              </Badge>
            </div>

            <div className="row-between" style={{ padding: '10px 12px', background: 'var(--bg-subtle)', borderRadius: 8 }}>
              <div>
                <strong>ERP — Pesanan, QRIS & Keuangan</strong>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Order lunas masuk antrean → selesai otomatis menambah total & rata-rata bulanan.
                </div>
              </div>
              <Badge tone="success">
                {finance.paidOrderCount} lunas • {finance.completedOrderCount} selesai
              </Badge>
            </div>

            <div className="row-between" style={{ padding: '10px 12px', background: 'var(--bg-subtle)', borderRadius: 8 }}>
              <div>
                <strong>SCM — Pemasok & Stok Terbaca</strong>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Pembelian diterima otomatis menambah stok & masuk pengeluaran bahan (tanpa potong resep otomatis).
                </div>
              </div>
              <Badge tone={lowStockCount > 0 ? 'danger' : 'success'}>
                {suppliers.length} pemasok • {formatRupiah(finance.totalMaterialExpense)} belanja
              </Badge>
            </div>

            <AlertBanner
              tone="info"
              title="Coba uji isolasi SaaS Multi-Bisnis sekarang!"
              description="Ubah pilihan 'Toko' di pojok kanan atas ke 'Dapur Melati (Demo Multi-Tenant B)' — seluruh angka di dashboard ini langsung terpisah total."
            />
          </div>
        </Card>
      </div>

      {/* Tabel Pesanan Terbaru */}
      <Card
        title="Pesanan Masuk Terbaru (Data Simulasi Fiktif)"
        subtitle="Seluruh pesanan masuk dari halaman pelanggan langsung muncul di sini beserta status pembayaran & tracking."
        action={
          <Button variant="secondary" size="sm" onClick={() => onNavigate('orders-admin')}>
            Kelola Semua Pesanan
          </Button>
        }
      >
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Kode Order</th>
                <th>Pelanggan</th>
                <th>Produk & Detail</th>
                <th>Jadwal Kirim</th>
                <th>Total</th>
                <th>Pembayaran</th>
                <th>Tracking</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 5).map((order) => {
                const payMeta = PAYMENT_STATUS_META[order.paymentStatus] || { label: order.paymentStatus, tone: 'neutral' };
                const ordMeta = ORDER_STATUS_META[order.orderStatus] || { label: order.orderStatus, tone: 'neutral' };
                const firstItem = order.items?.[0];
                return (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.orderCode}</strong>
                      {order.isSameDay && (
                        <div style={{ marginTop: 4 }}>
                          <Badge tone="warning">Same-Day</Badge>
                        </div>
                      )}
                    </td>
                    <td>
                      <div>{order.customerName}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{order.customerInstagram}</div>
                    </td>
                    <td>
                      <div>
                        <strong>{firstItem?.category}</strong> — {firstItem?.name}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        Rasa: {firstItem?.flavor} • Estimasi {firstItem?.estimatedHours} jam
                      </div>
                    </td>
                    <td>
                      <div>{formatDateId(order.deliveryDate)}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        Jam {order.deliveryTime} ({order.deliveryMethod})
                      </div>
                    </td>
                    <td>
                      <strong>{formatRupiah(order.pricing?.total)}</strong>
                    </td>
                    <td>
                      <Badge tone={payMeta.tone}>{payMeta.label}</Badge>
                    </td>
                    <td>
                      <Badge tone={ordMeta.tone}>{ordMeta.label}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardList, Clock3, Wallet } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  StatCard,
  formatDateId,
} from '../../components/ui';
import { KITCHEN_STEPS } from './constants';
import { isRescheduleDateAllowed } from './utils';
import OrderCard from './components/OrderCard';
import OrderFilters from './components/OrderFilters';
import ScheduleBoard from './components/ScheduleBoard';

const INITIAL_FILTERS = {
  query: '',
  paymentStatus: 'all',
  orderStatus: 'all',
  deliveryDate: '',
};

export default function OrdersAdminPage() {
  const {
    currentTenant,
    orders,
    customers,
    getDailyLoad,
    getOrderEstimatedHours,
    verifyOrderPayment,
    markOrderExpired,
    updateOrderStatus,
    rescheduleOrder,
  } = useStore();

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [notice, setNotice] = useState(null);

  const customerById = useMemo(
    () => new Map(customers.map((customer) => [customer.id, customer])),
    [customers]
  );

  const filteredOrders = useMemo(() => {
    const keyword = filters.query.trim().toLowerCase();
    return orders.filter((order) => {
      if (filters.paymentStatus !== 'all' && order.paymentStatus !== filters.paymentStatus) return false;
      if (filters.orderStatus !== 'all' && order.orderStatus !== filters.orderStatus) return false;
      if (filters.deliveryDate && order.deliveryDate !== filters.deliveryDate) return false;
      if (!keyword) return true;

      const haystack = [
        order.orderCode,
        order.customerName,
        order.customerInstagram,
        ...(order.items || []).flatMap((item) => [item.name, item.flavor, item.inscription, item.cakeText]),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(keyword);
    });
  }, [orders, filters]);

  const stats = useMemo(
    () => ({
      total: orders.length,
      waiting: orders.filter((order) => order.paymentStatus === 'waiting_verification').length,
      paid: orders.filter((order) => order.paymentStatus === 'paid').length,
      active: orders.filter(
        (order) =>
          order.paymentStatus === 'paid' &&
          ['in_progress', 'ready_to_deliver'].includes(order.orderStatus)
      ).length,
    }),
    [orders]
  );

  const notify = (title, description, tone = 'success') => setNotice({ title, description, tone });

  const handleVerify = (orderId) => {
    const order = orders.find((item) => item.id === orderId);
    verifyOrderPayment(orderId);
    notify(
      'Pembayaran terverifikasi',
      `${order?.orderCode || orderId} telah ditandai Lunas. Pesanan kini boleh masuk antrean dapur.`
    );
  };

  const handleExpire = (orderId) => {
    const order = orders.find((item) => item.id === orderId);
    markOrderExpired(orderId);
    notify(
      'Batas waktu pembayaran berakhir',
      `${order?.orderCode || orderId} ditandai kedaluwarsa. Ini bukan tombol pembatalan/refund.`,
      'warning'
    );
  };

  const handleStatusChange = (orderId, nextStatus) => {
    const order = orders.find((item) => item.id === orderId);
    if (!order) return;

    if (order.paymentStatus !== 'paid') {
      notify('Status tidak diubah', 'Verifikasi pembayaran terlebih dahulu sebelum mengubah status dapur.', 'warning');
      return;
    }

    const currentIndex = KITCHEN_STEPS.findIndex((step) => step.key === order.orderStatus);
    const nextIndex = KITCHEN_STEPS.findIndex((step) => step.key === nextStatus);
    if (nextIndex !== currentIndex + 1) {
      notify('Urutan status tidak valid', 'Status harus berjalan berurutan: Belum Diproses → Sedang Diproses → Siap Kirim → Selesai.', 'warning');
      return;
    }

    updateOrderStatus(orderId, nextStatus);
    notify('Status dapur diperbarui', `${order.orderCode} sekarang berstatus ${KITCHEN_STEPS[nextIndex].label}.`);
  };

  const handleReschedule = (orderId, newDate, reason) => {
    const order = orders.find((item) => item.id === orderId);
    if (!order) return;

    if (!isRescheduleDateAllowed(newDate)) {
      notify('Tanggal tidak diizinkan', 'Reschedule hanya dapat dilakukan minimal H-1 (besok atau setelahnya).', 'warning');
      return;
    }

    if (getDailyLoad(newDate).isFull) {
      notify('Kuota penuh', `Tanggal ${formatDateId(newDate)} sudah penuh. Pilih tanggal lain.`, 'warning');
      return;
    }

    rescheduleOrder(orderId, newDate, reason);
    notify(
      'Jadwal berhasil diubah',
      `${order.orderCode} dipindahkan ke ${formatDateId(newDate)}. Riwayat perubahan tersimpan otomatis.`
    );
  };

  return (
    <div className="stack-md">
      <PageHeader
        title="Manajemen Pesanan, Verifikasi & Tracking"
        subtitle={`Antrean pesanan otomatis dari portal pelanggan ${currentTenant.name}.`}
        module="ERP Order • Anggota 3"
        actions={<Badge tone="primary">Full Payment • Tanpa DP</Badge>}
      />

      {notice && (
        <AlertBanner
          tone={notice.tone}
          title={notice.title}
          description={notice.description}
          action={
            <Button size="sm" variant="ghost" onClick={() => setNotice(null)}>
              Tutup
            </Button>
          }
        />
      )}

      <AlertBanner
        tone="warning"
        title="Kebijakan Pembatalan Pelanggan"
        description="Pesanan lunas tidak dapat dibatalkan dan tidak ada refund. Satu-satunya perubahan yang tersedia adalah Reschedule maksimal H-1. Komplain kesalahan produksi dicatat terpisah di modul CRM."
      />

      <div className="grid-4">
        <StatCard label="Total Pesanan" value={stats.total} hint="Semua status pembayaran" icon={<ClipboardList size={17} />} />
        <StatCard
          label="Menunggu Verifikasi"
          value={stats.waiting}
          hint="Bukti QRIS perlu dicek"
          icon={<Clock3 size={17} />}
        />
        <StatCard label="Pembayaran Lunas" value={stats.paid} hint="Siap masuk produksi" icon={<Wallet size={17} />} />
        <StatCard
          label="Dalam Pengerjaan"
          value={stats.active}
          hint="Dikerjakan / siap kirim"
          icon={<CheckCircle2 size={17} />}
        />
      </div>

      <ScheduleBoard
        orders={orders}
        getDailyLoad={getDailyLoad}
        selectedDate={filters.deliveryDate}
        onSelectDate={(deliveryDate) => setFilters((prev) => ({ ...prev, deliveryDate }))}
      />

      <OrderFilters
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(INITIAL_FILTERS)}
        resultCount={filteredOrders.length}
        totalCount={orders.length}
      />

      {filteredOrders.length === 0 ? (
        <Card title="Hasil Filter">
          <EmptyState
            title="Tidak ada pesanan yang cocok"
            description="Coba ubah kata kunci atau kombinasi filter status pembayaran/pengerjaan."
            action={
              <Button variant="secondary" size="sm" onClick={() => setFilters(INITIAL_FILTERS)}>
                Reset Filter
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid-2">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              customer={customerById.get(order.customerId)}
              getDailyLoad={getDailyLoad}
              getOrderEstimatedHours={getOrderEstimatedHours}
              onVerify={handleVerify}
              onExpire={handleExpire}
              onStatusChange={handleStatusChange}
              onReschedule={handleReschedule}
            />
          ))}
        </div>
      )}
    </div>
  );
}

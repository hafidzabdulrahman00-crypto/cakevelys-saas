import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, ClipboardList, Clock3, Search, Wallet, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  AlertBanner,
  Button,
  Card,
  EmptyState,
  PageHeader,
  StatCard,
  formatDateId,
} from '../../components/ui';
import { KITCHEN_STEPS, ORDER_FILTERS, PAYMENT_FILTERS } from './constants';
import { isRescheduleDateAllowed } from './utils';
import { isBentoVariant } from '../../utils/uiVariant';
import OrderCard from './components/OrderCard';
import OrderFilters from './components/OrderFilters';
import ScheduleBoard from './components/ScheduleBoard';

const INITIAL_FILTERS = {
  query: '',
  paymentStatus: 'all',
  orderStatus: 'all',
  deliveryDate: '',
};

export default function OrdersAdminPage({ onNavigate, navContext, onClearNavContext }) {
  const {
    currentTenant,
    orders,
    customers,
    complaints,
    getDailyLoad,
    getOrderEstimatedHours,
    verifyOrderPayment,
    markOrderExpired,
    updateOrderStatus,
    rescheduleOrder,
  } = useStore();

  const isBentoAdmin = isBentoVariant();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (navContext?.orderCode) {
      setFilters((prev) => ({ ...INITIAL_FILTERS, query: navContext.orderCode }));
      onClearNavContext?.();
    }
  }, [navContext, onClearNavContext]);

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

  const hasActiveFilter =
    Boolean(filters.query.trim()) ||
    filters.paymentStatus !== 'all' ||
    filters.orderStatus !== 'all' ||
    Boolean(filters.deliveryDate);

  return (
    <div className={`stack-md ${isBentoAdmin ? 'cb-admin-page' : ''}`.trim()}>
      <PageHeader
        title="Pesanan"
        subtitle={
          isBentoAdmin
            ? `${filteredOrders.length} dari ${orders.length} pesanan`
            : `Kelola pesanan dan jadwal produksi ${currentTenant.name}.`
        }
        actions={
          isBentoAdmin ? (
            <Button
              size="sm"
              variant={scheduleOpen || filters.deliveryDate ? 'primary' : 'secondary'}
              onClick={() => setScheduleOpen((v) => !v)}
            >
              <CalendarDays size={14} aria-hidden="true" />
              <span>Jadwal 7 Hari</span>
            </Button>
          ) : undefined
        }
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

      <div className={`${isBentoAdmin ? 'cb-admin-grid' : 'grid-4'} orders-page-stats`}>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard
            label={isBentoAdmin ? 'Total' : 'Total Pesanan'}
            value={stats.total}
            hint={isBentoAdmin ? undefined : 'Semua status pembayaran'}
            icon={isBentoAdmin ? undefined : <ClipboardList size={17} />}
          />
        </div>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard
            label={isBentoAdmin ? 'Verifikasi QRIS' : 'Menunggu Verifikasi'}
            value={stats.waiting}
            hint={isBentoAdmin ? undefined : 'Bukti QRIS perlu dicek'}
            icon={isBentoAdmin ? undefined : <Clock3 size={17} />}
          />
        </div>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard
            label={isBentoAdmin ? 'Lunas' : 'Pembayaran Lunas'}
            value={stats.paid}
            hint={isBentoAdmin ? undefined : 'Siap masuk produksi'}
            icon={isBentoAdmin ? undefined : <Wallet size={17} />}
          />
        </div>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard
            label={isBentoAdmin ? 'Produksi' : 'Dalam Pengerjaan'}
            value={stats.active}
            hint={isBentoAdmin ? undefined : 'Dikerjakan / siap kirim'}
            icon={isBentoAdmin ? undefined : <CheckCircle2 size={17} />}
          />
        </div>
      </div>

      {(!isBentoAdmin || scheduleOpen || filters.deliveryDate) && (
        <div className={`orders-page-schedule ${isBentoAdmin ? 'cb-expand-panel' : ''}`.trim()}>
          <ScheduleBoard
            orders={orders}
            getDailyLoad={getDailyLoad}
            selectedDate={filters.deliveryDate}
            onSelectDate={(deliveryDate) => setFilters((prev) => ({ ...prev, deliveryDate }))}
          />
        </div>
      )}

      {isBentoAdmin ? (
        <div className="cb-admin-toolbar" role="search" aria-label="Filter pesanan">
          <div style={{ position: 'relative' }}>
            <Search
              size={15}
              style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              aria-hidden="true"
            />
            <input
              className="input"
              style={{ paddingLeft: 34 }}
              placeholder="Cari kode, nama, atau tulisan kue..."
              value={filters.query}
              onChange={(event) => setFilters((prev) => ({ ...prev, query: event.target.value }))}
            />
          </div>

          <select
            className="select"
            aria-label="Status pembayaran"
            value={filters.paymentStatus}
            onChange={(event) => setFilters((prev) => ({ ...prev, paymentStatus: event.target.value }))}
          >
            {PAYMENT_FILTERS.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            className="select"
            aria-label="Status pengerjaan dapur"
            value={filters.orderStatus}
            onChange={(event) => setFilters((prev) => ({ ...prev, orderStatus: event.target.value }))}
          >
            {ORDER_FILTERS.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>

          {hasActiveFilter && (
            <Button size="sm" variant="ghost" onClick={() => setFilters(INITIAL_FILTERS)}>
              <X size={14} aria-hidden="true" /> Reset
            </Button>
          )}
        </div>
      ) : (
        <div className="orders-page-filters">
          <OrderFilters
            filters={filters}
            onChange={setFilters}
            onClear={() => setFilters(INITIAL_FILTERS)}
            resultCount={filteredOrders.length}
            totalCount={orders.length}
          />
        </div>
      )}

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
        <div className="orders-list">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              customer={customerById.get(order.customerId)}
              orderComplaints={complaints.filter(
                (cmp) => cmp.orderId === order.id || cmp.orderCode === order.orderCode
              )}
              getDailyLoad={getDailyLoad}
              getOrderEstimatedHours={getOrderEstimatedHours}
              onVerify={handleVerify}
              onExpire={handleExpire}
              onStatusChange={handleStatusChange}
              onReschedule={handleReschedule}
              onOpenCrm={(targetOrder, openForm) =>
                onNavigate?.('crm', {
                  customerId: targetOrder.customerId,
                  orderId: targetOrder.id,
                  orderCode: targetOrder.orderCode,
                  openComplaintForm: openForm,
                })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

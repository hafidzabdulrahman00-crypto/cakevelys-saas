import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { PageHeader, StatCard, AlertBanner, EmptyState } from '../../components/ui';
import OrderFilterBar from './OrderFilterBar';
import OrderCard from './OrderCard';
import DailyLoadCalendar from './DailyLoadCalendar';
import RescheduleModal from './RescheduleModal';
import ProofModal from './ProofModal';

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTomorrowStr() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function OrdersAdminPage({ onNavigateToCrm }) {
  const {
    currentTenant,
    orders,
    verifyOrderPayment,
    markOrderExpired,
    updateOrderStatus,
    rescheduleOrder,
    getDailyLoad,
  } = useStore();

  const today = getTodayStr();
  const tomorrow = getTomorrowStr();

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [showCalendar, setShowCalendar] = useState(true);

  // Modal states
  const [proofModal, setProofModal] = useState({ isOpen: false, type: 'proof', data: null });
  const [rescheduleOrderTarget, setRescheduleOrderTarget] = useState(null);

  // Hitung jumlah untuk pill status pembayaran
  const counts = useMemo(() => {
    return {
      all: orders.length,
      waiting_verification: orders.filter((o) => o.paymentStatus === 'waiting_verification').length,
      pending_payment: orders.filter((o) => o.paymentStatus === 'pending_payment').length,
      paid: orders.filter((o) => o.paymentStatus === 'paid').length,
      expired: orders.filter((o) => o.paymentStatus === 'expired').length,
      in_kitchen: orders.filter((o) => o.orderStatus === 'in_progress' || o.orderStatus === 'ready_to_deliver').length,
    };
  }, [orders]);

  // Penyaringan pesanan
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchCode = (order.orderCode || '').toLowerCase().includes(q);
        const matchCust = (order.customerName || '').toLowerCase().includes(q);
        const matchIg = (order.customerInstagram || '').toLowerCase().includes(q);
        const matchItem = (order.items || []).some(
          (it) => (it.name || '').toLowerCase().includes(q) || (it.flavor || '').toLowerCase().includes(q)
        );
        if (!matchCode && !matchCust && !matchIg && !matchItem) return false;
      }

      // 2. Payment Status
      if (paymentFilter !== 'all' && order.paymentStatus !== paymentFilter) {
        return false;
      }

      // 3. Order Status (Kitchen)
      if (orderStatusFilter !== 'all' && order.orderStatus !== orderStatusFilter) {
        return false;
      }

      // 4. Date Filter
      if (dateFilter === 'today' && order.deliveryDate !== today) {
        return false;
      }
      if (dateFilter === 'tomorrow' && order.deliveryDate !== tomorrow) {
        return false;
      }
      if (dateFilter === 'sameday' && !order.isSameDay) {
        return false;
      }

      return true;
    });
  }, [orders, searchQuery, paymentFilter, orderStatusFilter, dateFilter, today, tomorrow]);

  // Scroll to specific order from calendar
  const handleScrollToOrder = (orderId) => {
    const el = document.getElementById(`order-card-${orderId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.style.outline = '3px solid var(--primary)';
      setTimeout(() => {
        el.style.outline = 'none';
      }, 2000);
    }
  };

  return (
    <div className="stack-md">
      <PageHeader
        title="Manajemen Pesanan Masuk & Tracking Dapur"
        subtitle={`Verifikasi pembayaran QRIS, pantau antrean produksi kue, dan kelola jadwal kirim ${currentTenant.name}.`}
        module="ERP Order • Wilayah Anggota 3"
        actions={
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setShowCalendar(!showCalendar)}
          >
            {showCalendar ? 'Tutup Jadwal Kalender ▲' : 'Buka Jadwal & Kuota Dapur ▼'}
          </button>
        }
      />

      {/* Alert Banner jika ada pesanan menunggu verifikasi */}
      {counts.waiting_verification > 0 && (
        <AlertBanner
          tone="info"
          title={`Ada ${counts.waiting_verification} Pesanan Menunggu Verifikasi Pembayaran QRIS`}
          description="Pelanggan telah mengunggah bukti transfer. Silakan periksa nominal dan klik tombol 'Verifikasi 1-Klik: Lunas' agar pesanan dapat segera diproses di dapur."
          action={
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => {
                setPaymentFilter('waiting_verification');
                setOrderStatusFilter('all');
              }}
            >
              Tampilkan Pesanan
            </button>
          }
        />
      )}

      {/* Ringkasan Statistik Kartu */}
      <div className="grid-4">
        <StatCard
          label="Total Pesanan"
          value={counts.all}
          hint="Semua pesanan masuk"
          icon="📦"
        />
        <StatCard
          label="Menunggu Verifikasi"
          value={counts.waiting_verification}
          hint="Perlu cek bukti transfer"
          icon="⚡"
        />
        <StatCard
          label="Sedang Diproduksi"
          value={counts.in_kitchen}
          hint="Di dapur / baking / packing"
          icon="🎂"
        />
        <StatCard
          label="Pesanan Lunas"
          value={counts.paid}
          hint="Pembayaran terverifikasi"
          icon="✓"
        />
      </div>

      {/* Kalender Kapasitas Harian */}
      {showCalendar && (
        <DailyLoadCalendar
          orders={orders}
          getDailyLoad={getDailyLoad}
          currentTenant={currentTenant}
          onSelectOrder={handleScrollToOrder}
        />
      )}

      {/* Filter Bar */}
      <OrderFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        paymentFilter={paymentFilter}
        onPaymentFilterChange={setPaymentFilter}
        orderStatusFilter={orderStatusFilter}
        onOrderStatusFilterChange={setOrderStatusFilter}
        dateFilter={dateFilter}
        onDateFilterChange={setDateFilter}
        counts={counts}
      />

      {/* Daftar Kartu Pesanan */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--cocoa)' }}>
            Menampilkan {filteredOrders.length} dari {orders.length} Pesanan
          </div>
          {(paymentFilter !== 'all' || orderStatusFilter !== 'all' || dateFilter !== 'all' || searchQuery) && (
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => {
                setSearchQuery('');
                setPaymentFilter('all');
                setOrderStatusFilter('all');
                setDateFilter('all');
              }}
            >
              Reset Semua Filter
            </button>
          )}
        </div>

        {filteredOrders.length === 0 ? (
          <EmptyState
            title="Tidak Ada Pesanan yang Sesuai"
            description="Coba ubah kata kunci pencarian atau sesuaikan pilihan filter status pembayaran/pengerjaan dapur."
            action={
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearchQuery('');
                  setPaymentFilter('all');
                  setOrderStatusFilter('all');
                  setDateFilter('all');
                }}
              >
                Tampilkan Semua Pesanan
              </button>
            }
          />
        ) : (
          filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onVerifyPayment={verifyOrderPayment}
              onMarkExpired={markOrderExpired}
              onUpdateStatus={updateOrderStatus}
              onOpenReschedule={(ord) => setRescheduleOrderTarget(ord)}
              onViewProof={(ord) =>
                setProofModal({
                  isOpen: true,
                  type: 'proof',
                  data: ord,
                })
              }
              onViewReference={(ord) =>
                setProofModal({
                  isOpen: true,
                  type: 'reference',
                  data: ord,
                })
              }
              onOpenComplaintForm={() => {
                if (onNavigateToCrm) {
                  onNavigateToCrm(order);
                } else {
                  alert(
                    `Untuk komplain pesanan ${order.orderCode}, silakan buka modul menu CRM (Komplain Kesalahan Produksi).`
                  );
                }
              }}
            />
          ))
        )}
      </div>

      {/* Modal Penjadwalan Ulang (Reschedule) */}
      <RescheduleModal
        isOpen={Boolean(rescheduleOrderTarget)}
        onClose={() => setRescheduleOrderTarget(null)}
        order={rescheduleOrderTarget}
        onReschedule={rescheduleOrder}
        getDailyLoad={getDailyLoad}
      />

      {/* Modal Preview Bukti Bayar / Foto Referensi */}
      <ProofModal
        isOpen={proofModal.isOpen}
        onClose={() => setProofModal({ isOpen: false, type: 'proof', data: null })}
        type={proofModal.type}
        data={proofModal.data}
      />
    </div>
  );
}

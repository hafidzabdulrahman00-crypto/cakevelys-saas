import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Badge, Card, PageHeader } from '../../components/ui';

/**
 * WILAYAH EKSKLUSIF ANGGOTA 3 (Branch: feat/orders-crm)
 * Folder: src/features/orders-admin/
 * Baca PROJECT_RULES.md dan src/context/StoreContext.jsx sebelum mulai mengisi halaman ini!
 */
export default function OrdersAdminPage() {
  const { currentTenant, orders } = useStore();
  const waitingVerify = orders.filter((o) => o.paymentStatus === 'waiting_verification').length;

  return (
    <div className="stack-md">
      <PageHeader
        title="Manajemen Pesanan Masuk, Verifikasi & Tracking"
        subtitle={`Antrean pesanan otomatis dari portal pelanggan ${currentTenant.name}.`}
        module="ERP Order • Wilayah Anggota 3"
      />

      <div className="starter-box">
        <div className="row-between">
          <h2>Siap Dikerjakan oleh Anggota 3</h2>
          <Badge tone="info">Branch: feat/orders-crm</Badge>
        </div>
        <p style={{ marginTop: 6, fontSize: 14, color: 'var(--cocoa-soft)' }}>
          Saat ini terdapat <strong>{orders.length} pesanan simulasi</strong> ({waitingVerify} menunggu verifikasi QRIS) di{' '}
          <code>useStore()</code>. Edit hanya di dalam <code>src/features/orders-admin/</code> dan <code>src/features/crm/</code>.
        </p>

        <ul className="checklist-list">
          <li>
            <strong>Daftar Pesanan & Filter Status:</strong> filter berdasarkan status pembayaran dan status produksi; tampilkan bukti bayar unggahan pelanggan & foto referensi.
          </li>
          <li>
            <strong>Verifikasi Bayar 1 Klik:</strong> panggil <code>verifyOrderPayment(orderId)</code> untuk menandai <strong>Lunas</strong> (atau <code>markOrderExpired(orderId)</code> jika melewati batas waktu tanpa dibayar).
          </li>
          <li>
            <strong>Update Status Tracking sampai Selesai:</strong> panggil <code>updateOrderStatus(orderId, nextStatus)</code> untuk memajukan <code>unprocessed</code> → <code>in_progress</code> → <code>ready_to_deliver</code> → <code>completed</code> (hanya untuk order <strong>Lunas</strong>).
          </li>
          <li>
            <strong>Jadwal Harian & Reschedule Maks. H-1:</strong> tampilkan kepadatan per tanggal lewat <code>getDailyLoad(date)</code> + fitur ubah tanggal lewat <code>rescheduleOrder(orderId, newDate, reason)</code>. <strong>PENTING:</strong> jangan buat tombol <em>cancel + refund</em> pembatalan pelanggan!
          </li>
        </ul>
      </div>

      <Card title="Aksi StoreContext yang Sudah Siap Dipakai">
        <div className="code-block">
          orders, getDailyLoad(dateStr), verifyOrderPayment(orderId), markOrderExpired(orderId), updateOrderStatus(orderId, nextStatus), rescheduleOrder(orderId, newDate, reason)
        </div>
      </Card>
    </div>
  );
}

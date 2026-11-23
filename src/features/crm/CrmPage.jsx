import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Badge, Card, PageHeader } from '../../components/ui';

/**
 * WILAYAH EKSKLUSIF ANGGOTA 3 (Branch: feat/orders-crm)
 * Folder: src/features/crm/
 * Baca PROJECT_RULES.md dan src/context/StoreContext.jsx sebelum mulai mengisi halaman ini!
 */
export default function CrmPage() {
  const { currentTenant, customers, complaints } = useStore();

  return (
    <div className="stack-md">
      <PageHeader
        title="CRM — Data Pelanggan & Komplain Kesalahan Produksi"
        subtitle={`Riwayat belanja pelanggan dan pencatatan komplain terpisah untuk ${currentTenant.name}.`}
        module="CRM • Wilayah Anggota 3"
      />

      <div className="starter-box">
        <div className="row-between">
          <h2>Siap Dikerjakan oleh Anggota 3</h2>
          <Badge tone="info">Branch: feat/orders-crm</Badge>
        </div>
        <p style={{ marginTop: 6, fontSize: 14, color: 'var(--cocoa-soft)' }}>
          Tersedia <strong>{customers.length} pelanggan simulasi</strong> dan <strong>{complaints.length} catatan komplain</strong> di{' '}
          <code>useStore()</code>.
        </p>

        <ul className="checklist-list">
          <li>
            <strong>Daftar & Riwayat Pelanggan:</strong> tampilkan daftar pelanggan dari <code>customers</code>, cari pelanggan, tambah catatan preferensi/alergi lewat <code>addCustomer(payload)</code>, dan tampilkan daftar pesanan milik pelanggan tersebut (tertarik otomatis dari <code>orders</code>).
          </li>
          <li>
            <strong>Pencatatan Komplain Kesalahan Produksi (Terpisah dari Pembatalan!):</strong> buat form <code>createComplaint(payload)</code> yang menempel pada ID pesanan terkait dengan 2 pilihan penyelesaian: <strong>Buat Ulang / Ganti Produk</strong> (<code>remake</code>) atau <strong>Refund ±20% harga produk</strong> (<code>refund_20</code>, hitung otomatis patokan 20% dan otomatis tercatat di laporan keuangan Anggota 4!).
          </li>
          <li>
            <strong>Penutupan Kasus:</strong> tombol tandai selesai lewat <code>resolveComplaint(complaintId)</code>.
          </li>
        </ul>
      </div>

      <Card title="Aksi StoreContext yang Sudah Siap Dipakai">
        <div className="code-block">
          customers, orders, complaints, addCustomer(payload), createComplaint(payload), resolveComplaint(complaintId, patch)
        </div>
      </Card>
    </div>
  );
}

import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Badge, Card, PageHeader, formatRupiah } from '../../components/ui';

/**
 * WILAYAH EKSKLUSIF ANGGOTA 2 (Branch: feat/storefront)
 * Folder: src/features/storefront/
 * Baca PROJECT_RULES.md dan src/context/StoreContext.jsx sebelum mulai mengisi halaman ini!
 */
export default function StorefrontPage() {
  const { currentTenant, orders } = useStore();

  return (
    <div className="stack-md">
      <PageHeader
        title="Portal Pemesanan Mandiri & Lacak Pesanan"
        subtitle={`Halaman sisi pelanggan untuk ${currentTenant.name} — pesan langsung, bayar QRIS Dinamis, dan lacak progres.`}
        module="Portal Pelanggan • Wilayah Anggota 2"
      />

      <div className="starter-box">
        <div className="row-between">
          <h2>Siap Dikerjakan oleh Anggota 2</h2>
          <Badge tone="info">Branch: feat/storefront</Badge>
        </div>
        <p style={{ marginTop: 6, fontSize: 14, color: 'var(--cocoa-soft)' }}>
          Kerangka ini sudah terhubung langsung ke <code>useStore()</code> dan konverter <strong>QRIS Dinamis Opsi 2</strong> di{' '}
          <code>src/utils/qris.js</code>. Cukup edit file di dalam folder <code>src/features/storefront/</code> agar bebas bentrok di GitHub.
        </p>

        <ul className="checklist-list">
          <li>
            <strong>Katalog & Form Order Mandiri:</strong> tampilkan produk toko ({currentTenant.catalog.length} produk tersedia), pilih rasa/ukuran/tulisan/<em>add-ons</em>, unggah foto referensi, dan tampilkan <strong>sisa slot tanggal</strong> via <code>getDailyLoad(tanggal)</code>.
          </li>
          <li>
            <strong>Rincian Harga & Ketentuan Usaha:</strong> pisahkan <em>Base Cake</em>, <em>Design Fee</em>, <em>Delivery Fee</em>, dan <em>Add-ons</em> + tampilkan <code>currentTenant.termsText</code> (*no-cancel*, *reschedule* H-1, *100% homemade*).
          </li>
          <li>
            <strong>Checkout QRIS Dinamis Opsi 2:</strong> setelah panggil <code>createCustomerOrder(payload)</code>, ubah <code>currentTenant.staticQrisString</code> + total harga lewat <code>convertStaticToDynamicQris()</code> & <code>generateQrisDataUrl()</code>, lalu sediakan unggah bukti bayar lewat <code>uploadPaymentProof(orderId, namaFile)</code>.
          </li>
          <li>
            <strong>Tab Lacak Pesanan (Order Tracking):</strong> input kode order (contoh coba: <code>{orders[0]?.orderCode || 'CV-2026-001'}</code>) memanggil <code>trackOrderByCode(kode)</code> untuk menampilkan status progres secara <em>real-time</em>.
          </li>
        </ul>
      </div>

      <Card title="Pratinjau Katalog Aktif dari StoreContext" subtitle="Otomatis mengikuti toko SaaS yang dipilih di kanan atas.">
        <div className="grid-3">
          {currentTenant.catalog.map((item) => (
            <div key={item.id} style={{ padding: 14, borderRadius: 10, border: '1px solid var(--border-soft)' }}>
              <Badge tone="neutral">{item.category}</Badge>
              <h3 style={{ marginTop: 8, fontSize: 15 }}>{item.name}</h3>
              <div style={{ marginTop: 6, fontWeight: 800, color: 'var(--primary)' }}>
                Mulai {formatRupiah(item.basePrice)}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                Estimasi produksi: {item.timeNote}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

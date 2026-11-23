import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Badge, Card, PageHeader, formatRupiah } from '../../components/ui';

/**
 * WILAYAH EKSKLUSIF ANGGOTA 4 (Branch: feat/scm-finance)
 * Folder: src/features/finance/
 * Baca PROJECT_RULES.md dan src/context/StoreContext.jsx sebelum mulai mengisi halaman ini!
 */
export default function FinancePage() {
  const { currentTenant, getMonthlyFinanceSummary } = useStore();
  const summary = getMonthlyFinanceSummary();

  return (
    <div className="stack-md">
      <PageHeader
        title="Ringkasan Penjualan & Keuangan Otomatis"
        subtitle={`Menggantikan perhitungan manual Google Sheets untuk ${currentTenant.name} — tertarik langsung dari Order, SCM, dan Komplain.`}
        module="ERP Keuangan • Wilayah Anggota 4"
      />

      <div className="starter-box">
        <div className="row-between">
          <h2>Siap Dikerjakan oleh Anggota 4</h2>
          <Badge tone="info">Branch: feat/scm-finance</Badge>
        </div>
        <p style={{ marginTop: 6, fontSize: 14, color: 'var(--cocoa-soft)' }}>
          Ringkasan otomatis dari <code>getMonthlyFinanceSummary()</code> sudah menghitung Penjualan Selesai{' '}
          <strong>{formatRupiah(summary.totalSalesCompleted)}</strong> (rata-rata{' '}
          <strong>{formatRupiah(summary.averageOrderValue)}</strong>/order) dan Belanja Bahan{' '}
          <strong>{formatRupiah(summary.totalMaterialExpense)}</strong>.
        </p>

        <ul className="checklist-list">
          <li>
            <strong>Kartu Ringkasan Bulanan:</strong> tampilkan Total Penjualan Selesai, Rata-rata Penjualan per Order (seperti Google Sheets Cakevelys), Total Belanja Bahan (dari SCM), Total Kompensasi Komplain ±20% (dari CRM), Estimasi Biaya Operasional (listrik/air), dan Estimasi Arus Kas Bersih.
          </li>
          <li>
            <strong>Rincian 4 Komponen Harga per Pesanan:</strong> tabel rincian <em>Base Cake</em>, <em>Design Fee</em>, <em>Delivery Fee</em>, dan <em>Add-ons</em> dari pesanan yang sudah lunas/selesai.
          </li>
          <li>
            <strong>Riwayat Pengeluaran Bahan & Kompensasi:</strong> daftar nota pembelian <code>received</code> (dari <code>purchases</code>) dan daftar kompensasi <code>refund_20</code> (dari <code>complaints</code>) sehingga integrasi ERP–SCM–CRM terlihat jelas.
          </li>
        </ul>
      </div>

      <Card title="Aksi & Data StoreContext yang Sudah Siap Dipakai">
        <div className="code-block">
          getMonthlyFinanceSummary(), orders, purchases, complaints, currentTenant.monthlyOverheadEstimate
        </div>
      </Card>
    </div>
  );
}

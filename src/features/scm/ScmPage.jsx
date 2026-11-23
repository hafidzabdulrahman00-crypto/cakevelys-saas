import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Badge, Card, PageHeader } from '../../components/ui';

/**
 * WILAYAH EKSKLUSIF ANGGOTA 4 (Branch: feat/scm-finance)
 * Folder: src/features/scm/
 * Baca PROJECT_RULES.md dan src/context/StoreContext.jsx sebelum mulai mengisi halaman ini!
 */
export default function ScmPage() {
  const { currentTenant, suppliers, inventory, purchases } = useStore();
  const lowStock = inventory.filter((i) => Number(i.currentStock) <= Number(i.minThreshold)).length;

  return (
    <div className="stack-md">
      <PageHeader
        title="SCM — Pemasok, Pembelian Bahan & Stok Terbaca"
        subtitle={`Pemantauan bahan baku, nota belanja, dan pemasok utama/cadangan untuk ${currentTenant.name}.`}
        module="SCM • Wilayah Anggota 4"
      />

      <div className="starter-box">
        <div className="row-between">
          <h2>Siap Dikerjakan oleh Anggota 4</h2>
          <Badge tone="info">Branch: feat/scm-finance</Badge>
        </div>
        <p style={{ marginTop: 6, fontSize: 14, color: 'var(--cocoa-soft)' }}>
          Tersedia <strong>{suppliers.length} pemasok</strong>, <strong>{inventory.length} bahan baku</strong> ({lowStock} menipis), dan{' '}
          <strong>{purchases.length} transaksi pembelian</strong> di <code>useStore()</code>.
        </p>

        <ul className="checklist-list">
          <li>
            <strong>Daftar Stok Terbaca:</strong> tampilkan bahan baku, stok saat ini, satuan, penanda <strong>Stok Menipis</strong> (saat <code>currentStock &lt;= minThreshold</code>), info pemasok utama (online 3–4 hari) & pemasok cadangan, serta tombol penyesuaian stok manual lewat <code>adjustStockManual(itemId, newQty)</code> dan tambah bahan lewat <code>addInventoryItem(payload)</code>.
          </li>
          <li>
            <strong>Master Pemasok:</strong> daftar & form tambah pemasok lewat <code>addSupplier(payload)</code> (kanal Offline/Online, estimasi hari kirim, status Cadangan/Backup).
          </li>
          <li>
            <strong>Pembelian Bahan & Nota Belanja:</strong> buat transaksi lewat <code>createPurchase(payload)</code> dan tombol <strong>Tandai Barang Diterima</strong> lewat <code>markPurchaseReceived(purchaseId)</code> — stok langsung bertambah & nominal nota langsung masuk Pengeluaran Keuangan!
          </li>
          <li>
            <strong>Batasan Wajib:</strong> JANGAN membuat pengurangan stok bahan mentah otomatis berbasis resep kue sebelum resep & takaran dikonfirmasi.
          </li>
        </ul>
      </div>

      <Card title="Aksi StoreContext yang Sudah Siap Dipakai">
        <div className="code-block">
          suppliers, inventory, purchases, addSupplier(payload), addInventoryItem(payload), adjustStockManual(itemId, newQty), createPurchase(payload), markPurchaseReceived(purchaseId)
        </div>
      </Card>
    </div>
  );
}

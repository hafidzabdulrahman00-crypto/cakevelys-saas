import React, { useMemo, useState } from 'react';
import { AlertTriangle, ClipboardList, Package, Users } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  AlertBanner,
  Button,
  PageHeader,
  StatCard,
  formatRupiah,
} from '../../components/ui';
import InventoryFormDialog from './components/InventoryFormDialog';
import InventoryList from './components/InventoryList';
import PurchaseFormDialog from './components/PurchaseFormDialog';
import PurchaseList from './components/PurchaseList';
import StockAdjustDialog from './components/StockAdjustDialog';
import SupplierFormDialog from './components/SupplierFormDialog';
import SupplierList from './components/SupplierList';
import { isLowStock } from './utils';

export default function ScmPage() {
  const {
    currentTenant,
    suppliers,
    inventory,
    purchases,
    addSupplier,
    addInventoryItem,
    adjustStockManual,
    createPurchase,
    markPurchaseReceived,
  } = useStore();

  const [notice, setNotice] = useState(null);
  const [stockTarget, setStockTarget] = useState(null);
  const [supplierOpen, setSupplierOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [purchaseOpen, setPurchaseOpen] = useState(false);

  const stats = useMemo(() => {
    const received = purchases.filter((purchase) => purchase.status === 'received');
    return {
      materials: inventory.length,
      lowStock: inventory.filter(isLowStock).length,
      primarySuppliers: suppliers.filter((supplier) => !supplier.isBackup).length,
      backupSuppliers: suppliers.filter((supplier) => supplier.isBackup).length,
      receivedCount: received.length,
      receivedTotal: received.reduce((sum, purchase) => sum + (Number(purchase.totalCost) || 0), 0),
      orderedCount: purchases.filter((purchase) => purchase.status === 'ordered').length,
    };
  }, [inventory, suppliers, purchases]);

  const notify = (title, description, tone = 'success') => setNotice({ title, description, tone });

  const handleAddSupplier = (payload) => {
    const created = addSupplier(payload);
    setSupplierOpen(false);
    notify('Pemasok ditambahkan', `${created.name} tersimpan sebagai pemasok ${created.isBackup ? 'cadangan' : 'utama'} (${created.channel}).`);
  };

  const handleAddInventory = (payload) => {
    const created = addInventoryItem(payload);
    setInventoryOpen(false);
    notify('Bahan ditambahkan', `${created.name} masuk daftar stok dengan batas minimum ${created.minThreshold} ${created.unit}.`);
  };

  const handleAdjustStock = (itemId, newQty) => {
    const item = inventory.find((entry) => entry.id === itemId);
    adjustStockManual(itemId, newQty);
    setStockTarget(null);
    notify('Stok disesuaikan', `${item?.name || itemId} sekarang tercatat ${newQty} ${item?.unit || ''}`.trim() + '.');
  };

  const handleCreatePurchase = (payload) => {
    const created = createPurchase(payload);
    setPurchaseOpen(false);
    notify(
      'Nota belanja dibuat',
      `${created.receiptNumber} dari ${created.supplierName} menunggu barang. Klik "Tandai Barang Diterima" setelah barang sampai.`,
      'info'
    );
  };

  const handleReceive = (purchase) => {
    markPurchaseReceived(purchase.id);
    const added = (purchase.items || []).map((item) => `${item.name} +${item.qty}`).join(', ');
    notify(
      'Barang diterima',
      `${purchase.receiptNumber} lunas dicatat. Stok bertambah (${added}) dan ${formatRupiah(purchase.totalCost)} masuk pengeluaran Keuangan.`
    );
  };

  return (
    <div className="stack-md">
      <PageHeader
        title="SCM — Pemasok, Pembelian & Stok Terbaca"
        subtitle={`Pemantauan bahan baku, nota belanja, dan pemasok untuk ${currentTenant.name}.`}
        module="SCM • Anggota 4"
        actions={
          <>
            <Button size="sm" variant="secondary" onClick={() => setSupplierOpen(true)}>
              <Users size={14} /> Tambah Pemasok
            </Button>
            <Button size="sm" onClick={() => setPurchaseOpen(true)}>
              <ClipboardList size={14} /> Buat Nota Belanja
            </Button>
          </>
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

      <AlertBanner
        tone="warning"
        title="Aturan Stok Cakevelys"
        description="Stok TIDAK dikurangi otomatis oleh resep kue (resep belum tervalidasi). Stok bertambah hanya saat nota pembelian ditandai Diterima. Bahan dengan stok ≤ batas minimum otomatis berpenanda Stok Menipis."
      />

      <div className="grid-4">
        <StatCard label="Jenis Bahan" value={stats.materials} hint="Terdaftar di dapur" icon={<Package size={17} />} />
        <StatCard
          label="Stok Menipis"
          value={stats.lowStock}
          hint="Perlu segera dipesan"
          icon={<AlertTriangle size={17} />}
        />
        <StatCard
          label="Pemasok"
          value={suppliers.length}
          hint={`${stats.primarySuppliers} utama · ${stats.backupSuppliers} cadangan`}
          icon={<Users size={17} />}
        />
        <StatCard
          label="Nota Diterima"
          value={stats.receivedCount}
          hint={`${formatRupiah(stats.receivedTotal)} · ${stats.orderedCount} menunggu`}
          icon={<ClipboardList size={17} />}
        />
      </div>

      <InventoryList
        inventory={inventory}
        suppliers={suppliers}
        onAdjust={setStockTarget}
        onAdd={() => setInventoryOpen(true)}
      />

      <div className="grid-2">
        <SupplierList suppliers={suppliers} onAdd={() => setSupplierOpen(true)} />
        <PurchaseList
          purchases={purchases}
          suppliers={suppliers}
          onReceive={handleReceive}
          onAdd={() => setPurchaseOpen(true)}
        />
      </div>

      <StockAdjustDialog
        open={Boolean(stockTarget)}
        item={stockTarget}
        onClose={() => setStockTarget(null)}
        onSubmit={handleAdjustStock}
      />
      <SupplierFormDialog
        open={supplierOpen}
        onClose={() => setSupplierOpen(false)}
        onSubmit={handleAddSupplier}
      />
      <InventoryFormDialog
        open={inventoryOpen}
        suppliers={suppliers}
        onClose={() => setInventoryOpen(false)}
        onSubmit={handleAddInventory}
      />
      <PurchaseFormDialog
        open={purchaseOpen}
        suppliers={suppliers}
        inventory={inventory}
        onClose={() => setPurchaseOpen(false)}
        onSubmit={handleCreatePurchase}
      />
    </div>
  );
}

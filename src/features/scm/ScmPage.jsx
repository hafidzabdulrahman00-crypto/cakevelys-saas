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
import { isBentoVariant } from '../../utils/uiVariant';
import SegmentedControl from '../../components/SegmentedControl';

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

  const isBentoAdmin = isBentoVariant();
  const [scmTab, setScmTab] = useState('inventory');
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
    <div className={`stack-md ${isBentoAdmin ? 'cb-admin-page' : ''}`.trim()}>
      <PageHeader
        title={isBentoAdmin ? 'Stok Bahan' : 'Stok Bahan, Pemasok & Nota Belanja'}
        subtitle={
          isBentoAdmin
            ? 'Stok bertambah saat nota belanja ditandai Diterima'
            : `Pemantauan bahan baku, nota belanja, dan pemasok untuk ${currentTenant.name}.`
        }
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

      {!isBentoAdmin && (
        <AlertBanner
          tone="warning"
          title="Aturan Stok Cakevelys"
          description="Stok TIDAK dikurangi otomatis oleh resep kue (resep belum tervalidasi). Stok bertambah hanya saat nota pembelian ditandai Diterima. Bahan dengan stok ≤ batas minimum otomatis berpenanda Stok Menipis."
        />
      )}

      <div className={isBentoAdmin ? 'cb-admin-grid' : 'grid-4'}>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard
            label={isBentoAdmin ? 'Bahan Baku' : 'Jenis Bahan'}
            value={stats.materials}
            hint={isBentoAdmin ? undefined : 'Terdaftar di dapur'}
            icon={isBentoAdmin ? undefined : <Package size={17} />}
          />
        </div>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard
            label="Stok Menipis"
            value={stats.lowStock}
            hint={isBentoAdmin ? undefined : 'Perlu segera dipesan'}
            icon={isBentoAdmin ? undefined : <AlertTriangle size={17} />}
          />
        </div>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard
            label="Pemasok"
            value={suppliers.length}
            hint={isBentoAdmin ? `${stats.primarySuppliers} utama` : `${stats.primarySuppliers} utama · ${stats.backupSuppliers} cadangan`}
            icon={isBentoAdmin ? undefined : <Users size={17} />}
          />
        </div>
        <div className={isBentoAdmin ? 'cb-admin-span-3' : undefined}>
          <StatCard
            label="Nota Diterima"
            value={stats.receivedCount}
            hint={isBentoAdmin ? formatRupiah(stats.receivedTotal) : `${formatRupiah(stats.receivedTotal)} · ${stats.orderedCount} menunggu`}
            icon={isBentoAdmin ? undefined : <ClipboardList size={17} />}
          />
        </div>
      </div>

      {isBentoAdmin && (
        <div className="cb-segmented-wrap">
          <SegmentedControl
            ariaLabel="Tampilan stok dan pengadaan"
            value={scmTab}
            onChange={setScmTab}
            options={[
              { id: 'inventory', label: `Stok Dapur (${inventory.length})` },
              { id: 'purchases', label: `Nota Belanja (${purchases.length})` },
              { id: 'suppliers', label: `Pemasok (${suppliers.length})` },
            ]}
          />
        </div>
      )}

      {(!isBentoAdmin || scmTab === 'inventory') && (
        <div key="scm-inventory" className={isBentoAdmin ? 'cb-tab-panel' : undefined}>
          <InventoryList
            inventory={inventory}
            suppliers={suppliers}
            minimal={isBentoAdmin}
            onAdjust={setStockTarget}
            onAdd={() => setInventoryOpen(true)}
          />
        </div>
      )}

      {!isBentoAdmin ? (
        <div className="grid-2">
          <SupplierList suppliers={suppliers} onAdd={() => setSupplierOpen(true)} />
          <PurchaseList
            purchases={purchases}
            suppliers={suppliers}
            onReceive={handleReceive}
            onAdd={() => setPurchaseOpen(true)}
          />
        </div>
      ) : (
        <>
          {scmTab === 'purchases' && (
            <div key="scm-purchases" className="cb-tab-panel">
              <PurchaseList
                purchases={purchases}
                suppliers={suppliers}
                onReceive={handleReceive}
                onAdd={() => setPurchaseOpen(true)}
              />
            </div>
          )}
          {scmTab === 'suppliers' && (
            <div key="scm-suppliers" className="cb-tab-panel">
              <SupplierList suppliers={suppliers} onAdd={() => setSupplierOpen(true)} />
            </div>
          )}
        </>
      )}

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

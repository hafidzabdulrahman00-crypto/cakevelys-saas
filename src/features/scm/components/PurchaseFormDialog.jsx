import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AlertBanner, Button, formatRupiah } from '../../../components/ui';
import Modal from './Modal';
import { todayIso } from '../utils';

function emptyRow() {
  return { inventoryId: '', qty: 1 };
}

function emptyForm() {
  return {
    supplierId: '',
    date: todayIso(),
    receiptNumber: '',
    totalCost: 0,
    items: [emptyRow()],
  };
}

export default function PurchaseFormDialog({ open, suppliers, inventory, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (open) setForm(emptyForm());
  }, [open]);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const updateRow = (index, key, value) =>
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((row, i) => (i === index ? { ...row, [key]: value } : row)),
    }));

  const supplier = suppliers.find((item) => item.id === form.supplierId);
  const validItems = form.items.filter((row) => row.inventoryId && Number(row.qty) > 0);
  const canSubmit = Boolean(form.supplierId) && validItems.length > 0 && Number(form.totalCost) > 0;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      supplierId: form.supplierId,
      supplierName: supplier?.name || '-',
      date: form.date || todayIso(),
      receiptNumber: form.receiptNumber.trim() || '-',
      items: validItems.map((row) => ({
        inventoryId: row.inventoryId,
        name: inventory.find((item) => item.id === row.inventoryId)?.name || '-',
        qty: Number(row.qty),
      })),
      totalCost: Number(form.totalCost),
      status: 'ordered',
    });
    setForm(emptyForm());
  };

  return (
    <Modal
      open={open}
      title="Buat Nota Belanja Bahan"
      subtitle="Nota dibuat sebagai 'Menunggu Barang'. Stok bertambah setelah tombol Diterima ditekan."
      onClose={onClose}
      width={720}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="purchase-form" disabled={!canSubmit}>
            Simpan Nota Belanja
          </Button>
        </>
      }
    >
      <form id="purchase-form" onSubmit={handleSubmit} className="stack-md">
        <AlertBanner
          tone="info"
          title="Tanpa pengurangan stok otomatis"
          description="Sistem tidak mengurangi bahan berdasarkan resep kue. Stok hanya bertambah saat nota ditandai Diterima."
        />

        <div className="grid-2">
          <div className="field">
            <label>Pemasok *</label>
            <select className="select" value={form.supplierId} onChange={(event) => update('supplierId', event.target.value)}>
              <option value="">Pilih pemasok...</option>
              {suppliers.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} {item.isBackup ? '(Cadangan)' : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Tanggal Nota</label>
            <input className="input" type="date" value={form.date} onChange={(event) => update('date', event.target.value)} />
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label>Nomor Nota / Invoice</label>
            <input
              className="input"
              value={form.receiptNumber}
              onChange={(event) => update('receiptNumber', event.target.value)}
              placeholder="Contoh: NOTA-SIM-2026-03"
            />
          </div>
          <div className="field">
            <label>Total Biaya Nota *</label>
            <input
              className="input"
              type="number"
              min="0"
              value={form.totalCost}
              onChange={(event) => update('totalCost', event.target.value)}
            />
            <span className="field-hint">Nominal ini yang akan masuk pengeluaran saat nota diterima.</span>
          </div>
        </div>

        <div>
          <div className="row-between" style={{ marginBottom: 8 }}>
            <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--cocoa)' }}>Rincian Bahan *</label>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setForm((prev) => ({ ...prev, items: [...prev.items, emptyRow()] }))}
            >
              <Plus size={14} /> Tambah Baris
            </Button>
          </div>

          <div className="stack-sm">
            {form.items.map((row, index) => (
              <div key={index} className="row-gap" style={{ alignItems: 'flex-end' }}>
                <div className="field" style={{ flex: 2, minWidth: 160 }}>
                  <label style={{ fontSize: 12 }}>Bahan</label>
                  <select
                    className="select"
                    value={row.inventoryId}
                    onChange={(event) => updateRow(index, 'inventoryId', event.target.value)}
                  >
                    <option value="">Pilih bahan...</option>
                    {inventory.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.unit})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field" style={{ width: 100 }}>
                  <label style={{ fontSize: 12 }}>Jumlah</label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    value={row.qty}
                    onChange={(event) => updateRow(index, 'qty', event.target.value)}
                  />
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }))
                  }
                  disabled={form.items.length === 1}
                  aria-label="Hapus baris"
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="row-between" style={{ fontSize: 13 }}>
          <span style={{ color: 'var(--text-muted)' }}>Total nota</span>
          <strong style={{ color: 'var(--primary)' }}>{formatRupiah(form.totalCost)}</strong>
        </div>
      </form>
    </Modal>
  );
}

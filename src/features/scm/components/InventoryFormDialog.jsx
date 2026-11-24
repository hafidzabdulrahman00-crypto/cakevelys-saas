import React, { useState } from 'react';
import { Button } from '../../../components/ui';
import Modal from './Modal';

const EMPTY = {
  name: '',
  unit: 'pack',
  currentStock: 0,
  minThreshold: 1,
  primarySupplierId: '',
  backupSupplierId: '',
};

export default function InventoryFormDialog({ open, suppliers, onClose, onSubmit }) {
  const [form, setForm] = useState(EMPTY);
  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    onSubmit({
      name: form.name.trim(),
      unit: form.unit.trim() || 'pcs',
      currentStock: Math.max(0, Number(form.currentStock) || 0),
      minThreshold: Math.max(1, Number(form.minThreshold) || 1),
      primarySupplierId: form.primarySupplierId,
      backupSupplierId: form.backupSupplierId,
    });
    setForm(EMPTY);
  };

  return (
    <Modal
      open={open}
      title="Tambah Bahan Baku"
      subtitle="Stok awal bisa 0; penanda Stok Menipis muncul otomatis sesuai batas minimum."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="inventory-form" disabled={!form.name.trim()}>
            Simpan Bahan
          </Button>
        </>
      }
    >
      <form id="inventory-form" onSubmit={handleSubmit} className="stack-md">
        <div className="grid-2">
          <div className="field">
            <label>Nama Bahan *</label>
            <input
              className="input"
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
              placeholder="Contoh: Whipped Cream 1L"
            />
          </div>
          <div className="field">
            <label>Satuan</label>
            <input
              className="input"
              value={form.unit}
              onChange={(event) => update('unit', event.target.value)}
              placeholder="pack, kotak, blok..."
            />
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label>Stok Awal</label>
            <input
              className="input"
              type="number"
              min="0"
              value={form.currentStock}
              onChange={(event) => update('currentStock', event.target.value)}
            />
          </div>
          <div className="field">
            <label>Batas Minimum (Stok Menipis)</label>
            <input
              className="input"
              type="number"
              min="1"
              value={form.minThreshold}
              onChange={(event) => update('minThreshold', event.target.value)}
            />
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label>Pemasok Utama</label>
            <select
              className="select"
              value={form.primarySupplierId}
              onChange={(event) => update('primarySupplierId', event.target.value)}
            >
              <option value="">Pilih pemasok utama</option>
              {suppliers.filter((supplier) => !supplier.isBackup).map((supplier) => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Pemasok Cadangan</label>
            <select
              className="select"
              value={form.backupSupplierId}
              onChange={(event) => update('backupSupplierId', event.target.value)}
            >
              <option value="">Belum ditentukan</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.name}{supplier.isBackup ? ' (Cadangan)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
      </form>
    </Modal>
  );
}

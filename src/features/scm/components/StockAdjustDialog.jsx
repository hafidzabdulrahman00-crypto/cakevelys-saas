import React, { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { AlertBanner, Badge, Button } from '../../../components/ui';
import Modal from './Modal';
import { isLowStock } from '../utils';

export default function StockAdjustDialog({ open, item, onClose, onSubmit }) {
  const [qty, setQty] = useState(0);

  useEffect(() => {
    if (open && item) setQty(Number(item.currentStock) || 0);
  }, [open, item]);

  if (!item) return null;

  const value = Math.max(0, Number(qty) || 0);
  const willBeLow = value <= Number(item.minThreshold);

  return (
    <Modal
      open={open}
      title="Sesuaikan Stok Manual"
      subtitle={`${item.name} · ${item.unit}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button onClick={() => onSubmit(item.id, value)}>Simpan Stok</Button>
        </>
      }
    >
      <div className="stack-md">
        <AlertBanner
          tone="info"
          title="Penyesuaian manual"
          description="Gunakan ini untuk opname/stok datang langsung. Stok TIDAK dikurangi otomatis oleh resep kue."
        />

        <div className="row-between" style={{ fontSize: 13 }}>
          <span style={{ color: 'var(--text-muted)' }}>Stok saat ini</span>
          <strong>{item.currentStock} {item.unit}</strong>
        </div>
        <div className="row-between" style={{ fontSize: 13 }}>
          <span style={{ color: 'var(--text-muted)' }}>Batas minimum</span>
          <strong>{item.minThreshold} {item.unit}</strong>
        </div>

        <div className="field">
          <label>Jumlah stok baru</label>
          <div className="row-gap">
            <Button variant="secondary" size="sm" onClick={() => setQty((prev) => Math.max(0, (Number(prev) || 0) - 1))}>
              <Minus size={14} />
            </Button>
            <input
              className="input"
              type="number"
              min="0"
              value={qty}
              onChange={(event) => setQty(event.target.value)}
              style={{ width: 110, textAlign: 'center', fontWeight: 800 }}
            />
            <Button variant="secondary" size="sm" onClick={() => setQty((prev) => (Number(prev) || 0) + 1)}>
              <Plus size={14} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setQty((Number(item.minThreshold) || 0) + 1)}
            >
              Set ke Min + 1
            </Button>
          </div>
        </div>

        <div className="row-between">
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Status setelah disimpan</span>
          <Badge tone={willBeLow ? 'danger' : 'success'}>
            {willBeLow ? 'Stok Menipis' : 'Stok Aman'}
          </Badge>
        </div>

        {isLowStock(item) && !willBeLow && (
          <p style={{ fontSize: 12, color: 'var(--success-text)' }}>
            Penyesuaian ini akan menghilangkan penanda Stok Menipis.
          </p>
        )}
      </div>
    </Modal>
  );
}

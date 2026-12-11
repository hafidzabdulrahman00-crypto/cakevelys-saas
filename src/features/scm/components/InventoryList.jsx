import React from 'react';
import { AlertTriangle, Package, SlidersHorizontal } from 'lucide-react';
import { Badge, Button, Card, EmptyState } from '../../../components/ui';
import { channelMeta, isLowStock, leadTimeLabel } from '../utils';
import AnimatedNumber from '../../../components/AnimatedNumber';

function StockBar({ item }) {
  const current = Number(item.currentStock) || 0;
  const threshold = Number(item.minThreshold) || 1;
  const width = Math.min(100, Math.round((current / Math.max(threshold * 2, current, 1)) * 100));
  const low = isLowStock(item);

  return (
    <div>
      <div className="progress-track">
        <div
          className={`progress-fill ${low ? 'danger' : ''}`}
          style={{ width: `${width}%`, background: low ? undefined : 'var(--success-text)' }}
        />
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
        Minimum stok: {threshold} {item.unit}
      </div>
    </div>
  );
}

export default function InventoryList({ inventory, suppliers, minimal = false, onAdjust, onAdd }) {
  const supplierById = new Map(suppliers.map((supplier) => [supplier.id, supplier]));
  const lowCount = inventory.filter(isLowStock).length;

  return (
    <Card
      title={minimal ? 'Stok Bahan Baku' : 'Stok Bahan Baku Terbaca'}
      subtitle={`${inventory.length} bahan · ${lowCount} menipis`}
      action={
        <Button size="sm" onClick={onAdd}>
          + Tambah Bahan
        </Button>
      }
    >
      {inventory.length === 0 ? (
        <EmptyState title="Belum ada bahan baku" description="Tambahkan bahan pertama untuk memantau stok dapur." />
      ) : minimal ? (
        <div className="cb-inventory-grid">
          {inventory.map((item) => {
            const low = isLowStock(item);
            const primary = supplierById.get(item.primarySupplierId);
            return (
              <div
                key={item.id}
                className={`cb-inventory-tile ${low ? 'is-low' : ''}`.trim()}
              >
                <div className="row-between" style={{ gap: 8 }}>
                  <strong style={{ fontSize: 13.5, fontWeight: 600, color: '#1E1916' }}>{item.name}</strong>
                  {low && <Badge tone="danger">Menipis</Badge>}
                </div>

                <div className="row-between" style={{ alignItems: 'baseline', gap: 8 }}>
                  <div>
                    <span
                      style={{
                        fontSize: 24,
                        fontWeight: 600,
                        fontVariantNumeric: 'tabular-nums',
                        color: low ? 'var(--danger-text)' : '#1A1614',
                      }}
                    >
                      <AnimatedNumber value={Number(item.currentStock) || 0} />
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 5 }}>{item.unit}</span>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => onAdjust(item)}>
                    Sesuaikan
                  </Button>
                </div>

                <StockBar item={item} />

                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                  Pemasok: <strong style={{ color: 'var(--cocoa-soft)', fontWeight: 500 }}>{primary?.name || '-'}</strong>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid-2">
          {inventory.map((item) => {
            const low = isLowStock(item);
            const primary = supplierById.get(item.primarySupplierId);
            const backup = supplierById.get(item.backupSupplierId);
            const primaryChannel = channelMeta(primary?.channel);

            return (
              <div
                key={item.id}
                style={{
                  border: `1px solid ${low ? 'var(--danger-border)' : 'var(--border-soft)'}`,
                  borderRadius: 'var(--radius-sm)',
                  padding: 14,
                  background: low ? 'var(--danger-bg)' : 'var(--bg-surface)',
                }}
              >
                <div className="row-between" style={{ gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        display: 'grid',
                        placeItems: 'center',
                        background: low ? 'var(--danger-bg)' : 'var(--bg-blush)',
                        color: low ? 'var(--danger-text)' : 'var(--primary)',
                        flexShrink: 0,
                      }}
                    >
                      <Package size={17} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: 14 }}>{item.name}</strong>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.unit}</div>
                    </div>
                  </div>
                  {low && (
                    <Badge tone="danger">
                      <AlertTriangle size={12} /> Stok Menipis
                    </Badge>
                  )}
                </div>

                <div
                  className="row-between"
                  style={{ marginTop: 12, alignItems: 'flex-end', gap: 10 }}
                >
                  <div>
                    <span style={{ fontSize: 28, fontWeight: 800, color: low ? 'var(--danger-text)' : 'var(--cocoa)' }}>
                      <AnimatedNumber value={Number(item.currentStock) || 0} />
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 4 }}>{item.unit}</span>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => onAdjust(item)}>
                    <SlidersHorizontal size={14} /> Sesuaikan
                  </Button>
                </div>

                <div style={{ marginTop: 12 }}>
                  <StockBar item={item} />
                </div>

                <div
                  style={{
                    marginTop: 12,
                    borderTop: '1px solid var(--border-soft)',
                    paddingTop: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    fontSize: 12,
                  }}
                >
                  <div className="row-between" style={{ gap: 8 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Pemasok utama</span>
                    <span style={{ textAlign: 'right', fontWeight: 700 }}>
                      {primary?.name || '-'}
                      {primary && (
                        <span style={{ display: 'block', fontWeight: 400, color: 'var(--text-muted)' }}>
                          {primaryChannel.label} · {leadTimeLabel(primary)}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="row-between" style={{ gap: 8 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Cadangan</span>
                    <span style={{ textAlign: 'right', fontWeight: 600 }}>{backup?.name || 'Belum ditentukan'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

import React from 'react';
import { CheckCircle2, ClipboardList, Truck } from 'lucide-react';
import { Badge, Button, Card, EmptyState, formatDateId, formatRupiah } from '../../../components/ui';

export default function PurchaseList({ purchases, suppliers, onReceive, onAdd }) {
  const supplierById = new Map(suppliers.map((supplier) => [supplier.id, supplier]));
  const ordered = purchases.filter((purchase) => purchase.status === 'ordered').length;
  const receivedTotal = purchases
    .filter((purchase) => purchase.status === 'received')
    .reduce((sum, purchase) => sum + (Number(purchase.totalCost) || 0), 0);

  return (
    <Card
      title="Pembelian Bahan Baku & Nota Belanja"
      subtitle={`${ordered} nota belum diterima · ${formatRupiah(receivedTotal)} sudah masuk keuangan`}
      action={
        <Button size="sm" onClick={onAdd}>
          + Buat Nota Belanja
        </Button>
      }
    >
      {purchases.length === 0 ? (
        <EmptyState title="Belum ada nota belanja" description="Buat nota pembelian bahan pertama untuk mencatat pengeluaran dapur." />
      ) : (
        <div className="stack-sm">
          {purchases.map((purchase) => {
            const isReceived = purchase.status === 'received';
            const supplier = supplierById.get(purchase.supplierId);

            return (
              <div
                key={purchase.id}
                style={{
                  border: `1px solid ${isReceived ? 'var(--border-soft)' : 'var(--warning-border)'}`,
                  borderRadius: 'var(--radius-sm)',
                  padding: 12,
                  background: isReceived ? 'var(--bg-surface)' : 'var(--warning-bg)',
                }}
              >
                <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
                  <div className="row-gap">
                    <ClipboardList size={16} style={{ color: 'var(--primary)' }} />
                    <strong style={{ fontSize: 13 }}>{purchase.receiptNumber || purchase.id}</strong>
                    <Badge tone={isReceived ? 'success' : 'warning'}>
                      {isReceived ? 'Diterima' : 'Menunggu Barang'}
                    </Badge>
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {formatDateId(purchase.date)}
                  </span>
                </div>

                <div style={{ marginTop: 10, fontSize: 12 }}>
                  <div className="row-between" style={{ gap: 8 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Pemasok</span>
                    <span style={{ fontWeight: 700, textAlign: 'right' }}>
                      {purchase.supplierName || supplier?.name || '-'}
                      {supplier?.channel === 'online' && (
                        <span style={{ display: 'block', fontWeight: 400, color: 'var(--text-muted)' }}>
                          Online · estimasi 3–4 hari
                        </span>
                      )}
                    </span>
                  </div>

                  <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {(purchase.items || []).map((item, index) => (
                      <Badge key={`${item.inventoryId}-${index}`} tone="neutral">
                        {item.name} × {item.qty}
                      </Badge>
                    ))}
                  </div>

                  <div className="row-between" style={{ marginTop: 10, fontSize: 14 }}>
                    <span style={{ fontWeight: 700 }}>Total Nota</span>
                    <strong style={{ color: 'var(--primary)' }}>{formatRupiah(purchase.totalCost)}</strong>
                  </div>
                </div>

                <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
                  {isReceived ? (
                    <span style={{ fontSize: 12, color: 'var(--success-text)', fontWeight: 700 }}>
                      <CheckCircle2 size={14} style={{ verticalAlign: -3, marginRight: 4 }} />
                      Stok bertambah · biaya tercatat di Keuangan
                    </span>
                  ) : (
                    <Button size="sm" onClick={() => onReceive(purchase)}>
                      <Truck size={14} /> Tandai Barang Diterima
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

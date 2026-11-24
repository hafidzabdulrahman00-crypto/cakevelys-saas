import React, { useMemo, useState } from 'react';
import { Badge, Button, Card, EmptyState, ORDER_STATUS_META, formatDateId, formatRupiah } from '../../../components/ui';

const FILTERS = [
  { key: 'paid', label: 'Semua Lunas' },
  { key: 'completed', label: 'Selesai' },
  { key: 'active', label: 'Masih Diproduksi' },
];

export default function PriceBreakdownTable({ orders }) {
  const [filter, setFilter] = useState('paid');

  const rows = useMemo(() => {
    const paid = orders.filter((order) => order.paymentStatus === 'paid');
    if (filter === 'completed') return paid.filter((order) => order.orderStatus === 'completed');
    if (filter === 'active') return paid.filter((order) => order.orderStatus !== 'completed');
    return paid;
  }, [orders, filter]);

  const totals = useMemo(
    () =>
      rows.reduce(
        (sum, order) => ({
          basePrice: sum.basePrice + (Number(order.pricing?.basePrice) || 0),
          designFee: sum.designFee + (Number(order.pricing?.designFee) || 0),
          deliveryFee: sum.deliveryFee + (Number(order.pricing?.deliveryFee) || 0),
          addonsFee: sum.addonsFee + (Number(order.pricing?.addonsFee) || 0),
          total: sum.total + (Number(order.pricing?.total) || 0),
        }),
        { basePrice: 0, designFee: 0, deliveryFee: 0, addonsFee: 0, total: 0 }
      ),
    [rows]
  );

  return (
    <Card
      title="Transparansi 4 Komponen Harga per Pesanan"
      subtitle="Rincian tagihan pesanan lunas — langsung dari data Order Admin."
      action={
        <div className="row-gap">
          {FILTERS.map((item) => (
            <Button key={item.key} size="sm" variant={filter === item.key ? 'primary' : 'secondary'} onClick={() => setFilter(item.key)}>
              {item.label}
            </Button>
          ))}
        </div>
      }
    >
      {rows.length === 0 ? (
        <EmptyState title="Tidak ada pesanan lunas" description="Ubah filter atau tunggu verifikasi pembayaran dari modul Order Admin." />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Pesanan</th>
                <th>Tanggal</th>
                <th>Base Cake</th>
                <th>Design Fee</th>
                <th>Delivery Fee</th>
                <th>Add-ons</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((order) => {
                const statusMeta = ORDER_STATUS_META[order.orderStatus] || { label: order.orderStatus, tone: 'neutral' };
                return (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.orderCode}</strong>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{order.customerName}</div>
                    </td>
                    <td>{formatDateId(order.deliveryDate)}</td>
                    <td>{formatRupiah(order.pricing?.basePrice)}</td>
                    <td>{formatRupiah(order.pricing?.designFee)}</td>
                    <td>{formatRupiah(order.pricing?.deliveryFee)}</td>
                    <td>{formatRupiah(order.pricing?.addonsFee)}</td>
                    <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{formatRupiah(order.pricing?.total)}</td>
                    <td><Badge tone={statusMeta.tone}>{statusMeta.label}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr style={{ background: 'var(--bg-subtle)' }}>
                <td colSpan="2"><strong>TOTAL ({rows.length} pesanan)</strong></td>
                <td><strong>{formatRupiah(totals.basePrice)}</strong></td>
                <td><strong>{formatRupiah(totals.designFee)}</strong></td>
                <td><strong>{formatRupiah(totals.deliveryFee)}</strong></td>
                <td><strong>{formatRupiah(totals.addonsFee)}</strong></td>
                <td style={{ color: 'var(--primary)' }}><strong>{formatRupiah(totals.total)}</strong></td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </Card>
  );
}

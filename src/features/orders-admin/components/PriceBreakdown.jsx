import React from 'react';
import { formatRupiah } from '../../../components/ui';

const ROWS = [
  { key: 'basePrice', label: 'Harga produk (base)' },
  { key: 'designFee', label: 'Biaya desain khusus' },
  { key: 'deliveryFee', label: 'Biaya pengiriman' },
  { key: 'addonsFee', label: 'Biaya tambahan / add-on' },
];

export default function PriceBreakdown({ pricing = {} }) {
  return (
    <div
      style={{
        border: '1px solid var(--border-soft)',
        borderRadius: 'var(--radius-sm)',
        padding: 12,
        background: 'var(--bg-canvas)',
      }}
    >
      <div className="stack-sm">
        {ROWS.map((row) => (
          <div key={row.key} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 13 }}>
            <span style={{ color: 'var(--text-muted)' }}>{row.label}</span>
            <strong>{formatRupiah(pricing[row.key])}</strong>
          </div>
        ))}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 10,
            borderTop: '1px solid var(--border-soft)',
            paddingTop: 10,
            marginTop: 2,
            fontSize: 15,
          }}
        >
          <strong>Total Tagihan</strong>
          <strong style={{ color: 'var(--primary)' }}>{formatRupiah(pricing.total)}</strong>
        </div>
      </div>
      <p style={{ marginTop: 10, fontSize: 11, color: 'var(--text-muted)' }}>
        Full Payment di muka — tidak tersedia DP, pembatalan, atau refund untuk pesanan lunas.
      </p>
    </div>
  );
}

import React from 'react';
import { Badge } from '../../../components/ui';

function DetailRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 12 }}>
      <span style={{ color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ fontWeight: 700, textAlign: 'right' }}>{value || '-'}</span>
    </div>
  );
}

export default function OrderItems({ items = [], getOrderEstimatedHours }) {
  if (items.length === 0) {
    return <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Tidak ada rincian produk.</p>;
  }

  return (
    <div className="stack-sm">
      {items.map((item, index) => (
        <div
          key={`${item.name}-${index}`}
          style={{
            border: '1px solid var(--border-soft)',
            borderRadius: 'var(--radius-sm)',
            padding: 12,
            background: 'var(--bg-surface)',
          }}
        >
          <div className="row-between" style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: 14 }}>{item.name || 'Produk custom'}</strong>
              <Badge tone="primary">{item.category || 'Cake'}</Badge>
            </div>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Est. {item.estimatedHours ?? '-'} jam
            </span>
          </div>

          <div className="stack-sm">
            <DetailRow label="Varian rasa" value={item.flavor} />
            <DetailRow label="Ukuran" value={item.size} />
            <DetailRow label="Lettering kue" value={item.inscription || item.cakeText} />
            <DetailRow label="Tingkat detail" value={item.complexity} />
            <DetailRow label="Catatan tambahan" value={item.addonsNote} />
          </div>
        </div>
      ))}

      {items.length > 1 && (
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          Total estimasi pengerjaan: <strong>{getOrderEstimatedHours(items)} jam</strong>
        </p>
      )}
    </div>
  );
}

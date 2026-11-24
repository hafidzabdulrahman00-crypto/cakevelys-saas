import React from 'react';
import { Filter, Search, X } from 'lucide-react';
import { Button, Card } from '../../../components/ui';
import { ORDER_FILTERS, PAYMENT_FILTERS } from '../constants';

export default function OrderFilters({ filters, onChange, onClear, resultCount, totalCount }) {
  const update = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <Card
      title="Filter Antrean Pesanan"
      subtitle={`Menampilkan ${resultCount} dari ${totalCount} pesanan`}
      action={
        <Button size="sm" variant="ghost" onClick={onClear}>
          <X size={14} /> Reset Filter
        </Button>
      }
    >
      <div className="grid-3">
        <div className="field">
          <label>Cari pesanan</label>
          <div style={{ position: 'relative' }}>
            <Search
              size={15}
              style={{ position: 'absolute', left: 10, top: 11, color: 'var(--text-muted)' }}
            />
            <input
              className="input"
              style={{ paddingLeft: 32 }}
              placeholder="Kode, nama, IG, atau lettering..."
              value={filters.query}
              onChange={(event) => update('query', event.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label>
            <Filter size={12} style={{ verticalAlign: -2 }} /> Status Pembayaran
          </label>
          <select
            className="select"
            value={filters.paymentStatus}
            onChange={(event) => update('paymentStatus', event.target.value)}
          >
            {PAYMENT_FILTERS.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Status Pengerjaan Dapur</label>
          <select
            className="select"
            value={filters.orderStatus}
            onChange={(event) => update('orderStatus', event.target.value)}
          >
            {ORDER_FILTERS.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filters.deliveryDate && (
        <div style={{ marginTop: 12 }}>
          <Button size="sm" variant="secondary" onClick={() => update('deliveryDate', '')}>
            Tanggal: {filters.deliveryDate} · <X size={13} /> Hapus
          </Button>
        </div>
      )}
    </Card>
  );
}

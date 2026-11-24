import React from 'react';
import { Plus, Search, ShoppingBag, UserRound } from 'lucide-react';
import { Badge, Button, Card, EmptyState, formatRupiah } from '../../../components/ui';
import { getCustomerStats } from '../utils';

function initials(name = '') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || '?';
}

export default function CustomerList({ customers, orders, query, onQueryChange, selectedId, onSelect, onAdd }) {
  const keyword = query.trim().toLowerCase();
  const visible = customers.filter((customer) =>
    [customer.name, customer.instagramHandle, customer.phone, customer.notes]
      .join(' ')
      .toLowerCase()
      .includes(keyword)
  );

  return (
    <Card
      title="Daftar Pelanggan"
      subtitle={`${customers.length} pelanggan terdaftar · ${visible.length} ditampilkan`}
      action={
        <Button size="sm" onClick={onAdd}>
          <Plus size={14} /> Tambah
        </Button>
      }
    >
      <div className="field" style={{ marginBottom: 12 }}>
        <div style={{ position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 10, top: 11, color: 'var(--text-muted)' }} />
          <input
            className="input"
            style={{ paddingLeft: 32 }}
            placeholder="Cari nama, Instagram, telepon, atau catatan..."
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="Pelanggan tidak ditemukan"
          description="Ubah kata kunci pencarian atau tambahkan pelanggan baru."
        />
      ) : (
        <div className="stack-sm">
          {visible.map((customer) => {
            const stats = getCustomerStats(customer.id, orders);
            const isSelected = selectedId === customer.id;
            return (
              <button
                key={customer.id}
                type="button"
                onClick={() => onSelect(customer.id)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  cursor: 'pointer',
                  border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-soft)'}`,
                  borderRadius: 'var(--radius-sm)',
                  padding: 11,
                  background: isSelected ? 'var(--primary-soft)' : 'var(--bg-surface)',
                }}
              >
                <div className="row-between" style={{ gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        display: 'grid',
                        placeItems: 'center',
                        background: isSelected ? 'var(--primary)' : 'var(--bg-subtle)',
                        color: isSelected ? '#fff' : 'var(--cocoa-soft)',
                        fontWeight: 800,
                        fontSize: 12,
                        flexShrink: 0,
                      }}
                    >
                      {initials(customer.name)}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: 13, display: 'block' }}>{customer.name}</strong>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {customer.instagramHandle || '-'}
                      </span>
                    </div>
                  </div>
                  {isSelected && <Badge tone="primary">Dipilih</Badge>}
                </div>

                <div className="row-between" style={{ marginTop: 10, fontSize: 12 }}>
                  <span style={{ color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <ShoppingBag size={13} /> {stats.paidCount} pesanan lunas
                  </span>
                  <strong style={{ color: 'var(--primary)' }}>{formatRupiah(stats.totalSpending)}</strong>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <p style={{ marginTop: 12, fontSize: 11, color: 'var(--text-muted)', display: 'flex', gap: 5, alignItems: 'center' }}>
        <UserRound size={12} /> Total belanja dihitung otomatis dari pesanan berstatus Lunas.
      </p>
    </Card>
  );
}

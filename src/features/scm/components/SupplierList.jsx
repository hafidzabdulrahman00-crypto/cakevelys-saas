import React from 'react';
import { Store, Truck } from 'lucide-react';
import { Badge, Button, Card, EmptyState } from '../../../components/ui';
import { channelMeta, leadTimeLabel, supplierRoleMeta } from '../utils';

export default function SupplierList({ suppliers, onAdd }) {
  return (
    <Card
      title="Master Pemasok"
      subtitle={`${suppliers.length} pemasok terdaftar — utama & cadangan`}
      action={
        <Button size="sm" onClick={onAdd}>
          + Tambah Pemasok
        </Button>
      }
    >
      {suppliers.length === 0 ? (
        <EmptyState title="Belum ada pemasok" description="Tambahkan pemasok utama dan cadangan agar bahan mudah dilacak." />
      ) : (
        <div className="stack-sm">
          {suppliers.map((supplier) => {
            const channel = channelMeta(supplier.channel);
            const role = supplierRoleMeta(supplier.isBackup);
            const ChannelIcon = supplier.channel === 'online' ? Truck : Store;

            return (
              <div
                key={supplier.id}
                style={{
                  border: '1px solid var(--border-soft)',
                  borderRadius: 'var(--radius-sm)',
                  padding: 12,
                  background: 'var(--bg-surface)',
                }}
              >
                <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        display: 'grid',
                        placeItems: 'center',
                        background: 'var(--bg-blush)',
                        color: 'var(--primary)',
                        flexShrink: 0,
                      }}
                    >
                      <ChannelIcon size={17} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: 13 }}>{supplier.name}</strong>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{supplier.contact || '-'}</div>
                    </div>
                  </div>
                  <div className="row-gap">
                    <Badge tone={channel.tone}>{channel.label}</Badge>
                    <Badge tone={role.tone}>{role.label}</Badge>
                  </div>
                </div>

                <div className="row-between" style={{ marginTop: 10, fontSize: 12 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{channel.note}</span>
                  <strong style={{ color: 'var(--primary)' }}>{leadTimeLabel(supplier)}</strong>
                </div>

                {supplier.notes && (
                  <p style={{ marginTop: 8, fontSize: 11, color: 'var(--cocoa-soft)' }}>{supplier.notes}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

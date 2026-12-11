import React, { useState } from 'react';
import { ArrowUpRight, Check, MessageSquareWarning } from 'lucide-react';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  formatDateId,
  formatRupiah,
} from '../../../components/ui';
import { resolutionLabel } from '../utils';

const FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'open', label: 'Terbuka' },
  { key: 'resolved', label: 'Selesai' },
];

export default function ComplaintList({ complaints, minimal = false, onResolve, onViewOrder }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [notes, setNotes] = useState({});

  const visible = complaints.filter((complaint) =>
    statusFilter === 'all' ? true : complaint.status === statusFilter
  );
  const openCount = complaints.filter((complaint) => complaint.status === 'open').length;

  const setNote = (id, value) => setNotes((prev) => ({ ...prev, [id]: value }));

  return (
    <Card
      title="Komplain Kesalahan Produksi"
      subtitle={`${complaints.length} kasus tercatat · ${openCount} masih terbuka`}
      action={
        <div className="row-gap">
          {FILTERS.map((filter) => (
            <Button
              key={filter.key}
              size="sm"
              variant={statusFilter === filter.key ? 'primary' : 'secondary'}
              onClick={() => setStatusFilter(filter.key)}
            >
              {filter.label}
            </Button>
          ))}
        </div>
      }
    >
      {!minimal && (
        <AlertBanner
          tone="info"
          title="Alur terpisah dari pembatalan"
          description="Kasus ini hanya untuk kesalahan produksi. Opsi: Buat Ulang atau Refund 20%. Tidak ada tombol Cancel/Refund pesanan lunas."
        />
      )}

      <div style={{ marginTop: minimal ? 4 : 14 }}>
        {visible.length === 0 ? (
          <EmptyState
            title="Tidak ada komplain pada filter ini"
            description="Komplain baru akan muncul setelah dibuat dari form CRM."
          />
        ) : (
          <div className="stack-sm">
            {visible.map((complaint) => {
              const isOpen = complaint.status === 'open';
              return (
                <div
                  key={complaint.id}
                  style={{
                    border: '1px solid var(--border-soft)',
                    borderRadius: 'var(--radius-sm)',
                    padding: 12,
                    background: 'var(--bg-surface)',
                  }}
                >
                  <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
                    <div className="row-gap">
                      <MessageSquareWarning size={15} style={{ color: 'var(--primary)' }} />
                      <strong style={{ fontSize: 13 }}>{complaint.orderCode || complaint.orderId}</strong>
                      <Badge tone="neutral">{complaint.customerName}</Badge>
                      <Badge tone={complaint.resolutionType === 'refund_20' ? 'warning' : 'info'}>
                        {resolutionLabel(complaint.resolutionType)}
                      </Badge>
                      <Badge tone={isOpen ? 'danger' : 'success'}>{isOpen ? 'Terbuka' : 'Selesai'}</Badge>
                    </div>
                    <div className="row-gap">
                      {onViewOrder && complaint.orderCode && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onViewOrder(complaint.orderCode)}
                        >
                          <span>Lihat Pesanan</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </Button>
                      )}
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {formatDateId(complaint.createdAt)}
                      </span>
                    </div>
                  </div>

                  <p style={{ marginTop: 8, fontSize: 13, whiteSpace: 'pre-line' }}>{complaint.description}</p>

                  <div className="row-between" style={{ marginTop: 8, fontSize: 12 }}>
                    <span style={{ color: 'var(--text-muted)' }}>{complaint.category}</span>
                    <strong style={{ color: complaint.compensationAmount > 0 ? 'var(--primary)' : 'var(--text-muted)' }}>
                      {complaint.resolutionType === 'refund_20'
                        ? `Kompensasi ${formatRupiah(complaint.compensationAmount)}`
                        : 'Tanpa kompensasi tunai'}
                    </strong>
                  </div>

                  {isOpen ? (
                    <div
                      style={{
                        marginTop: 10,
                        borderTop: '1px solid var(--border-soft)',
                        paddingTop: 10,
                      }}
                    >
                      <div className="field">
                        <label style={{ fontSize: 12 }}>Catatan penutupan (opsional)</label>
                        <textarea
                          className="textarea"
                          style={{ minHeight: 64 }}
                          value={notes[complaint.id] || ''}
                          onChange={(event) => setNote(complaint.id, event.target.value)}
                          placeholder="Contoh: Produk buat ulang sudah dikirim ulang dan diterima pelanggan."
                        />
                      </div>
                      <div style={{ marginTop: 8, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button size="sm" onClick={() => onResolve(complaint.id, notes[complaint.id] || '')}>
                          <Check size={14} /> Tutup Komplain
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p style={{ marginTop: 10, fontSize: 12, color: 'var(--success-text)' }}>
                      <Check size={13} style={{ verticalAlign: -2 }} /> Kasus sudah ditutup.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
}

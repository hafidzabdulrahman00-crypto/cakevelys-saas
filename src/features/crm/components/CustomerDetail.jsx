import React from 'react';
import { AlertTriangle, ClipboardList, Instagram, MessageSquareWarning, Phone } from 'lucide-react';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  formatDateId,
  formatRupiah,
} from '../../../components/ui';
import { getCustomerStats, resolutionLabel } from '../utils';

export default function CustomerDetail({ customer, orders, complaints, onComplain }) {
  if (!customer) {
    return (
      <Card title="Detail Pelanggan">
        <EmptyState title="Pilih pelanggan" description="Klik salah satu pelanggan di daftar untuk melihat riwayat belanjanya." />
      </Card>
    );
  }

  const stats = getCustomerStats(customer.id, orders);
  const ownOrders = orders
    .filter((order) => order.customerId === customer.id)
    .sort((a, b) => String(b.deliveryDate || '').localeCompare(String(a.deliveryDate || '')));
  const ownComplaints = complaints.filter((complaint) => complaint.customerId === customer.id);
  const hasAllergy = /alergi/i.test(customer.notes || '');

  return (
    <Card
      title={customer.name}
      subtitle={customer.instagramHandle || '-'}
      action={
        <Button size="sm" onClick={() => onComplain(customer)}>
          <MessageSquareWarning size={14} /> Buat Komplain
        </Button>
      }
    >
      <div className="stack-md">
        <div className="grid-3">
          <div style={{ border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-sm)', padding: 10, background: 'var(--bg-canvas)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Total Belanja</div>
            <strong style={{ color: 'var(--primary)', fontSize: 16 }}>{formatRupiah(stats.totalSpending)}</strong>
          </div>
          <div style={{ border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-sm)', padding: 10, background: 'var(--bg-canvas)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Pesanan Lunas</div>
            <strong style={{ fontSize: 16 }}>{stats.paidCount}</strong>
          </div>
          <div style={{ border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-sm)', padding: 10, background: 'var(--bg-canvas)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Terakhir Pesan</div>
            <strong style={{ fontSize: 14 }}>{stats.lastOrderDate ? formatDateId(stats.lastOrderDate) : '-'}</strong>
          </div>
        </div>

        <div
          style={{
            border: '1px solid var(--border-soft)',
            borderRadius: 'var(--radius-sm)',
            padding: 12,
          }}
        >
          <h3 style={{ fontSize: 13, marginBottom: 8 }}>Kontak & Catatan Pelanggan</h3>
          <div className="stack-sm" style={{ fontSize: 13 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Instagram size={14} style={{ color: 'var(--primary)' }} /> {customer.instagramHandle || '-'}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Phone size={14} style={{ color: 'var(--primary)' }} /> {customer.phone || '-'}
            </div>
          </div>
          <p style={{ marginTop: 10, fontSize: 13, color: 'var(--cocoa-soft)' }}>
            <strong>Preferensi / Alergi:</strong> {customer.notes || 'Belum ada catatan.'}
          </p>
          {hasAllergy && (
            <div style={{ marginTop: 10 }}>
              <AlertBanner
                tone="danger"
                title="Perhatikan alergi pelanggan"
                description="Pastikan tim dapur membaca catatan ini sebelum memproduksi."
              />
            </div>
          )}
        </div>

        <div>
          <h3 style={{ fontSize: 13, marginBottom: 8 }}>Riwayat Pesanan</h3>
          {ownOrders.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Belum ada pesanan.</p>
          ) : (
            <div className="stack-sm">
              {ownOrders.map((order) => {
                const paymentMeta = PAYMENT_STATUS_META[order.paymentStatus] || { label: order.paymentStatus, tone: 'neutral' };
                const statusMeta = ORDER_STATUS_META[order.orderStatus] || { label: order.orderStatus, tone: 'neutral' };
                return (
                  <div
                    key={order.id}
                    style={{
                      border: '1px solid var(--border-soft)',
                      borderRadius: 'var(--radius-sm)',
                      padding: 10,
                      background: 'var(--bg-surface)',
                    }}
                  >
                    <div className="row-between" style={{ gap: 8 }}>
                      <strong style={{ fontSize: 12 }}>{order.orderCode}</strong>
                      <span style={{ fontSize: 12, fontWeight: 700 }}>{formatRupiah(order.pricing?.total)}</span>
                    </div>
                    <div className="row-gap" style={{ marginTop: 6 }}>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatDateId(order.deliveryDate)}</span>
                      <Badge tone={paymentMeta.tone}>{paymentMeta.label}</Badge>
                      <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {ownComplaints.length > 0 && (
          <div>
            <h3 style={{ fontSize: 13, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle size={14} /> Komplain Terkait
            </h3>
            <div className="stack-sm">
              {ownComplaints.map((complaint) => (
                <div key={complaint.id} style={{ fontSize: 12, borderLeft: '3px solid var(--primary)', paddingLeft: 10 }}>
                  <strong>{complaint.orderCode}</strong> · {resolutionLabel(complaint.resolutionType)} ·{' '}
                  <Badge tone={complaint.status === 'resolved' ? 'success' : 'warning'}>
                    {complaint.status === 'resolved' ? 'Selesai' : 'Terbuka'}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {stats.orderCount === 0 && (
          <p style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', gap: 5, alignItems: 'center' }}>
            <ClipboardList size={12} /> Riwayat pesanan otomatis terisi dari modul Order Admin.
          </p>
        )}
      </div>
    </Card>
  );
}

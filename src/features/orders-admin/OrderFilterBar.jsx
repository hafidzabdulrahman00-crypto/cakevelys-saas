import React from 'react';
import { Badge } from '../../components/ui';

export default function OrderFilterBar({
  searchQuery,
  onSearchChange,
  paymentFilter,
  onPaymentFilterChange,
  orderStatusFilter,
  onOrderStatusFilterChange,
  dateFilter,
  onDateFilterChange,
  counts,
}) {
  return (
    <div
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-soft)',
        borderRadius: 'var(--radius-md)',
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      {/* Top Search & Filter Controls */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: '1 1 240px', position: 'relative' }}>
          <input
            type="text"
            className="input"
            placeholder="🔍 Cari kode pesanan, nama pemesan, atau @instagram..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            style={{ width: '100%' }}
          />
        </div>

        {/* Filter Status Produksi Dapur */}
        <div style={{ minWidth: 170 }}>
          <select
            className="select"
            value={orderStatusFilter}
            onChange={(e) => onOrderStatusFilterChange(e.target.value)}
          >
            <option value="all">Semua Status Pengerjaan</option>
            <option value="unprocessed">Belum Diproses (Antrean)</option>
            <option value="in_progress">Sedang Dibuat (Dapur)</option>
            <option value="ready_to_deliver">Siap Kirim (Packaging)</option>
            <option value="completed">Selesai (Diterima)</option>
          </select>
        </div>

        {/* Filter Tanggal */}
        <div style={{ minWidth: 150 }}>
          <select
            className="select"
            value={dateFilter}
            onChange={(e) => onDateFilterChange(e.target.value)}
          >
            <option value="all">Semua Tanggal Kirim</option>
            <option value="today">Hari Ini Saja</option>
            <option value="tomorrow">Besok (H-1)</option>
            <option value="sameday">Pesanan Same-Day</option>
          </select>
        </div>
      </div>

      {/* Payment Filter Pills with Live Badges */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          alignItems: 'center',
          flexWrap: 'wrap',
          borderTop: '1px solid var(--border-soft)',
          paddingTop: 12,
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--cocoa-soft)', marginRight: 4 }}>
          Status Bayar:
        </span>

        <button
          type="button"
          onClick={() => onPaymentFilterChange('all')}
          className={`btn btn-sm ${paymentFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Semua ({counts.all})
        </button>

        <button
          type="button"
          onClick={() => onPaymentFilterChange('waiting_verification')}
          className={`btn btn-sm ${
            paymentFilter === 'waiting_verification' ? 'btn-primary' : 'btn-secondary'
          }`}
          style={
            counts.waiting_verification > 0 && paymentFilter !== 'waiting_verification'
              ? { border: '1px solid var(--info-border)', backgroundColor: 'var(--info-bg)' }
              : {}
          }
        >
          <span>Menunggu Verifikasi QRIS</span>
          {counts.waiting_verification > 0 && (
            <Badge tone="danger">{counts.waiting_verification}</Badge>
          )}
        </button>

        <button
          type="button"
          onClick={() => onPaymentFilterChange('pending_payment')}
          className={`btn btn-sm ${
            paymentFilter === 'pending_payment' ? 'btn-primary' : 'btn-secondary'
          }`}
        >
          <span>Belum Bayar</span>
          {counts.pending_payment > 0 && (
            <Badge tone="warning">{counts.pending_payment}</Badge>
          )}
        </button>

        <button
          type="button"
          onClick={() => onPaymentFilterChange('paid')}
          className={`btn btn-sm ${paymentFilter === 'paid' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <span>Lunas (Siap Dikerjakan)</span>
          <Badge tone="success">{counts.paid}</Badge>
        </button>

        <button
          type="button"
          onClick={() => onPaymentFilterChange('expired')}
          className={`btn btn-sm ${paymentFilter === 'expired' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <span>Kedaluwarsa</span>
          {counts.expired > 0 && <Badge tone="neutral">{counts.expired}</Badge>}
        </button>
      </div>
    </div>
  );
}

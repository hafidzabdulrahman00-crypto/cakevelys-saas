import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { Badge, Button, Card, EmptyState, formatDateId, formatRupiah } from '../../../components/ui';
import { sumCashflow } from '../utils';

const FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'in', label: 'Arus Masuk' },
  { key: 'out', label: 'Arus Keluar' },
];

const SOURCE_TONE = {
  Penjualan: 'success',
  SCM: 'warning',
  CRM: 'danger',
};

export default function CashflowTable({ rows }) {
  const [filter, setFilter] = useState('all');

  const visible = useMemo(
    () => rows.filter((row) => filter === 'all' || row.type === filter),
    [rows, filter]
  );

  const totalIn = sumCashflow(rows, 'in');
  const totalOut = sumCashflow(rows, 'out');

  return (
    <Card
      title="Riwayat Arus Kas Masuk vs Keluar"
      subtitle="Order lunas, nota SCM diterima, dan kompensasi CRM refund_20."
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
      <div className="grid-3" style={{ marginBottom: 14 }}>
        <div style={{ border: '1px solid var(--success-border)', borderRadius: 'var(--radius-sm)', padding: 10, background: 'var(--success-bg)' }}>
          <div style={{ fontSize: 11, color: 'var(--success-text)' }}>Total Arus Masuk</div>
          <strong style={{ color: 'var(--success-text)', fontSize: 16 }}>{formatRupiah(totalIn)}</strong>
        </div>
        <div style={{ border: '1px solid var(--danger-border)', borderRadius: 'var(--radius-sm)', padding: 10, background: 'var(--danger-bg)' }}>
          <div style={{ fontSize: 11, color: 'var(--danger-text)' }}>Total Arus Keluar</div>
          <strong style={{ color: 'var(--danger-text)', fontSize: 16 }}>{formatRupiah(totalOut)}</strong>
        </div>
        <div style={{ border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-sm)', padding: 10, background: 'var(--bg-canvas)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Selisih (belum termasuk overhead)</div>
          <strong style={{ color: totalIn - totalOut >= 0 ? 'var(--success-text)' : 'var(--danger-text)', fontSize: 16 }}>
            {formatRupiah(totalIn - totalOut)}
          </strong>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="Belum ada transaksi" description="Arus kas akan muncul setelah pesanan lunas atau nota diterima." />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Jenis</th>
                <th>Keterangan</th>
                <th>Sumber</th>
                <th>Nominal</th>
                <th>Saldo Berjalan</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.id}>
                  <td>{formatDateId(row.date)}</td>
                  <td>
                    <Badge tone={row.type === 'in' ? 'success' : 'danger'}>
                      {row.type === 'in' ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />}
                      {row.type === 'in' ? 'Masuk' : 'Keluar'}
                    </Badge>
                  </td>
                  <td>
                    <strong style={{ fontSize: 12 }}>{row.label}</strong>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{row.detail}</div>
                  </td>
                  <td><Badge tone={SOURCE_TONE[row.source] || 'neutral'}>{row.source}</Badge></td>
                  <td style={{ fontWeight: 700, color: row.type === 'in' ? 'var(--success-text)' : 'var(--danger-text)' }}>
                    {row.type === 'in' ? '+' : '−'} {formatRupiah(row.amount)}
                  </td>
                  <td>{formatRupiah(row.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p style={{ marginTop: 12, fontSize: 11, color: 'var(--text-muted)' }}>
        Estimasi overhead bulanan tidak dimasukkan sebagai baris tabel ini; sudah diperhitungkan pada kartu Estimasi Arus Kas Bersih.
      </p>
    </Card>
  );
}

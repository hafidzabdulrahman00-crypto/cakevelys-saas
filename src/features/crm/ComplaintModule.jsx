import React, { useState } from 'react';
import { Badge, Button, formatRupiah, StatCard, EmptyState } from '../../components/ui';

export default function ComplaintModule({ complaints, onResolveComplaint, onOpenCreateModal }) {
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'open', 'resolved'
  const [resolvingId, setResolvingId] = useState(null);
  const [resolutionNote, setResolutionNote] = useState('');

  const totalComplaints = complaints.length;
  const openComplaints = complaints.filter((c) => c.status === 'open').length;
  const resolvedComplaints = complaints.filter((c) => c.status === 'resolved').length;
  const totalCompensation = complaints
    .filter((c) => c.resolutionType === 'refund_20')
    .reduce((sum, c) => sum + (Number(c.compensationAmount) || 0), 0);

  const filteredComplaints = complaints.filter((c) => {
    if (filterStatus === 'open') return c.status === 'open';
    if (filterStatus === 'resolved') return c.status === 'resolved';
    return true;
  });

  const handleStartResolve = (complaint) => {
    setResolvingId(complaint.id);
    setResolutionNote(
      complaint.resolutionType === 'refund_20'
        ? `Kompensasi refund ${formatRupiah(complaint.compensationAmount)} telah ditransfer ke rekening pelanggan dan dikonfirmasi via WhatsApp.`
        : 'Kue baru pengganti telah dibuat ulang oleh dapur dan diantarkan ke pelanggan.'
    );
  };

  const handleConfirmResolve = (complaintId) => {
    onResolveComplaint(complaintId, {
      resolutionNote: resolutionNote.trim(),
      resolvedAt: new Date().toLocaleString('id-ID'),
    });
    setResolvingId(null);
    setResolutionNote('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Banner Penegasan SOP */}
      <div
        style={{
          background: 'linear-gradient(135deg, #fff 0%, var(--bg-blush) 100%)',
          border: '1px solid var(--border-soft)',
          borderRadius: 'var(--radius-md)',
          padding: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 20 }}>🛡️</span>
            <h3 style={{ margin: 0, fontSize: 16, color: 'var(--cocoa)' }}>
              Penanganan Khusus Komplain Kesalahan Produksi Dapur
            </h3>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--cocoa-soft)' }}>
            Pelanggan tidak dapat membatalkan pesanan sepihak. Namun, jika terjadi kesalahan pada tulisan, rasa, atau cacat kue oleh dapur, sediakan opsi Buat Ulang atau Kompensasi 20%.
          </p>
        </div>

        <Button variant="primary" onClick={onOpenCreateModal}>
          + Catat Komplain Baru
        </Button>
      </div>

      {/* Statistik Komplain */}
      <div className="grid-4">
        <StatCard
          label="Total Komplain"
          value={totalComplaints}
          hint="Kasus produksi dicatat"
          icon="📋"
        />
        <StatCard
          label="Menunggu Solusi"
          value={openComplaints}
          hint="Perlu tindakan segera"
          icon="⏳"
        />
        <StatCard
          label="Kasus Selesai"
          value={resolvedComplaints}
          hint="Sudah diselesaikan"
          icon="✓"
        />
        <StatCard
          label="Total Refund 20%"
          value={formatRupiah(totalCompensation)}
          hint="Beban kompensasi keuangan"
          icon="💸"
        />
      </div>

      {/* Filter Tabs Status */}
      <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border-soft)', paddingBottom: 10 }}>
        <button
          type="button"
          onClick={() => setFilterStatus('all')}
          className={`btn btn-sm ${filterStatus === 'all' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Semua Komplain ({totalComplaints})
        </button>
        <button
          type="button"
          onClick={() => setFilterStatus('open')}
          className={`btn btn-sm ${filterStatus === 'open' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Menunggu Solusi ({openComplaints})
        </button>
        <button
          type="button"
          onClick={() => setFilterStatus('resolved')}
          className={`btn btn-sm ${filterStatus === 'resolved' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Selesai Ditutup ({resolvedComplaints})
        </button>
      </div>

      {/* List Komplain */}
      {filteredComplaints.length === 0 ? (
        <EmptyState
          title="Tidak Ada Catatan Komplain"
          description={
            filterStatus === 'open'
              ? 'Hebat! Tidak ada komplain produksi yang sedang menunggu penanganan saat ini.'
              : 'Belum ada data komplain yang tercatat dalam sistem.'
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filteredComplaints.map((item) => {
            const isOpen = item.status === 'open';
            const isRefund20 = item.resolutionType === 'refund_20';
            const isCurrentResolving = resolvingId === item.id;

            return (
              <div
                key={item.id}
                style={{
                  background: 'var(--bg-surface)',
                  border: isOpen ? '1px solid var(--warning-border)' : '1px solid var(--border-soft)',
                  borderRadius: 'var(--radius-md)',
                  padding: 16,
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontWeight: 800,
                          fontSize: 14,
                          fontFamily: 'monospace',
                          color: 'var(--primary)',
                          background: 'var(--primary-soft)',
                          padding: '2px 8px',
                          borderRadius: 6,
                        }}
                      >
                        {item.orderCode}
                      </span>
                      <Badge tone={isOpen ? 'warning' : 'success'}>
                        {isOpen ? '⏳ Menunggu Solusi (Open)' : '✓ Kasus Selesai (Resolved)'}
                      </Badge>
                      <Badge tone="info">{item.category}</Badge>
                      <Badge tone={isRefund20 ? 'warning' : 'primary'}>
                        {isRefund20
                          ? `Refund 20% (${formatRupiah(item.compensationAmount)})`
                          : 'Buat Ulang (Remake)'}
                      </Badge>
                    </div>

                    <div style={{ fontSize: 13, color: 'var(--cocoa-soft)', marginTop: 4 }}>
                      Pelanggan: <strong>{item.customerName}</strong> • Dicatat: {item.createdAt || '-'}
                    </div>
                  </div>

                  {isOpen && !isCurrentResolving && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => handleStartResolve(item)}
                      style={{ backgroundColor: 'var(--success-text)' }}
                    >
                      ✓ Selesaikan & Tutup Kasus
                    </Button>
                  )}
                </div>

                {/* Deskripsi Masalah */}
                <div
                  style={{
                    background: 'var(--bg-subtle)',
                    padding: 12,
                    borderRadius: 'var(--radius-sm)',
                    fontSize: 13,
                    color: 'var(--cocoa)',
                    lineHeight: 1.5,
                  }}
                >
                  <strong style={{ color: 'var(--cocoa-soft)' }}>Uraian Kesalahan Produksi:</strong>
                  <div style={{ marginTop: 2 }}>{item.description}</div>
                </div>

                {/* Info Resolusi */}
                <div style={{ fontSize: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                  <div>
                    <strong>Bentuk Solusi Disepakati: </strong>
                    {isRefund20 ? (
                      <span style={{ color: 'var(--warning-text)', fontWeight: 700 }}>
                        Pengembalian Dana Sebesar {formatRupiah(item.compensationAmount)} (Patokan 20%)
                      </span>
                    ) : (
                      <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                        Dapur Memproduksi Ulang Kue (Biaya Finansial Rp 0)
                      </span>
                    )}
                  </div>
                  {item.resolvedAt && (
                    <div style={{ color: 'var(--text-muted)' }}>
                      Ditutup: {item.resolvedAt}
                    </div>
                  )}
                </div>

                {item.resolutionNote && (
                  <div
                    style={{
                      background: 'var(--success-bg)',
                      border: '1px solid var(--success-border)',
                      color: 'var(--success-text)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '8px 12px',
                      fontSize: 12,
                    }}
                  >
                    <strong>Catatan Penutupan Kasus:</strong> {item.resolutionNote}
                  </div>
                )}

                {/* Dialog Inline untuk Input Catatan Resolusi */}
                {isCurrentResolving && (
                  <div
                    style={{
                      background: '#fff',
                      border: '1px solid var(--primary)',
                      borderRadius: 'var(--radius-sm)',
                      padding: 14,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                      marginTop: 6,
                    }}
                  >
                    <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--cocoa)' }}>
                      Tuliskan Catatan Konfirmasi Penyelesaian Kasus:
                    </label>
                    <textarea
                      className="textarea"
                      rows={2}
                      value={resolutionNote}
                      onChange={(e) => setResolutionNote(e.target.value)}
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                      <Button size="sm" variant="secondary" onClick={() => setResolvingId(null)}>
                        Batal
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleConfirmResolve(item.id)}
                        style={{ backgroundColor: 'var(--success-text)' }}
                      >
                        Konfirmasi Selesai
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

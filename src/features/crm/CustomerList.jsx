import React, { useState, useMemo } from 'react';
import { Badge, Button, formatRupiah, formatDateId, EmptyState, StatCard } from '../../components/ui';

export default function CustomerList({ customers, orders, onOpenAddCustomer }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);

  // Hitung riwayat transaksi dan total belanja otomatis per pelanggan
  const customerStats = useMemo(() => {
    const map = {};
    customers.forEach((c) => {
      const custOrders = orders.filter((o) => o.customerId === c.id || o.customerName === c.name);
      const paidOrders = custOrders.filter((o) => o.paymentStatus === 'paid');
      const totalSpent = paidOrders.reduce((sum, o) => sum + (Number(o.pricing?.total) || 0), 0);

      // Urutkan pesanan dari yang paling baru
      const sortedOrders = [...custOrders].sort((a, b) => (b.deliveryDate || '').localeCompare(a.deliveryDate || ''));
      const lastOrder = sortedOrders[0] || null;

      // Loyalty Tier
      let tier = 'Pelanggan Baru';
      let tone = 'neutral';
      if (paidOrders.length >= 5 || totalSpent >= 500000) {
        tier = 'VIP / Top Spender';
        tone = 'primary';
      } else if (paidOrders.length >= 2) {
        tier = 'Pelanggan Setia';
        tone = 'success';
      }

      map[c.id] = {
        orderCount: custOrders.length,
        paidOrderCount: paidOrders.length,
        totalSpent,
        lastOrder,
        allOrders: sortedOrders,
        tier,
        tone,
      };
    });
    return map;
  }, [customers, orders]);

  // Total statistik agregat CRM
  const totalCustomers = customers.length;
  const totalRevenue = useMemo(() => {
    return Object.values(customerStats).reduce((sum, s) => sum + s.totalSpent, 0);
  }, [customerStats]);
  const vipCount = useMemo(() => {
    return Object.values(customerStats).filter((s) => s.tier === 'VIP / Top Spender').length;
  }, [customerStats]);

  // Filter pencarian
  const filteredCustomers = useMemo(() => {
    if (!searchQuery.trim()) return customers;
    const q = searchQuery.toLowerCase();
    return customers.filter(
      (c) =>
        (c.name || '').toLowerCase().includes(q) ||
        (c.instagramHandle || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q) ||
        (c.notes || '').toLowerCase().includes(q)
    );
  }, [customers, searchQuery]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Banner & Aksi Tambah Pelanggan */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: 16, color: 'var(--cocoa)' }}>
            Daftar Pelanggan & Preferensi Khusus
          </h3>
          <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
            Riwayat belanja dan catatan alergi otomatis tersinkronisasi dari pesanan portal pelanggan.
          </p>
        </div>

        <Button variant="primary" onClick={onOpenAddCustomer}>
          + Tambah Pelanggan / Catatan
        </Button>
      </div>

      {/* Ringkasan CRM Cards */}
      <div className="grid-3">
        <StatCard
          label="Total Database Pelanggan"
          value={totalCustomers}
          hint="Terdaftar di tenant ini"
          icon="👥"
        />
        <StatCard
          label="Pelanggan VIP / Top Spender"
          value={vipCount}
          hint="Belanja tinggi & rutin"
          icon="⭐"
        />
        <StatCard
          label="Total Akumulasi Belanja"
          value={formatRupiah(totalRevenue)}
          hint="Dari seluruh pesanan lunas"
          icon="💰"
        />
      </div>

      {/* Input Pencarian */}
      <div style={{ position: 'relative' }}>
        <input
          type="text"
          className="input"
          placeholder="🔍 Cari pelanggan berdasarkan nama, @instagram, nomor telepon, atau riwayat alergi..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Daftar Kartu Pelanggan */}
      {filteredCustomers.length === 0 ? (
        <EmptyState
          title="Pelanggan Tidak Ditemukan"
          description="Tidak ada data pelanggan yang cocok dengan kata kunci pencarian Anda."
          action={
            <Button variant="secondary" size="sm" onClick={() => setSearchQuery('')}>
              Tampilkan Semua
            </Button>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filteredCustomers.map((cust) => {
            const stats = customerStats[cust.id] || {
              orderCount: 0,
              paidOrderCount: 0,
              totalSpent: 0,
              lastOrder: null,
              allOrders: [],
              tier: 'Pelanggan Baru',
              tone: 'neutral',
            };
            const isExpanded = selectedCustomerId === cust.id;

            return (
              <div
                key={cust.id}
                style={{
                  background: 'var(--bg-surface)',
                  border: isExpanded ? '1px solid var(--primary)' : '1px solid var(--border-soft)',
                  borderRadius: 'var(--radius-md)',
                  padding: 16,
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  transition: 'border-color 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <h4 style={{ margin: 0, fontSize: 16, color: 'var(--cocoa)', fontWeight: 800 }}>
                        {cust.name}
                      </h4>
                      <Badge tone={stats.tone}>{stats.tier}</Badge>
                      <span style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 600 }}>
                        {cust.instagramHandle || '-'}
                      </span>
                    </div>

                    <div style={{ fontSize: 13, color: 'var(--cocoa-soft)', marginTop: 4 }}>
                      📱 No. WhatsApp: <strong>{cust.phone || '-'}</strong>
                    </div>
                  </div>

                  {/* Ringkasan Belanja Pelanggan */}
                  <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total Belanja (Lunas):</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--primary)' }}>
                      {formatRupiah(stats.totalSpent)}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--cocoa-soft)' }}>
                      {stats.orderCount} Total Pesanan ({stats.paidOrderCount} Lunas)
                    </div>
                  </div>
                </div>

                {/* Catatan Preferensi & Alergi */}
                {cust.notes ? (
                  <div
                    style={{
                      background: 'var(--warning-bg)',
                      border: '1px solid var(--warning-border)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '8px 12px',
                      fontSize: 12,
                      color: 'var(--warning-text)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span>⚠️</span>
                    <div>
                      <strong>Catatan & Alergi:</strong> {cust.notes}
                    </div>
                  </div>
                ) : (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    Belum ada catatan alergi atau preferensi khusus.
                  </div>
                )}

                {/* Tombol Lihat Riwayat Pesanan */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-soft)', paddingTop: 10 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {stats.lastOrder ? (
                      <>
                        Pesanan Terakhir: <strong>{stats.lastOrder.orderCode}</strong> (
                        {formatDateId(stats.lastOrder.deliveryDate)})
                      </>
                    ) : (
                      'Belum memiliki riwayat pesanan.'
                    )}
                  </div>

                  <Button
                    size="sm"
                    variant={isExpanded ? 'primary' : 'secondary'}
                    onClick={() => setSelectedCustomerId(isExpanded ? null : cust.id)}
                  >
                    {isExpanded ? 'Tutup Riwayat ▲' : `Lihat ${stats.orderCount} Riwayat Pesanan ▼`}
                  </Button>
                </div>

                {/* Bagian Riwayat Pesanan Pelanggan (Accordion) */}
                {isExpanded && (
                  <div
                    style={{
                      marginTop: 8,
                      borderTop: '1px dashed var(--border-soft)',
                      paddingTop: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--cocoa)' }}>
                      Riwayat Transaksi & Detail Pesanan:
                    </div>

                    {stats.allOrders.length === 0 ? (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '10px 0' }}>
                        Tidak ada riwayat pesanan ditemukan.
                      </div>
                    ) : (
                      stats.allOrders.map((ord) => (
                        <div
                          key={ord.id}
                          style={{
                            background: 'var(--bg-subtle)',
                            borderRadius: 'var(--radius-sm)',
                            padding: 10,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: 12,
                            flexWrap: 'wrap',
                            gap: 8,
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <strong style={{ fontFamily: 'monospace', color: 'var(--primary)' }}>
                                {ord.orderCode}
                              </strong>
                              <span>•</span>
                              <span>{formatDateId(ord.deliveryDate)} (Jam {ord.deliveryTime || '13:00'})</span>
                            </div>
                            <div style={{ color: 'var(--cocoa-soft)', marginTop: 2 }}>
                              {ord.items?.[0]?.name} ({ord.items?.[0]?.flavor || '-'})
                              {ord.items?.[0]?.inscription && (
                                <span style={{ color: 'var(--primary)' }}>
                                  {' '}• Lettering: &ldquo;{ord.items?.[0]?.inscription}&rdquo;
                                </span>
                              )}
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <strong style={{ color: 'var(--cocoa)' }}>
                              {formatRupiah(ord.pricing?.total || 0)}
                            </strong>
                            <Badge tone={ord.paymentStatus === 'paid' ? 'success' : 'warning'}>
                              {ord.paymentStatus === 'paid' ? 'Lunas' : 'Belum Lunas'}
                            </Badge>
                            <Badge tone="neutral">
                              {ord.orderStatus === 'completed'
                                ? 'Selesai'
                                : ord.orderStatus === 'ready_to_deliver'
                                ? 'Siap Kirim'
                                : ord.orderStatus === 'in_progress'
                                ? 'Dibuat'
                                : 'Antrean'}
                            </Badge>
                          </div>
                        </div>
                      ))
                    )}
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

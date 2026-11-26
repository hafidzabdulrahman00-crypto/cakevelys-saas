import React, { useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { AlertBanner, Badge, PageHeader } from '../../components/ui';
import CashflowTable from './components/CashflowTable';
import PriceBreakdownTable from './components/PriceBreakdownTable';
import SummaryCards from './components/SummaryCards';
import { buildCashflowRows } from './utils';

const moneyShort = (value) => {
  if (value >= 1000000) return `Rp${(value / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
  if (value >= 1000) return `Rp${Math.round(value / 1000).toLocaleString('id-ID')} rb`;
  return `Rp${Math.round(value).toLocaleString('id-ID')}`;
};

function FinanceTrendChart({ orders, purchases, complaints }) {
  const months = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
      return {
        key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        label: date.toLocaleDateString('id-ID', { month: 'short' }),
        sales: 0,
        expenses: 0,
      };
    });
  }, []);

  const data = useMemo(() => {
    const byMonth = Object.fromEntries(months.map((month) => [month.key, { ...month }]));
    const add = (dateValue, field, amount) => {
      if (!dateValue) return;
      const date = new Date(String(dateValue).slice(0, 10) + 'T00:00:00');
      if (Number.isNaN(date.getTime())) return;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (byMonth[key]) byMonth[key][field] += Number(amount) || 0;
    };

    orders.filter((order) => order.paymentStatus === 'paid').forEach((order) => {
      add(order.deliveryDate, 'sales', order.pricing?.total);
    });
    purchases.filter((purchase) => purchase.status === 'received').forEach((purchase) => {
      add(purchase.date, 'expenses', purchase.totalCost);
    });
    complaints.filter((complaint) => complaint.resolutionType === 'refund_20').forEach((complaint) => {
      add(complaint.createdAt, 'expenses', complaint.compensationAmount);
    });
    return months.map((month) => byMonth[month.key]);
  }, [months, orders, purchases, complaints]);

  const max = Math.max(1, ...data.flatMap((item) => [item.sales, item.expenses]));
  const chartHeight = 170;
  const baseline = 190;
  const hasData = data.some((item) => item.sales > 0 || item.expenses > 0);

  return (
    <section style={{ background: 'var(--bg-surface, #fff)', border: '1px solid var(--border-soft)', borderRadius: 16, padding: '20px 22px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap', marginBottom: 14 }}>
        <div>
          <div style={{ fontFamily: 'Georgia, serif', fontSize: 21, color: 'var(--text-primary)' }}>Arus keuangan</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Perbandingan penjualan dan pengeluaran · 6 bulan terakhir</div>
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', fontSize: 11, color: 'var(--text-muted)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: 8, background: '#9a8064' }} /> Penjualan</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: 8, background: '#d8c9b7' }} /> Pengeluaran</span>
        </div>
      </div>
      {!hasData ? (
        <div style={{ minHeight: 170, display: 'grid', placeItems: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
          Grafik akan muncul setelah ada transaksi pada periode ini.
        </div>
      ) : (
        <div style={{ width: '100%', overflow: 'hidden' }}>
          <svg viewBox="0 0 720 225" role="img" aria-label="Grafik penjualan dan pengeluaran enam bulan terakhir" style={{ width: '100%', display: 'block' }}>
            {[0, 1, 2, 3].map((tick) => {
              const y = baseline - (tick / 3) * chartHeight;
              return <g key={tick}>
                <line x1="42" x2="704" y1={y} y2={y} stroke="var(--border-soft)" strokeDasharray="3 5" />
                <text x="34" y={y + 4} textAnchor="end" fontSize="10" fill="var(--text-muted)">{moneyShort((max * tick) / 3)}</text>
              </g>;
            })}
            {data.map((item, index) => {
              const center = 100 + index * 108;
              const salesHeight = (item.sales / max) * chartHeight;
              const expenseHeight = (item.expenses / max) * chartHeight;
              return <g key={item.key}>
                <rect x={center - 25} y={baseline - salesHeight} width="25" height={salesHeight} rx="4" fill="#9a8064">
                  <title>{item.label}: penjualan {moneyShort(item.sales)}</title>
                </rect>
                <rect x={center + 5} y={baseline - expenseHeight} width="25" height={expenseHeight} rx="4" fill="#d8c9b7">
                  <title>{item.label}: pengeluaran {moneyShort(item.expenses)}</title>
                </rect>
                <text x={center + 2} y="214" textAnchor="middle" fontSize="11" fill="var(--text-muted)">{item.label}</text>
              </g>;
            })}
          </svg>
        </div>
      )}
      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 5 }}>Penjualan dihitung dari pesanan lunas berdasarkan tanggal pengiriman. Pengeluaran dari nota bahan diterima dan kompensasi komplain.</div>
    </section>
  );
}

export default function FinancePage() {
  const { currentTenant, orders, purchases, complaints, getMonthlyFinanceSummary } = useStore();
  const summary = useMemo(() => getMonthlyFinanceSummary(), [getMonthlyFinanceSummary, orders, purchases, complaints]);

  const cashflowRows = useMemo(
    () => buildCashflowRows({ orders, purchases, complaints }),
    [orders, purchases, complaints]
  );

  return (
    <div className="stack-md">
      <PageHeader
        title="Keuangan"
        subtitle={`Pantau pemasukan dan pengeluaran ${currentTenant.name}.`}
        module="Laporan keuangan"
        actions={<Badge tone="primary">Otomatis</Badge>}
      />
      <SummaryCards summary={summary} />
      <FinanceTrendChart orders={orders} purchases={purchases} complaints={complaints} />
      <PriceBreakdownTable orders={orders} />
      <CashflowTable rows={cashflowRows} />
    </div>
  );
}

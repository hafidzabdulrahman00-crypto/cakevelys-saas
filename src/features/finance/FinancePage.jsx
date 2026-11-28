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
  const [period, setPeriod] = React.useState(30);
  const data = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const bucketSize = period <= 7 ? 1 : period <= 30 ? 2 : 5;
    const buckets = [];
    for (let offset = period - 1; offset >= 0; offset -= bucketSize) {
      const startOffset = Math.min(offset, period - 1);
      const endOffset = Math.max(0, offset - bucketSize + 1);
      const date = new Date(now);
      date.setDate(now.getDate() - startOffset);
      const endDate = new Date(now);
      endDate.setDate(now.getDate() - endOffset);
      buckets.push({
        key: date.toISOString().slice(0, 10),
        label: bucketSize === 1
          ? date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
          : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
        rangeLabel: date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) +
          (startOffset !== endOffset ? ' – ' + endDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : ''),
        sales: 0,
        expenses: 0,
        start: date,
        end: endDate,
      });
    }
    const add = (dateValue, field, amount) => {
      if (!dateValue) return;
      const date = new Date(String(dateValue).slice(0, 10) + 'T00:00:00');
      if (Number.isNaN(date.getTime()) || date < buckets[0].start || date > now) return;
      const bucket = buckets.find((item) => date >= item.start && date <= item.end);
      if (bucket) bucket[field] += Number(amount) || 0;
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
    return buckets;
  }, [period, orders, purchases, complaints]);

  const max = Math.max(1, ...data.flatMap((item) => [item.sales, item.expenses]));
  const chartHeight = 170;
  const baseline = 190;
  const hasData = data.some((item) => item.sales > 0 || item.expenses > 0);
  const chartWidth = Math.max(720, data.length * 42 + 70);
  const step = (chartWidth - 80) / data.length;

  return (
    <section style={{ background: 'var(--bg-surface, #fff)', border: '1px solid var(--border-soft)', borderRadius: 16, padding: '20px 22px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap', marginBottom: 14 }}>
        <div>
          <div style={{ fontFamily: 'Georgia, serif', fontSize: 21, color: 'var(--cocoa)' }}>Arus keuangan</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Penjualan dan pengeluaran selama {period} hari terakhir</div>
        </div>
        <div className="finance-period-tabs" style={{ display: 'flex', flexWrap: 'wrap', gap: 4, padding: 3, borderRadius: 10, background: 'var(--bg-subtle, #f5f1ec)' }}>
          {[7, 30, 60, 90].map((days) => (
            <button key={days} type="button" onClick={() => setPeriod(days)} aria-pressed={period === days}
              style={{ border: 0, borderRadius: 7, padding: '7px 10px', fontSize: 11, cursor: 'pointer', background: period === days ? '#fff' : 'transparent', color: period === days ? 'var(--cocoa)' : 'var(--text-muted)', boxShadow: period === days ? '0 1px 3px rgba(0,0,0,.08)' : 'none', fontWeight: period === days ? 600 : 400 }}>
              {days === 7 ? '7 hari' : days === 30 ? '1 bulan' : days + ' hari'}
            </button>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: 8, background: '#9a8064' }} /> Penjualan</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: 8, background: '#d8c9b7' }} /> Pengeluaran</span>
      </div>
      {!hasData ? (
        <div style={{ minHeight: 170, display: 'grid', placeItems: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
          Belum ada transaksi pada {period} hari terakhir.
        </div>
      ) : (
        <div style={{ width: '100%', overflowX: 'auto', overflowY: 'hidden' }}>
          <svg viewBox={`0 0 ${chartWidth} 225`} role="img" aria-label={`Grafik penjualan dan pengeluaran ${period} hari terakhir`} style={{ width: '100%', minWidth: period > 30 ? 720 : '100%', display: 'block' }}>
            {[0, 1, 2, 3].map((tick) => {
              const y = baseline - (tick / 3) * chartHeight;
              return <g key={tick}>
                <line x1="42" x2={chartWidth - 12} y1={y} y2={y} stroke="var(--border-soft)" strokeDasharray="3 5" />
                <text x="34" y={y + 4} textAnchor="end" fontSize="10" fill="var(--text-muted)">{moneyShort((max * tick) / 3)}</text>
              </g>;
            })}
            {data.map((item, index) => {
              const center = 48 + index * step + step / 2;
              const barWidth = Math.max(4, Math.min(18, step * 0.32));
              const salesHeight = (item.sales / max) * chartHeight;
              const expenseHeight = (item.expenses / max) * chartHeight;
              return <g key={item.key}>
                <rect x={center - barWidth - 2} y={baseline - salesHeight} width={barWidth} height={salesHeight} rx="3" fill="#9a8064">
                  <title>{item.rangeLabel}: penjualan {moneyShort(item.sales)}</title>
                </rect>
                <rect x={center + 2} y={baseline - expenseHeight} width={barWidth} height={expenseHeight} rx="3" fill="#d8c9b7">
                  <title>{item.rangeLabel}: pengeluaran {moneyShort(item.expenses)}</title>
                </rect>
                {(index % (period <= 7 ? 1 : period <= 30 ? 2 : 2) === 0 || index === data.length - 1) && (
                  <text x={center} y="214" textAnchor="middle" fontSize="10" fill="var(--text-muted)">{item.label}</text>
                )}
              </g>;
            })}
          </svg>
        </div>
      )}
      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 5 }}>Penjualan dari pesanan lunas berdasarkan tanggal pengiriman. Pengeluaran dari nota bahan diterima dan kompensasi komplain.</div>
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

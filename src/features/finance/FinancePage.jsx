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

const moneyFull = (value) => `Rp${Math.round(value || 0).toLocaleString('id-ID')}`;

function ExpensePieChart({ summary }) {
  const segments = [
    { label: 'Belanja bahan', value: Math.max(0, Number(summary.totalMaterialExpense) || 0), color: '#9a8064' },
    { label: 'Kompensasi', value: Math.max(0, Number(summary.totalComplaintCompensation) || 0), color: '#c58b8d' },
    { label: 'Overhead', value: Math.max(0, Number(summary.overheadEstimate) || 0), color: '#d9c8b5' },
  ];
  const total = segments.reduce((sum, item) => sum + item.value, 0);
  const circumference = 2 * Math.PI * 68;
  let offset = 0;

  return (
    <section className="finance-chart-panel">
      <div className="finance-chart-heading">
        <div>
          <h2>Komposisi pengeluaran</h2>
          <p>Proporsi biaya berdasarkan data keuangan yang tercatat</p>
        </div>
      </div>
      {total <= 0 ? (
        <div className="finance-chart-empty">Belum ada data pengeluaran untuk ditampilkan.</div>
      ) : (
        <div className="finance-pie-layout">
          <div className="finance-donut-wrap">
            <svg viewBox="0 0 180 180" role="img" aria-label="Diagram donat komposisi pengeluaran">
              <circle cx="90" cy="90" r="68" fill="none" stroke="var(--bg-subtle)" strokeWidth="25" />
              {segments.filter((item) => item.value > 0).map((item) => {
                const length = (item.value / total) * circumference;
                const currentOffset = offset;
                offset += length;
                return (
                  <circle key={item.label} cx="90" cy="90" r="68" fill="none" stroke={item.color}
                    strokeWidth="25" strokeDasharray={`${length} ${circumference - length}`}
                    strokeDashoffset={-currentOffset} transform="rotate(-90 90 90)" />
                );
              })}
              <text x="90" y="84" textAnchor="middle" className="finance-donut-total-label">Total biaya</text>
              <text x="90" y="104" textAnchor="middle" className="finance-donut-total-value">{moneyShort(total)}</text>
            </svg>
          </div>
          <div className="finance-chart-legend">
            {segments.map((item) => (
              <div className="finance-legend-row" key={item.label}>
                <span className="finance-legend-dot" style={{ background: item.color }} />
                <span className="finance-legend-name">{item.label}</span>
                <strong>{moneyFull(item.value)}</strong>
                <small>{total ? `${((item.value / total) * 100).toFixed(1)}%` : '0%'}</small>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function SankeyFlowChart({ summary }) {
  const sales = Math.max(0, Number(summary.totalSalesCompleted) || 0);
  const costs = [
    { label: 'Belanja bahan', value: Math.max(0, Number(summary.totalMaterialExpense) || 0), color: '#9a8064' },
    { label: 'Kompensasi', value: Math.max(0, Number(summary.totalComplaintCompensation) || 0), color: '#c58b8d' },
    { label: 'Overhead', value: Math.max(0, Number(summary.overheadEstimate) || 0), color: '#d9c8b5' },
  ];
  const expenseTotal = costs.reduce((sum, item) => sum + item.value, 0);
  const net = sales - expenseTotal;
  const deficit = Math.max(0, -net);
  const retained = Math.max(0, net);
  const destinations = [...costs, ...(retained > 0 ? [{ label: 'Sisa kas', value: retained, color: '#6d9b82' }] : [])]
    .filter((item) => item.value > 0);
  const totalFlow = destinations.reduce((sum, item) => sum + item.value, 0);
  const scale = totalFlow > 0 ? 210 / totalFlow : 0;
  const revenueRatio = expenseTotal > sales && expenseTotal > 0 ? sales / expenseTotal : 1;
  let revenueSourceY = 30;
  let deficitSourceY = 30;
  let targetY = 30;
  const paths = [];
  const nodes = [];

  destinations.forEach((item) => {
    const targetHeight = item.value * scale;
    const revenuePart = item.label === 'Sisa kas' ? item.value : item.value * revenueRatio;
    const deficitPart = Math.max(0, item.value - revenuePart);
    if (revenuePart > 0) {
      const h = revenuePart * scale;
      const y0 = revenueSourceY;
      const y1 = targetY;
      paths.push({ key: `sales-${item.label}`, color: item.color, d: `M 126 ${y0} C 205 ${y0}, 250 ${y1}, 330 ${y1} L 330 ${y1 + h} C 250 ${y1 + h}, 205 ${y0 + h}, 126 ${y0 + h} Z` });
      revenueSourceY += h;
    }
    if (deficitPart > 0) {
      const h = deficitPart * scale;
      const y0 = deficitSourceY;
      const y1 = targetY + revenuePart * scale;
      paths.push({ key: `deficit-${item.label}`, color: '#c9a2a0', d: `M 126 ${y0} C 205 ${y0}, 250 ${y1}, 330 ${y1} L 330 ${y1 + h} C 250 ${y1 + h}, 205 ${y0 + h}, 126 ${y0 + h} Z` });
      deficitSourceY += h;
    }
    nodes.push({ ...item, y: targetY, height: targetHeight });
    targetY += targetHeight;
  });

  const revenueHeight = sales * scale;
  const deficitHeight = deficit * scale;

  return (
    <section className="finance-chart-panel">
      <div className="finance-chart-heading">
        <div>
          <h2>Alur pendapatan dan pengeluaran</h2>
          <p>Sankey diagram: memperlihatkan aliran penjualan ke biaya dan sisa kas</p>
        </div>
      </div>
      {sales <= 0 && expenseTotal <= 0 ? (
        <div className="finance-chart-empty">Belum ada data transaksi untuk membentuk alur keuangan.</div>
      ) : (
        <>
          <div className="finance-sankey-scroll">
            <svg viewBox="0 0 560 270" role="img" aria-label="Sankey diagram aliran penjualan, biaya, dan sisa kas">
              {paths.map((path) => <path key={path.key} d={path.d} fill={path.color} opacity=".48" />)}
              {sales > 0 && <rect x="114" y="30" width="12" height={revenueHeight} rx="4" fill="#9a8064" />}
              {deficitHeight > 0 && <rect x="114" y={30 + revenueHeight} width="12" height={deficitHeight} rx="4" fill="#c9a2a0" />}
              {nodes.map((node) => <rect key={node.label} x="330" y={node.y} width="12" height={node.height} rx="4" fill={node.color} />)}
              <text x="8" y="24" className="finance-sankey-label">Penjualan</text>
              <text x="8" y="42" className="finance-sankey-value">{moneyShort(sales)}</text>
              {deficit > 0 && <>
                <text x="8" y={Math.min(255, 48 + revenueHeight)} className="finance-sankey-label">Kekurangan</text>
                <text x="8" y={Math.min(273, 66 + revenueHeight)} className="finance-sankey-value">{moneyShort(deficit)}</text>
              </>}
              {nodes.map((node) => (
                <g key={`label-${node.label}`}>
                  <text x="354" y={node.y + Math.max(12, node.height / 2 - 3)} className="finance-sankey-label">{node.label}</text>
                  <text x="354" y={node.y + Math.max(25, node.height / 2 + 13)} className="finance-sankey-value">{moneyShort(node.value)}</text>
                </g>
              ))}
            </svg>
          </div>
          <p className="finance-chart-footnote">
            {deficit > 0
              ? `Pengeluaran melebihi penjualan sebesar ${moneyFull(deficit)}. Bagian “Kekurangan” menunjukkan selisih yang belum tertutup oleh penjualan.`
              : `Sisa kas merupakan estimasi setelah dikurangi belanja bahan, kompensasi, dan overhead.`}
          </p>
        </>
      )}
    </section>
  );
}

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
        label: date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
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
    orders.filter((order) => order.paymentStatus === 'paid').forEach((order) => add(order.deliveryDate, 'sales', order.pricing?.total));
    purchases.filter((purchase) => purchase.status === 'received').forEach((purchase) => add(purchase.date, 'expenses', purchase.totalCost));
    complaints.filter((complaint) => complaint.resolutionType === 'refund_20').forEach((complaint) => add(complaint.createdAt, 'expenses', complaint.compensationAmount));
    return buckets;
  }, [period, orders, purchases, complaints]);

  const max = Math.max(1, ...data.flatMap((item) => [item.sales, item.expenses]));
  const chartHeight = 170;
  const baseline = 190;
  const hasData = data.some((item) => item.sales > 0 || item.expenses > 0);
  const chartWidth = Math.max(720, data.length * 42 + 70);
  const step = (chartWidth - 80) / data.length;

  return (
    <section className="finance-chart-panel">
      <div className="finance-chart-heading">
        <div>
          <h2>Tren arus keuangan</h2>
          <p>Penjualan dan pengeluaran selama {period} hari terakhir</p>
        </div>
        <div className="finance-period-switch">
          {[7, 30, 60, 90].map((days) => (
            <button key={days} type="button" onClick={() => setPeriod(days)} aria-pressed={period === days}>
              {days === 7 ? '7 hari' : days === 30 ? '1 bulan' : days + ' hari'}
            </button>
          ))}
        </div>
      </div>
      <div className="finance-trend-legend">
        <span><i style={{ background: '#9a8064' }} /> Penjualan</span>
        <span><i style={{ background: '#d8c9b7' }} /> Pengeluaran</span>
      </div>
      {!hasData ? (
        <div className="finance-chart-empty">Belum ada transaksi pada {period} hari terakhir.</div>
      ) : (
        <div className="finance-trend-scroll">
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
                <rect x={center - barWidth - 2} y={baseline - salesHeight} width={barWidth} height={salesHeight} rx="3" fill="#9a8064"><title>{item.rangeLabel}: penjualan {moneyShort(item.sales)}</title></rect>
                <rect x={center + 2} y={baseline - expenseHeight} width={barWidth} height={expenseHeight} rx="3" fill="#d8c9b7"><title>{item.rangeLabel}: pengeluaran {moneyShort(item.expenses)}</title></rect>
                {(index % (period <= 7 ? 1 : 2) === 0 || index === data.length - 1) && (
                  <text x={center} y="214" textAnchor="middle" fontSize="10" fill="var(--text-muted)">{item.label}</text>
                )}
              </g>;
            })}
          </svg>
        </div>
      )}
      <div className="finance-chart-footnote">Penjualan dari pesanan lunas berdasarkan tanggal pengiriman. Pengeluaran dari nota bahan diterima dan kompensasi komplain.</div>
    </section>
  );
}

export default function FinancePage() {
  const { currentTenant, orders, purchases, complaints, getMonthlyFinanceSummary } = useStore();
  const summary = useMemo(() => getMonthlyFinanceSummary(), [getMonthlyFinanceSummary, orders, purchases, complaints]);
  const cashflowRows = useMemo(() => buildCashflowRows({ orders, purchases, complaints }), [orders, purchases, complaints]);

  return (
    <div className="stack-md">
      <PageHeader title="Keuangan" subtitle={`Pantau pemasukan dan pengeluaran ${currentTenant.name}.`} module="Laporan keuangan" actions={<Badge tone="primary">Otomatis</Badge>} />
      <SummaryCards summary={summary} />
      <div className="finance-visual-grid">
        <ExpensePieChart summary={summary} />
        <SankeyFlowChart summary={summary} />
      </div>
      <FinanceTrendChart orders={orders} purchases={purchases} complaints={complaints} />
      <PriceBreakdownTable orders={orders} />
      <CashflowTable rows={cashflowRows} />
    </div>
  );
}

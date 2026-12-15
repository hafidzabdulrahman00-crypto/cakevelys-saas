import React, { useMemo, useState } from 'react';
import { Check, Download, Wallet } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AlertBanner, Badge, Button, Card, EmptyState, PageHeader, formatDateId, formatRupiah } from '../../components/ui';
import CashflowTable from './components/CashflowTable';
import PriceBreakdownTable from './components/PriceBreakdownTable';
import { buildCashflowRows } from './utils';
import { isBentoVariant } from '../../utils/uiVariant';
import { todayLocalIso } from '../../utils/date';
import AnimatedNumber from '../../components/AnimatedNumber';
import SegmentedControl from '../../components/SegmentedControl';

const PERIOD_OPTIONS = [
  { id: '30', label: '30 Hari' },
  { id: '90', label: 'Triwulan' },
  { id: 'all', label: 'Semua Data' },
];

const CATEGORY_COLORS = {
  Cake: '#8C233E',
  Cookies: '#9C6234',
  'Mentai Cake': '#2D6A4F',
};

function buildPieSlices(items) {
  const total = items.reduce((sum, x) => sum + x.value, 0);
  if (total <= 0) return [];
  const cx = 90;
  const cy = 90;
  const r = 82;
  let angle = -Math.PI / 2;

  return items
    .filter((item) => item.value > 0)
    .map((item) => {
      const share = item.value / total;
      const sweep = share * Math.PI * 2;
      if (share >= 0.9999) {
        return {
          ...item,
          isFullCircle: true,
          pct: 100,
        };
      }
      const x1 = cx + r * Math.cos(angle);
      const y1 = cy + r * Math.sin(angle);
      const nextAngle = angle + sweep;
      const x2 = cx + r * Math.cos(nextAngle);
      const y2 = cy + r * Math.sin(nextAngle);
      const largeArc = sweep > Math.PI ? 1 : 0;
      angle = nextAngle;
      return {
        ...item,
        isFullCircle: false,
        pct: Math.round(share * 100),
        d: `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`,
      };
    });
}

function buildSankeyGeometry(sources, targets) {
  const height = 220;
  const gapL = 10;
  const gapR = 8;
  const totalSrc = Math.max(1, sources.reduce((s, x) => s + x.value, 0));
  const totalTgt = Math.max(1, targets.reduce((s, x) => s + x.value, 0));

  const activeSources = sources.filter((x) => x.value > 0);
  const activeTargets = targets.filter((x) => x.value > 0);

  const availL = height - Math.max(0, activeSources.length - 1) * gapL - 16;
  const availR = height - Math.max(0, activeTargets.length - 1) * gapR - 16;

  let yL = 8;
  const leftNodes = activeSources.map((src) => {
    const h = Math.max(14, (src.value / totalSrc) * availL);
    const node = { ...src, y: yL, h };
    yL += h + gapL;
    return node;
  });

  const hubTop = 12;
  const hubHeight = height - 24;

  let hubCursorL = hubTop;
  const leftFlows = leftNodes.map((ln) => {
    const span = (ln.value / totalSrc) * hubHeight;
    const path = `M 12 ${ln.y.toFixed(1)} C 85 ${ln.y.toFixed(1)}, 85 ${hubCursorL.toFixed(1)}, 158 ${hubCursorL.toFixed(1)} L 158 ${(hubCursorL + span).toFixed(1)} C 85 ${(hubCursorL + span).toFixed(1)}, 85 ${(ln.y + ln.h).toFixed(1)}, 12 ${(ln.y + ln.h).toFixed(1)} Z`;
    const midY1 = (ln.y + ln.h / 2).toFixed(1);
    const midY2 = (hubCursorL + span / 2).toFixed(1);
    const centerD = `M 12 ${midY1} C 85 ${midY1}, 85 ${midY2}, 158 ${midY2}`;
    hubCursorL += span;
    return { id: ln.id, color: ln.color, d: path, centerD };
  });

  let yR = 8;
  const rightNodes = activeTargets.map((tgt) => {
    const h = Math.max(10, (tgt.value / totalTgt) * availR);
    const node = { ...tgt, y: yR, h };
    yR += h + gapR;
    return node;
  });

  let hubCursorR = hubTop;
  const rightFlows = rightNodes.map((rn) => {
    const span = (rn.value / totalTgt) * hubHeight;
    const path = `M 172 ${hubCursorR.toFixed(1)} C 245 ${hubCursorR.toFixed(1)}, 245 ${rn.y.toFixed(1)}, 318 ${rn.y.toFixed(1)} L 318 ${(rn.y + rn.h).toFixed(1)} C 245 ${(rn.y + rn.h).toFixed(1)}, 245 ${(hubCursorR + span).toFixed(1)}, 172 ${(hubCursorR + span).toFixed(1)} Z`;
    const midY1 = (hubCursorR + span / 2).toFixed(1);
    const midY2 = (rn.y + rn.h / 2).toFixed(1);
    const centerD = `M 172 ${midY1} C 245 ${midY1}, 245 ${midY2}, 318 ${midY2}`;
    hubCursorR += span;
    return { id: rn.id, color: rn.color, d: path, centerD };
  });

  return { leftNodes, rightNodes, leftFlows, rightFlows, hubTop, hubHeight };
}

export default function FinancePage() {
  const {
    currentTenant,
    orders,
    purchases,
    complaints,
    inventory,
    getDailyLoad,
    verifyOrderPayment,
  } = useStore();

  const isBentoAdmin = isBentoVariant();
  const [period, setPeriod] = useState('all');
  const [detailTab, setDetailTab] = useState('qris');
  const [notice, setNotice] = useState('');
  const [hoveredSankey, setHoveredSankey] = useState(null);
  const [hoveredCat, setHoveredCat] = useState(null);

  const cutoffDate = useMemo(() => {
    if (period === 'all') return null;
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - Number(period));
    return d;
  }, [period]);

  const inPeriod = (dateStr) => {
    if (!cutoffDate) return true;
    const parsed = new Date(`${String(dateStr || '').slice(0, 10)}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return true;
    return parsed >= cutoffDate;
  };

  const paidOrders = useMemo(
    () => orders.filter((o) => o.paymentStatus === 'paid' && inPeriod(o.deliveryDate)),
    [orders, cutoffDate]
  );

  const receivedPurchases = useMemo(
    () => purchases.filter((p) => p.status === 'received' && inPeriod(p.date)),
    [purchases, cutoffDate]
  );

  const refundComplaints = useMemo(
    () => complaints.filter((c) => c.resolutionType === 'refund_20' && inPeriod(c.createdAt)),
    [complaints, cutoffDate]
  );

  const metrics = useMemo(() => {
    const totalSalesPaid = paidOrders.reduce((s, o) => s + (Number(o.pricing?.total) || 0), 0);
    const aov = paidOrders.length > 0 ? Math.round(totalSalesPaid / paidOrders.length) : 0;
    const materialCost = receivedPurchases.reduce((s, p) => s + (Number(p.totalCost) || 0), 0);
    const complaintCost = refundComplaints.reduce((s, c) => s + (Number(c.compensationAmount) || 0), 0);
    const deliveryOutCost = paidOrders.reduce((s, o) => s + (Number(o.pricing?.deliveryFee) || 0), 0);
    const overhead = Number(currentTenant.monthlyOverheadEstimate) || 0;
    const totalOutflow = materialCost + overhead + complaintCost + deliveryOutCost;
    const netCash = totalSalesPaid - totalOutflow;
    const marginPct = totalSalesPaid > 0 ? Math.round((netCash / totalSalesPaid) * 100) : 0;

    return {
      totalSalesPaid,
      paidCount: paidOrders.length,
      aov,
      materialCost,
      overhead,
      complaintCost,
      deliveryOutCost,
      totalOutflow,
      netCash,
      marginPct,
    };
  }, [paidOrders, receivedPurchases, refundComplaints, currentTenant.monthlyOverheadEstimate]);

  const categoryBreakdown = useMemo(() => {
    const buckets = {
      Cake: { id: 'Cake', label: 'Custom Cake', value: 0, count: 0, color: CATEGORY_COLORS.Cake },
      Cookies: { id: 'Cookies', label: 'Custom Cookie', value: 0, count: 0, color: CATEGORY_COLORS.Cookies },
      'Mentai Cake': { id: 'Mentai Cake', label: 'Mentai Cake', value: 0, count: 0, color: CATEGORY_COLORS['Mentai Cake'] },
    };

    for (const o of paidOrders) {
      const cat = o.items?.[0]?.category || 'Cake';
      const target = buckets[cat] || buckets.Cake;
      target.value += Number(o.pricing?.total) || 0;
      target.count += 1;
    }

    return Object.values(buckets);
  }, [paidOrders]);

  const componentShare = useMemo(() => {
    const sums = paidOrders.reduce(
      (acc, o) => {
        acc.base += Number(o.pricing?.basePrice) || 0;
        acc.design += Number(o.pricing?.designFee) || 0;
        acc.addons += Number(o.pricing?.addonsFee) || 0;
        acc.delivery += Number(o.pricing?.deliveryFee) || 0;
        return acc;
      },
      { base: 0, design: 0, addons: 0, delivery: 0 }
    );
    const total = Math.max(1, sums.base + sums.design + sums.addons + sums.delivery);
    return {
      base: Math.round((sums.base / total) * 100),
      design: Math.round((sums.design / total) * 100),
      addons: Math.round((sums.addons / total) * 100),
      delivery: Math.round((sums.delivery / total) * 100),
    };
  }, [paidOrders]);

  const pieSlices = useMemo(() => buildPieSlices(categoryBreakdown), [categoryBreakdown]);

  const sankeyData = useMemo(() => {
    const totalIn = Math.max(0, metrics.totalSalesPaid);
    if (totalIn === 0) return null;

    const netPositive = Math.max(0, metrics.netCash);
    const targets = [
      { id: 'net', label: metrics.netCash >= 0 ? 'Kas Bersih / Laba' : 'Defisit Operasional', value: netPositive, color: '#1B5E3A' },
      { id: 'hpp', label: 'Bahan & Box (HPP)', value: metrics.materialCost, color: '#9C6234' },
      { id: 'ops', label: 'Listrik & Overhead', value: metrics.overhead, color: '#4A5568' },
      { id: 'deliv', label: 'Ongkir & Kompensasi', value: metrics.deliveryOutCost + metrics.complaintCost, color: '#9A1F2B' },
    ];
    return {
      geom: buildSankeyGeometry(categoryBreakdown, targets),
      targets,
    };
  }, [categoryBreakdown, metrics]);

  const cashflowRows = useMemo(
    () => buildCashflowRows({ orders: paidOrders, purchases: receivedPurchases, complaints: refundComplaints }),
    [paidOrders, receivedPurchases, refundComplaints]
  );

  const waitingQrisOrders = useMemo(
    () => orders.filter((o) => o.paymentStatus === 'waiting_verification').slice(0, 3),
    [orders]
  );
  const lowStockItems = useMemo(
    () => inventory.filter((i) => Number(i.currentStock) <= Number(i.minThreshold)),
    [inventory]
  );
  const todayLoad = getDailyLoad(todayLocalIso());

  const handleDownloadCsv = () => {
    const header = ['Tanggal', 'Tipe', 'Keterangan', 'Nominal'];
    const lines = [
      header.join(','),
      ...cashflowRows.map((r) =>
        [
          `"${String(r.date || '').replace(/"/g, '""')}"`,
          `"${r.type === 'in' ? 'Pemasukan' : 'Pengeluaran'}"`,
          `"${String(r.label || '').replace(/"/g, '""')}"`,
          r.type === 'in' ? Number(r.amount) || 0 : -(Number(r.amount) || 0),
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-keuangan-${currentTenant.slug || 'cakevelys'}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice('File CSV laporan arus kas berhasil diunduh.');
  };

  return (
    <div className={`stack-md ${isBentoAdmin ? 'cb-admin-page' : ''}`.trim()}>
      <PageHeader
        title={isBentoAdmin ? 'Keuangan' : 'Laporan Keuangan & Aliran Kas Dapur'}
        subtitle={
          isBentoAdmin
            ? `Ringkasan kas ${currentTenant.name}`
            : `Ringkasan arus kas ${currentTenant.name} · sinkron otomatis dengan verifikasi QRIS, nota bahan, dan kompensasi komplain.`
        }
        actions={
          <div className="row-gap" style={{ flexWrap: 'wrap' }}>
            {isBentoAdmin ? (
              <SegmentedControl
                ariaLabel="Filter periode"
                value={period}
                onChange={setPeriod}
                options={PERIOD_OPTIONS.map((opt) => ({
                  id: opt.id,
                  label: opt.id === 'all' ? 'Semua' : opt.label,
                }))}
              />
            ) : (
              PERIOD_OPTIONS.map((opt) => (
                <Button
                  key={opt.id}
                  size="sm"
                  variant={period === opt.id ? 'primary' : 'secondary'}
                  style={period === opt.id ? { background: 'var(--espresso)', borderColor: 'var(--espresso)' } : undefined}
                  onClick={() => setPeriod(opt.id)}
                >
                  {opt.label}
                </Button>
              ))
            )}
            <Button size="sm" variant="secondary" onClick={handleDownloadCsv}>
              <Download size={14} aria-hidden="true" />
              <span>{isBentoAdmin ? 'CSV' : 'Unduh CSV'}</span>
            </Button>
          </div>
        }
      />

      {notice && (
        <AlertBanner
          tone="success"
          title="Berhasil"
          description={notice}
          action={
            <Button size="sm" variant="ghost" onClick={() => setNotice('')}>
              Tutup
            </Button>
          }
        />
      )}

      {/* 4 KPI Keputusan */}
      <div className={isBentoAdmin ? 'cb-admin-grid' : 'grid-4'}>
        <div className={`stat-card ${isBentoAdmin ? 'cb-admin-span-3' : ''}`.trim()}>
          <div className="stat-top">
            <span className="stat-label">{isBentoAdmin ? 'Omzet Lunas' : 'Pendapatan Pesanan Lunas'}</span>
            {!isBentoAdmin && <Wallet size={16} color="var(--primary)" aria-hidden="true" />}
          </div>
          <div className="stat-value" style={isBentoAdmin ? undefined : { fontFamily: 'var(--font-serif)' }}>
            <AnimatedNumber value={metrics.totalSalesPaid} format={formatRupiah} />
          </div>
          <div className="stat-hint">
            {metrics.paidCount} order · AOV {formatRupiah(metrics.aov)}
          </div>
        </div>

        <div className={`stat-card ${isBentoAdmin ? 'cb-admin-span-3' : ''}`.trim()}>
          <div className="stat-top">
            <span className="stat-label">{isBentoAdmin ? 'Biaya Bahan' : 'Belanja Bahan & Box (HPP)'}</span>
          </div>
          <div
            className="stat-value"
            style={isBentoAdmin ? { color: 'var(--caramel)' } : { fontFamily: 'var(--font-serif)', color: 'var(--caramel)' }}
          >
            <AnimatedNumber value={metrics.materialCost} format={formatRupiah} />
          </div>
          <div className="stat-hint">{isBentoAdmin ? 'Nota belanja diterima' : 'Dari nota SCM berstatus Diterima'}</div>
        </div>

        <div className={`stat-card ${isBentoAdmin ? 'cb-admin-span-3' : ''}`.trim()}>
          <div className="stat-top">
            <span className="stat-label">{isBentoAdmin ? 'Operasional' : 'Operasional, Kurir & Refund'}</span>
          </div>
          <div
            className="stat-value"
            style={isBentoAdmin ? { color: 'var(--cocoa-soft)' } : { fontFamily: 'var(--font-serif)', color: 'var(--cocoa-soft)' }}
          >
            <AnimatedNumber value={metrics.overhead + metrics.deliveryOutCost + metrics.complaintCost} format={formatRupiah} />
          </div>
          <div className="stat-hint">
            {isBentoAdmin
              ? `Overhead & kompensasi`
              : `Overhead ${formatRupiah(metrics.overhead)} + kompensasi ${formatRupiah(metrics.complaintCost)}`}
          </div>
        </div>

        <div className={`stat-card ${isBentoAdmin ? 'cb-admin-span-3' : ''}`.trim()}>
          <div className="stat-top">
            <span className="stat-label">{isBentoAdmin ? 'Kas Bersih' : 'Estimasi Kas Bersih'}</span>
          </div>
          <div
            className="stat-value"
            style={
              isBentoAdmin
                ? { color: metrics.netCash >= 0 ? 'var(--success-text)' : 'var(--danger-text)' }
                : {
                    fontFamily: 'var(--font-serif)',
                    color: metrics.netCash >= 0 ? 'var(--success-text)' : 'var(--danger-text)',
                  }
            }
          >
            <AnimatedNumber value={metrics.netCash} format={formatRupiah} />
          </div>
          <div className="stat-hint">
            {metrics.totalSalesPaid > 0
              ? isBentoAdmin
                ? `Margin ${metrics.marginPct}%`
                : `Margin ${metrics.marginPct}% dari pendapatan lunas`
              : 'Belum ada transaksi lunas'}
          </div>
        </div>
      </div>

      {/* Analytics Row: Sankey Diagram + Pie Chart */}
      <div className={isBentoAdmin ? 'cb-admin-grid' : 'cv-finance-analytics-grid'}>
        {/* Left: Sankey Diagram */}
        <Card
          className={isBentoAdmin ? 'cb-admin-span-8' : ''}
          title={isBentoAdmin ? 'Aliran Kas (Sankey)' : 'Sankey Diagram: Aliran Pendapatan ke Alokasi Biaya & Kas Bersih'}
          subtitle={
            isBentoAdmin
              ? 'Distribusi omzet kategori ke biaya & laba'
              : 'Memetakan ke mana setiap Rupiah omzet kategori produk mengalir di operasional dapur.'
          }
        >
          {!sankeyData ? (
            <EmptyState
              title="Belum ada pendapatan lunas untuk dipetakan"
              description="Tandai minimal satu pesanan QRIS sebagai Lunas agar aliran kas Sankey muncul otomatis."
            />
          ) : (
            <div className="stack-md">
              <div className="cv-sankey-layout">
                {/* Sumber Kategori Produk */}
                <div className="cv-sankey-col">
                  {sankeyData.geom.leftNodes.map((node) => {
                    const pct = Math.round((node.value / Math.max(1, metrics.totalSalesPaid)) * 100);
                    const isActive = hoveredSankey?.side === 'left' && hoveredSankey?.id === node.id;
                    const isDimmed = hoveredSankey?.side === 'left' && hoveredSankey?.id !== node.id;
                    return (
                      <div
                        key={node.id}
                        className={`cv-sankey-node-label ${isActive ? 'is-focused' : ''} ${isDimmed ? 'is-dimmed' : ''}`.trim()}
                        onMouseEnter={() => setHoveredSankey({ side: 'left', id: node.id })}
                        onMouseLeave={() => setHoveredSankey(null)}
                      >
                        <strong style={{ color: node.color }}>
                          {node.label} ({pct}%)
                        </strong>
                        <span>{formatRupiah(node.value)}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Vektor Sankey SVG */}
                <svg
                  viewBox="0 0 330 220"
                  role="img"
                  aria-label="Sankey Diagram aliran pendapatan kategori produk ke biaya operasional dan laba bersih"
                  style={{ width: '100%', height: 'auto', display: 'block', minHeight: 190 }}
                >
                  {sankeyData.geom.leftFlows.map((fl) => {
                    const isMatch = hoveredSankey?.side === 'left' && hoveredSankey?.id === fl.id;
                    const opacity = !hoveredSankey
                      ? 0.28
                      : hoveredSankey.side === 'left'
                        ? isMatch
                          ? 0.64
                          : 0.1
                        : 0.22;
                    return (
                      <g key={fl.id}>
                        <path
                          className="cv-sankey-flow"
                          d={fl.d}
                          fill={fl.color}
                          fillOpacity={opacity}
                          onMouseEnter={() => setHoveredSankey({ side: 'left', id: fl.id })}
                          onMouseLeave={() => setHoveredSankey(null)}
                        />
                        <path
                          className={`cb-sankey-stream ${isMatch ? 'is-active' : ''}`.trim()}
                          d={fl.centerD}
                          fill="none"
                          stroke={fl.color}
                        />
                      </g>
                    );
                  })}
                  {sankeyData.geom.rightFlows.map((fl) => {
                    const isMatch = hoveredSankey?.side === 'right' && hoveredSankey?.id === fl.id;
                    const opacity = !hoveredSankey
                      ? 0.3
                      : hoveredSankey.side === 'right'
                        ? isMatch
                          ? 0.66
                          : 0.1
                        : 0.24;
                    return (
                      <g key={fl.id}>
                        <path
                          className="cv-sankey-flow"
                          d={fl.d}
                          fill={fl.color}
                          fillOpacity={opacity}
                          onMouseEnter={() => setHoveredSankey({ side: 'right', id: fl.id })}
                          onMouseLeave={() => setHoveredSankey(null)}
                        />
                        <path
                          className={`cb-sankey-stream ${isMatch ? 'is-active' : ''}`.trim()}
                          d={fl.centerD}
                          fill="none"
                          stroke={fl.color}
                        />
                      </g>
                    );
                  })}
                  {sankeyData.geom.leftNodes.map((ln) => (
                    <rect
                      key={ln.id}
                      x="0"
                      y={ln.y}
                      width="12"
                      height={ln.h}
                      rx="3"
                      fill={ln.color}
                      className="cv-sankey-flow"
                      opacity={hoveredSankey?.side === 'left' && hoveredSankey?.id !== ln.id ? 0.35 : 1}
                      onMouseEnter={() => setHoveredSankey({ side: 'left', id: ln.id })}
                      onMouseLeave={() => setHoveredSankey(null)}
                    />
                  ))}
                  <rect
                    x="158"
                    y={sankeyData.geom.hubTop}
                    width="14"
                    height={sankeyData.geom.hubHeight}
                    rx="4"
                    fill="#261A15"
                  />
                  {sankeyData.geom.rightNodes.map((rn) => (
                    <rect
                      key={rn.id}
                      x="318"
                      y={rn.y}
                      width="12"
                      height={rn.h}
                      rx="3"
                      fill={rn.color}
                      className="cv-sankey-flow"
                      opacity={hoveredSankey?.side === 'right' && hoveredSankey?.id !== rn.id ? 0.35 : 1}
                      onMouseEnter={() => setHoveredSankey({ side: 'right', id: rn.id })}
                      onMouseLeave={() => setHoveredSankey(null)}
                    />
                  ))}
                </svg>

                {/* Alokasi Biaya & Kas Bersih */}
                <div className="cv-sankey-col">
                  {sankeyData.targets
                    .filter((t) => t.value > 0 || t.id === 'net')
                    .map((t) => {
                      const displayVal = t.id === 'net' ? metrics.netCash : t.value;
                      const isActive = hoveredSankey?.side === 'right' && hoveredSankey?.id === t.id;
                      const isDimmed = hoveredSankey?.side === 'right' && hoveredSankey?.id !== t.id;
                      return (
                        <div
                          key={t.id}
                          className={`cv-sankey-node-label ${isActive ? 'is-focused' : ''} ${isDimmed ? 'is-dimmed' : ''}`.trim()}
                          onMouseEnter={() => setHoveredSankey({ side: 'right', id: t.id })}
                          onMouseLeave={() => setHoveredSankey(null)}
                        >
                          <strong style={{ color: t.id === 'net' && metrics.netCash < 0 ? '#9A1F2B' : t.color }}>
                            {t.label}
                          </strong>
                          <span>{formatRupiah(displayVal)}</span>
                        </div>
                      );
                    })}
                </div>
              </div>

              <div
                className="row-between"
                style={{
                  background: 'var(--bg-subtle)',
                  borderRadius: 8,
                  padding: '8px 12px',
                  fontSize: 12.5,
                  fontWeight: 700,
                }}
              >
                <span>Total Kas Masuk Terverifikasi: {formatRupiah(metrics.totalSalesPaid)}</span>
                <span style={{ color: metrics.netCash >= 0 ? 'var(--success-text)' : 'var(--danger-text)' }}>
                  Kas Bersih: {formatRupiah(metrics.netCash)}
                </span>
              </div>
            </div>
          )}
        </Card>

        {/* Right: Pie Chart */}
        <Card
          className={isBentoAdmin ? 'cb-admin-span-4' : ''}
          title={isBentoAdmin ? 'Proporsi Menu' : 'Pie Chart: Proporsi Kategori Menu'}
          subtitle={isBentoAdmin ? `${metrics.paidCount} pesanan lunas` : `Kontribusi omzet per lini produk (${metrics.paidCount} pesanan lunas).`}
        >
          {pieSlices.length === 0 ? (
            <EmptyState
              title="Belum ada transaksi lunas"
              description="Proporsi pie chart akan muncul setelah ada pesanan berstatus Lunas."
            />
          ) : (
            <div className="stack-md">
              <div className="cv-pie-layout">
                <svg
                  className="cb-pie-svg"
                  viewBox="0 0 180 180"
                  role="img"
                  aria-label="Pie Chart proporsi pendapatan per kategori produk"
                  style={{ width: 148, height: 148, display: 'block', marginInline: 'auto', overflow: 'visible' }}
                >
                  {pieSlices.map((sl) => {
                    const isActive = hoveredCat === sl.id;
                    const isDimmed = Boolean(hoveredCat) && hoveredCat !== sl.id;
                    const sliceClass = `cv-pie-slice ${isActive ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''}`.trim();
                    return sl.isFullCircle ? (
                      <circle
                        key={sl.id}
                        cx="90"
                        cy="90"
                        r="82"
                        fill={sl.color}
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                        className={sliceClass}
                        style={{ transformOrigin: '90px 90px' }}
                        onMouseEnter={() => setHoveredCat(sl.id)}
                        onMouseLeave={() => setHoveredCat(null)}
                      />
                    ) : (
                      <path
                        key={sl.id}
                        d={sl.d}
                        fill={sl.color}
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                        className={sliceClass}
                        style={{ transformOrigin: '90px 90px' }}
                        onMouseEnter={() => setHoveredCat(sl.id)}
                        onMouseLeave={() => setHoveredCat(null)}
                      />
                    );
                  })}
                </svg>

                <div className="stack-sm">
                  {categoryBreakdown.map((cat) => {
                    const share =
                      metrics.totalSalesPaid > 0 ? Math.round((cat.value / metrics.totalSalesPaid) * 100) : 0;
                    const isActive = hoveredCat === cat.id;
                    const isDimmed = Boolean(hoveredCat) && hoveredCat !== cat.id;
                    return (
                      <div
                        key={cat.id}
                        className={`cv-pie-legend-row ${isActive ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''}`.trim()}
                        onMouseEnter={() => setHoveredCat(cat.id)}
                        onMouseLeave={() => setHoveredCat(null)}
                      >
                        <span className="cv-pie-swatch" style={{ background: cat.color }} aria-hidden="true" />
                        <div>
                          <strong style={{ display: 'block', fontSize: 13 }}>
                            {cat.label} · {share}%
                          </strong>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {formatRupiah(cat.value)} ({cat.count} order)
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div
                style={{
                  background: 'var(--bg-subtle)',
                  borderRadius: 8,
                  padding: '9px 12px',
                  fontSize: 12,
                  color: 'var(--cocoa-soft)',
                  fontWeight: 600,
                }}
              >
                Komponen Tagihan: Dasar {componentShare.base}% · Desain {componentShare.design}% · Add-On{' '}
                {componentShare.addons}% · Kirim {componentShare.delivery}%
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Segmented Progressive Disclosure in Bento Minimalist Mode */}
      {isBentoAdmin && (
        <div className="cb-segmented-wrap">
          <SegmentedControl
            ariaLabel="Detail keuangan"
            value={detailTab}
            onChange={setDetailTab}
            options={[
              { id: 'qris', label: `Verifikasi QRIS (${waitingQrisOrders.length})` },
              { id: 'cashflow', label: `Buku Arus Kas (${cashflowRows.length})` },
              { id: 'breakdown', label: 'Rincian Tagihan' },
            ]}
          />
        </div>
      )}

      {/* Antrean Verifikasi QRIS + Kapasitas & Stok */}
      {(!isBentoAdmin || detailTab === 'qris') && (
        <div key="tab-qris" className={`${isBentoAdmin ? 'cb-admin-grid cb-tab-panel' : 'grid-2'}`} style={{ alignItems: 'start' }}>
          <Card
            className={isBentoAdmin ? 'cb-admin-span-7' : ''}
            title={isBentoAdmin ? 'Antrean QRIS' : 'Antrean Verifikasi QRIS Cepat'}
            subtitle={isBentoAdmin ? 'Verifikasi mutasi masuk 1 klik' : 'Cocokkan mutasi masuk dan tandai Lunas agar pesanan masuk jadwal produksi.'}
            action={<Badge tone={waitingQrisOrders.length > 0 ? 'warning' : 'success'}>{waitingQrisOrders.length} menunggu</Badge>}
          >
          {waitingQrisOrders.length === 0 ? (
            <EmptyState
              title="Semua bukti QRIS sudah terverifikasi"
              description="Tidak ada pembayaran yang menunggu pemeriksaan saat ini."
            />
          ) : (
            <div className="stack-sm">
              {waitingQrisOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="row-between"
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-soft)',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: 13.5, display: 'block' }}>
                      {ord.orderCode} · {ord.customerName}
                    </strong>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {ord.items?.[0]?.name || 'Custom Cake'} · {formatDateId(ord.deliveryDate)}
                    </span>
                  </div>
                  <div className="row-gap">
                    <strong style={{ color: 'var(--primary)', fontSize: 14 }}>
                      {formatRupiah(ord.pricing?.total)}
                    </strong>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        verifyOrderPayment(ord.id);
                        setNotice(`Pesanan ${ord.orderCode} ditandai Lunas dan masuk perhitungan keuangan.`);
                      }}
                    >
                      <Check size={14} aria-hidden="true" />
                      <span>Verifikasi Lunas</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card
          className={isBentoAdmin ? 'cb-admin-span-5' : ''}
          title={isBentoAdmin ? 'Kapasitas & Stok' : 'Kapasitas Dapur & Stok Bahan'}
          subtitle={isBentoAdmin ? 'Beban hari ini & bahan menipis' : 'Ringkasan beban jadwal hari ini dan bahan baku menipis.'}
        >
          <div className="stack-md">
            <div style={{ background: 'var(--bg-subtle)', borderRadius: 10, padding: '10px 14px' }}>
              <div className="row-between" style={{ fontSize: 13, fontWeight: 700 }}>
                <span>Beban Jadwal Hari Ini</span>
                <span>
                  {todayLoad.orderCount} / {todayLoad.maxOrders} Order · {todayLoad.totalHours} / {todayLoad.maxHours} Jam
                </span>
              </div>
              <div style={{ height: 6, background: 'var(--border-soft)', borderRadius: 4, marginTop: 8, overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${Math.min(100, Math.round((todayLoad.orderCount / Math.max(1, todayLoad.maxOrders)) * 100))}%`,
                    background: 'var(--primary)',
                  }}
                />
              </div>
            </div>

            {lowStockItems.length === 0 ? (
              <div style={{ fontSize: 13, color: 'var(--success-text)', fontWeight: 600 }}>
                Seluruh bahan baku di atas batas minimum.
              </div>
            ) : (
              <div className="stack-sm">
                <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--danger-text)' }}>
                  Stok Menipis ({lowStockItems.length} bahan)
                </div>
                {lowStockItems.map((item) => (
                  <div
                    key={item.id}
                    className="row-between"
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      background: 'var(--danger-bg)',
                      color: 'var(--danger-text)',
                      fontSize: 12.5,
                    }}
                  >
                    <span>{item.name}</span>
                    <strong>
                      Sisa {item.currentStock} {item.unit} (Min. {item.minThreshold})
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
      )}

      {(!isBentoAdmin || detailTab === 'breakdown') && (
        <div key="tab-breakdown" className={isBentoAdmin ? 'cb-tab-panel' : undefined}>
          <PriceBreakdownTable orders={orders} />
        </div>
      )}
      {(!isBentoAdmin || detailTab === 'cashflow') && (
        <div key="tab-cashflow" className={isBentoAdmin ? 'cb-tab-panel' : undefined}>
          <CashflowTable rows={cashflowRows} />
        </div>
      )}
    </div>
  );
}

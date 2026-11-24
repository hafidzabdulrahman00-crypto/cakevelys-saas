import React, { useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { AlertBanner, Badge, PageHeader } from '../../components/ui';
import CashflowTable from './components/CashflowTable';
import PriceBreakdownTable from './components/PriceBreakdownTable';
import SummaryCards from './components/SummaryCards';
import { buildCashflowRows } from './utils';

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
        title="Ringkasan Penjualan & Keuangan Otomatis"
        subtitle={`Menggantikan perhitungan manual Google Sheets untuk ${currentTenant.name}.`}
        module="ERP Keuangan • Anggota 4"
        actions={<Badge tone="primary">ERP • SCM • CRM</Badge>}
      />

      <AlertBanner
        tone="info"
        title="Sumber data otomatis"
        description="Penjualan diambil dari pesanan lunas Order Admin, belanja bahan dari nota SCM berstatus Diterima, kompensasi dari komplain CRM refund_20, dan overhead dari pengaturan toko. Tidak ada input manual Google Sheets."
      />

      <SummaryCards summary={summary} />
      <PriceBreakdownTable orders={orders} />
      <CashflowTable rows={cashflowRows} />
    </div>
  );
}

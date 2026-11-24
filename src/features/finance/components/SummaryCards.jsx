import React from 'react';
import { Activity, Coins, Receipt, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { AlertBanner, StatCard, formatRupiah } from '../../../components/ui';

export default function SummaryCards({ summary }) {
  const net = Number(summary.estimatedNetCashflow) || 0;

  return (
    <div className="stack-md">
      <div className="grid-3">
        <StatCard
          label="Penjualan Selesai"
          value={formatRupiah(summary.totalSalesCompleted)}
          hint={`${summary.completedOrderCount} pesanan selesai`}
          icon={<TrendingUp size={17} />}
        />
        <StatCard
          label="Rata-rata Order (AOV)"
          value={formatRupiah(summary.averageOrderValue)}
          hint="Dari pesanan selesai"
          icon={<Activity size={17} />}
        />
        <StatCard
          label="Total Belanja Bahan"
          value={formatRupiah(summary.totalMaterialExpense)}
          hint="Nota SCM berstatus Diterima"
          icon={<Receipt size={17} />}
        />
        <StatCard
          label="Kompensasi Komplain"
          value={formatRupiah(summary.totalComplaintCompensation)}
          hint="Refund 20% dari CRM"
          icon={<TrendingDown size={17} />}
        />
        <StatCard
          label="Estimasi Overhead"
          value={formatRupiah(summary.overheadEstimate)}
          hint="Listrik, air & operasional"
          icon={<Coins size={17} />}
        />
        <StatCard
          label="Estimasi Arus Kas Bersih"
          value={formatRupiah(net)}
          hint="Penjualan − bahan − kompensasi − overhead"
          icon={<Wallet size={17} />}
        />
      </div>

      <AlertBanner
        tone={net >= 0 ? 'success' : 'danger'}
        title={net >= 0 ? 'Estimasi arus kas positif' : 'Estimasi arus kas negatif'}
        description={`Total penjualan lunas ${formatRupiah(summary.totalSalesPaid)} menjadi dasar arus kas masuk. Angka bersih di atas sudah mengurangi belanja bahan, kompensasi komplain, dan estimasi overhead bulanan.`}
      />
    </div>
  );
}

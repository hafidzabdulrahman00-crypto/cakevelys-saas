export function buildCashflowRows({ orders = [], purchases = [], complaints = [] }) {
  const inflows = orders
    .filter((order) => order.paymentStatus === 'paid')
    .map((order) => ({
      id: `in-${order.id}`,
      date: order.deliveryDate || '',
      type: 'in',
      source: 'Penjualan',
      label: `${order.orderCode} — ${order.customerName}`,
      detail: order.orderStatus === 'completed' ? 'Pesanan selesai' : 'Pesanan lunas',
      amount: Number(order.pricing?.total) || 0,
    }));

  const purchaseOutflows = purchases
    .filter((purchase) => purchase.status === 'received')
    .map((purchase) => ({
      id: `out-${purchase.id}`,
      date: purchase.date || '',
      type: 'out',
      source: 'SCM',
      label: `${purchase.receiptNumber || purchase.id} — ${purchase.supplierName || '-'}`,
      detail: `${(purchase.items || []).length} jenis bahan diterima`,
      amount: Number(purchase.totalCost) || 0,
    }));

  const complaintOutflows = complaints
    .filter((complaint) => complaint.resolutionType === 'refund_20')
    .map((complaint) => ({
      id: `out-${complaint.id}`,
      date: complaint.createdAt || '',
      type: 'out',
      source: 'CRM',
      label: `Kompensasi ${complaint.orderCode || complaint.orderId}`,
      detail: complaint.category || 'Kesalahan produksi',
      amount: Number(complaint.compensationAmount) || 0,
    }));

  const ascending = [...inflows, ...purchaseOutflows, ...complaintOutflows].sort((a, b) =>
    String(a.date).localeCompare(String(b.date))
  );

  let running = 0;
  return ascending
    .map((row) => {
      running += row.type === 'in' ? row.amount : -row.amount;
      return { ...row, balance: running };
    })
    .reverse();
}

export function sumCashflow(rows = [], type) {
  return rows
    .filter((row) => row.type === type)
    .reduce((sum, row) => sum + row.amount, 0);
}

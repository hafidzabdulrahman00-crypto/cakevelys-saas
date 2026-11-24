export function getCustomerStats(customerId, orders = []) {
  const ownOrders = orders.filter((order) => order.customerId === customerId);
  const paidOrders = ownOrders.filter((order) => order.paymentStatus === 'paid');
  const totalSpending = paidOrders.reduce((sum, order) => sum + (Number(order.pricing?.total) || 0), 0);
  const lastOrder = [...ownOrders].sort((a, b) => String(b.deliveryDate || '').localeCompare(String(a.deliveryDate || '')))[0];

  return {
    orderCount: ownOrders.length,
    paidCount: paidOrders.length,
    totalSpending,
    lastOrderDate: lastOrder?.deliveryDate || '',
    lastOrderCode: lastOrder?.orderCode || '',
  };
}

/**
 * Kompensasi Refund 20% dihitung dari harga produk + biaya desain.
 * Biaya kirim & add-on tidak termasuk, mengikuti data contoh StoreContext.
 */
export function calculateRefund20(order) {
  const productAndDesign =
    (Number(order?.pricing?.basePrice) || 0) + (Number(order?.pricing?.designFee) || 0);
  return Math.round(productAndDesign * 0.2);
}

export function resolutionLabel(type) {
  if (type === 'remake') return 'Buat Ulang / Ganti Produk';
  if (type === 'refund_20') return 'Refund 20%';
  return type || '-';
}

import { formatDateId, formatRupiah } from '../components/ui';

export function normalizeWaPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppUrl(tenantPhone, message) {
  const digits = normalizeWaPhone(tenantPhone);
  const encoded = encodeURIComponent(String(message || ''));
  if (digits.length >= 9) {
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

export function buildOrderConfirmationWaMessage({ order, tenant, customerPhone = '', proofNote = '' }) {
  if (!order) return '';
  const items = Array.isArray(order.items) && order.items.length > 0 ? order.items : [{}];
  const cleanPhone = String(customerPhone || order.customerPhone || '').trim();
  const cleanProof = String(proofNote || '').trim();
  const discountAmount = Number(order.pricing?.discountAmount) || 0;
  const voucherCode = order.pricing?.voucherCode || '';

  const itemLines =
    items.length === 1
      ? (() => {
          const item = items[0];
          const variantParts = [item.flavor, item.shape, item.size].filter(Boolean);
          const variantText = variantParts.length > 0 ? ` (${variantParts.join(', ')})` : '';
          const qtyPrefix = Number(item.qty) > 1 ? `${item.qty}x ` : '';
          return [
            `- Produk: ${qtyPrefix}${item.name || 'Custom Cake'}${variantText}`,
            `- Tulisan di Kue: ${item.inscription || item.cakeText || '-'}`,
          ];
        })()
      : [
          `- Daftar Pesanan (${items.length} item):`,
          ...items.map((item, idx) => {
            const qty = Number(item.qty) || 1;
            const variantParts = [item.flavor, item.shape, item.size].filter(Boolean).join(', ');
            const textNote = item.inscription || item.cakeText ? ` | Tulisan: "${item.inscription || item.cakeText}"` : '';
            return `  ${idx + 1}. ${qty}x ${item.name || 'Custom Cake'}${variantParts ? ` (${variantParts})` : ''}${textNote}`;
          }),
        ];

  const lines = [
    `Halo Admin ${tenant?.name || 'Cakevelys'}, saya sudah melakukan pemesanan dan mengunggah bukti pembayaran QRIS di website. Berikut detail pesanan saya:`,
    '',
    `- Kode Pesanan: ${order.orderCode}`,
    `- Nama Pemesan: ${order.customerName}`,
    ...(cleanPhone && cleanPhone !== '-' ? [`- Nomor WhatsApp: ${cleanPhone}`] : []),
    ...itemLines,
    `- Jadwal Ambil/Kirim: ${formatDateId(order.deliveryDate)} (${order.deliveryTime || '13:00'} WIB)`,
    `- Metode: ${order.deliveryMethod || 'Self Pick-up'}`,
    ...(order.deliveryAddress ? [`- Alamat Kirim: ${order.deliveryAddress}`] : []),
    ...(discountAmount > 0 ? [`- Diskon Voucher (${voucherCode || 'PROMO'}): -${formatRupiah(discountAmount)}`] : []),
    `- Total Pembayaran QRIS Pas: ${formatRupiah(order.pricing?.total)}`,
    `- Bukti Transfer: ${cleanProof || 'Bukti transfer sudah diunggah di website'}`,
    '',
    'Mohon dibantu verifikasi pembayaran pesanan saya ya Kak. Terima kasih!',
  ];

  return lines.join('\n');
}

export function buildComplaintWaMessage({ complaint, order, tenant }) {
  const resolutionText =
    complaint?.resolutionType === 'refund_20'
      ? `Kompensasi 20% (${formatRupiah(complaint?.compensationAmount)})`
      : 'Buat Ulang / Ganti Produk';

  const lines = [
    `Halo Admin ${tenant?.name || 'Cakevelys'}, saya sudah mengirimkan laporan komplain produksi melalui website dengan rincian:`,
    '',
    `- Kode Pesanan: ${complaint?.orderCode || order?.orderCode || '-'}`,
    `- Nama Pemesan: ${complaint?.customerName || order?.customerName || '-'}`,
    `- Kategori Kendala: ${complaint?.category || '-'}`,
    `- Pilihan Solusi: ${resolutionText}`,
    `- Detail Kendala: ${complaint?.description || '-'}`,
    '',
    'Mohon bantuannya untuk tindak lanjut pesanan tersebut. Terima kasih.',
  ];

  return lines.join('\n');
}

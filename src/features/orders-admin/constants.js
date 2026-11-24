import { ORDER_STATUS_META, PAYMENT_STATUS_META } from '../../components/ui';

export const KITCHEN_STEPS = [
  { key: 'unprocessed', label: 'Belum Diproses', short: 'Diproses', meta: ORDER_STATUS_META.unprocessed },
  { key: 'in_progress', label: 'Sedang Diproses', short: 'Dikerjakan', meta: ORDER_STATUS_META.in_progress },
  { key: 'ready_to_deliver', label: 'Siap Kirim', short: 'Siap Kirim', meta: ORDER_STATUS_META.ready_to_deliver },
  { key: 'completed', label: 'Selesai', short: 'Selesai', meta: ORDER_STATUS_META.completed },
];

export const PAYMENT_FILTERS = [
  { key: 'all', label: 'Semua Pembayaran' },
  { key: 'pending_payment', label: PAYMENT_STATUS_META.pending_payment.label },
  { key: 'waiting_verification', label: PAYMENT_STATUS_META.waiting_verification.label },
  { key: 'paid', label: PAYMENT_STATUS_META.paid.label },
  { key: 'expired', label: PAYMENT_STATUS_META.expired.label },
];

export const ORDER_FILTERS = [
  { key: 'all', label: 'Semua Status Order' },
  ...KITCHEN_STEPS.map((step) => ({ key: step.key, label: step.label })),
];

export const RESCHEDULE_NOTICE_DAYS = 1;

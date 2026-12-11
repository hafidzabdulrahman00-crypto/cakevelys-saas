import React, { useState } from 'react';
import { CalendarDays, Check, ChevronDown, ChevronUp, Clock3, CreditCard, Instagram, MessageSquareWarning, Phone, MapPin, RotateCcw, UserRound, X } from 'lucide-react';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  PAYMENT_STATUS_META,
  ORDER_STATUS_META,
  formatDateId,
  formatRupiah,
} from '../../../components/ui';
import { KITCHEN_STEPS, RESCHEDULE_NOTICE_DAYS } from '../constants';
import { addDays, todayIso } from '../utils';
import { isBentoVariant } from '../../../utils/uiVariant';
import KitchenStatusStepper from './KitchenStatusStepper';
import OrderItems from './OrderItems';
import PaymentProof from './PaymentProof';
import PriceBreakdown from './PriceBreakdown';
import RescheduleDialog from './RescheduleDialog';
import SafeImage from './SafeImage';

function InfoLine({ icon, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13 }}>
      <span style={{ color: 'var(--primary)', display: 'inline-flex' }}>{icon}</span>
      <span>{children}</span>
    </div>
  );
}

export default function OrderCard({
  order,
  customer,
  orderComplaints = [],
  getDailyLoad,
  getOrderEstimatedHours,
  onVerify,
  onExpire,
  onStatusChange,
  onReschedule,
  onOpenCrm,
}) {
  const isBentoAdmin = isBentoVariant();
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [expanded, setExpanded] = useState(!isBentoAdmin && order.paymentStatus === 'waiting_verification');
  const paymentMeta = PAYMENT_STATUS_META[order.paymentStatus] || { label: order.paymentStatus, tone: 'neutral' };
  const statusMeta = ORDER_STATUS_META[order.orderStatus] || { label: order.orderStatus, tone: 'neutral' };
  const openComplaintsCount = orderComplaints.filter((cmp) => cmp.status === 'open').length;
  const today = todayIso();
  const canReschedule =
    order.deliveryDate > addDays(today, RESCHEDULE_NOTICE_DAYS - 1) &&
    order.paymentStatus !== 'expired' &&
    order.orderStatus !== 'completed';

  return (
    <Card
      title={
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span>{order.orderCode}</span>
          <Badge tone={paymentMeta.tone}>{paymentMeta.label}</Badge>
          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
          {openComplaintsCount > 0 ? (
            <Badge tone="danger">{openComplaintsCount} Komplain Terbuka</Badge>
          ) : orderComplaints.length > 0 ? (
            <Badge tone="info">Komplain Selesai</Badge>
          ) : null}
        </span>
      }
      subtitle={
        isBentoAdmin && !expanded
          ? undefined
          : `Dibuat ${order.createdAt || '-'} · ${order.isSameDay ? 'Pesanan Same-Day' : 'Pesanan terjadwal'}`
      }
      action={
        <div className="row-gap">
          {order.isSameDay && <Badge tone="warning">Same-Day</Badge>}
          {isBentoAdmin && !expanded && order.paymentStatus === 'waiting_verification' && (
            <Button size="sm" variant="primary" onClick={() => onVerify(order.id)}>
              <Check size={14} /> Verifikasi Lunas
            </Button>
          )}
          {(!isBentoAdmin || expanded) && order.paymentStatus === 'paid' && onOpenCrm && (
            <Button
              size="sm"
              variant={openComplaintsCount > 0 ? 'danger' : 'secondary'}
              onClick={() => onOpenCrm(order, orderComplaints.length === 0)}
            >
              <MessageSquareWarning size={14} />{' '}
              {orderComplaints.length > 0 ? `Lihat Komplain (${orderComplaints.length})` : 'Catat Komplain'}
            </Button>
          )}
          {(!isBentoAdmin || expanded) && (
            <Button size="sm" variant="secondary" onClick={() => setRescheduleOpen(true)} disabled={!canReschedule}>
              <RotateCcw size={14} /> Reschedule
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => setExpanded((value) => !value)}>
            {expanded ? <><ChevronUp size={14} /> Tutup</> : <><ChevronDown size={14} /> Detail</>}
          </Button>
        </div>
      }
    >
      <div className="row-between" style={{ gap: 12, flexWrap: 'wrap', padding: '2px 0 4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Pemesan</div>
            <strong style={{ fontSize: 14 }}>{order.customerName}</strong>
          </div>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Jadwal</div>
            <strong style={{ fontSize: 13 }}>{formatDateId(order.deliveryDate)} · {order.deliveryTime || '13:00'} WIB</strong>
          </div>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total</div>
            <strong style={{ fontSize: 14 }}>{formatRupiah(order.pricing?.total)}</strong>
          </div>
        </div>
        {order.deliveryAddress && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Alamat: {order.deliveryAddress}</span>}
      </div>
      {expanded && <div className="grid-2 cb-expand-panel">
        <div className="stack-md">
          <div
            style={{
              border: '1px solid var(--border-soft)',
              borderRadius: 'var(--radius-sm)',
              padding: 12,
              background: 'var(--bg-canvas)',
            }}
          >
            <h3 style={{ fontSize: 13, marginBottom: 8 }}>Data Pemesan</h3>
            <div className="stack-sm">
              <InfoLine icon={<UserRound size={15} />}>
                <strong>{order.customerName}</strong>
              </InfoLine>
              <InfoLine icon={<Instagram size={15} />}>{order.customerInstagram || customer?.instagramHandle || '-'}</InfoLine>
              <InfoLine icon={<Phone size={15} />}>{customer?.phone || '-'}</InfoLine>
              <InfoLine icon={<CalendarDays size={15} />}>
                {formatDateId(order.deliveryDate)} · {order.deliveryTime || '13:00'} WIB
              </InfoLine>
              {order.deliveryAddress && (
                <InfoLine icon={<MapPin size={15} />}>
                  <span><strong>Alamat kirim:</strong> {order.deliveryAddress}</span>
                </InfoLine>
              )}
            </div>
            {customer?.notes && (
              <p style={{ marginTop: 10, fontSize: 12, color: 'var(--cocoa-soft)' }}>
                <strong>Catatan pelanggan:</strong> {customer.notes}
              </p>
            )}
            {(order.rescheduleHistory || []).length > 0 && (
              <p style={{ marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>
                Riwayat reschedule: {order.rescheduleHistory.length} kali · terakhir{' '}
                {formatDateId(order.rescheduleHistory[order.rescheduleHistory.length - 1].toDate)}
              </p>
            )}
          </div>

          <div>
            <h3 style={{ fontSize: 13, marginBottom: 8 }}>Rincian Produk & Varian</h3>
            <OrderItems items={order.items} getOrderEstimatedHours={getOrderEstimatedHours} />
          </div>

          <div>
            <h3 style={{ fontSize: 13, marginBottom: 8 }}>Foto Referensi Desain</h3>
            <SafeImage src={order.referenceImageUrl} alt={`Referensi desain ${order.orderCode}`} height={170} />
          </div>
        </div>

        <div className="stack-md">
          <div>
            <h3 style={{ fontSize: 13, marginBottom: 8 }}>Rincian Biaya (4 Komponen)</h3>
            <PriceBreakdown pricing={order.pricing} />
          </div>

          <div
            style={{
              border: '1px solid var(--border-soft)',
              borderRadius: 'var(--radius-sm)',
              padding: 12,
            }}
          >
            <PaymentProof order={order} />
          </div>

          <div
            style={{
              border: '1px solid var(--border-soft)',
              borderRadius: 'var(--radius-sm)',
              padding: 12,
            }}
          >
            <h3 style={{ fontSize: 13, marginBottom: 10 }}>Verifikasi Pembayaran QRIS</h3>
            {order.paymentStatus === 'waiting_verification' ? (
              <div className="stack-sm">
                <AlertBanner
                  tone="info"
                  title="Bukti bayar menunggu pengecekan"
                  description="Periksa bukti transfer, lalu gunakan tombol Verifikasi Lunas di bawah (1 klik)."
                />
                <div className="row-gap">
                  <Button size="sm" variant="primary" onClick={() => onVerify(order.id)}>
                    <Check size={14} /> Verifikasi Lunas
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => onExpire(order.id)}>
                    <X size={14} /> Tandai Kedaluwarsa
                  </Button>
                </div>
              </div>
            ) : order.paymentStatus === 'pending_payment' ? (
              <div className="stack-sm">
                <AlertBanner
                  tone="warning"
                  title="Belum melakukan pembayaran penuh"
                  description={`Batas bayar: ${order.paymentDeadline || '-'}. Pesanan belum diproses sebelum lunas.`}
                />
                <Button size="sm" variant="danger" onClick={() => onExpire(order.id)}>
                  <Clock3 size={14} /> Tandai Kedaluwarsa
                </Button>
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 13,
                  color: order.paymentStatus === 'paid' ? 'var(--success-text)' : 'var(--danger-text)',
                }}
              >
                {order.paymentStatus === 'paid' ? <Check size={16} /> : <X size={16} />}
                <span>
                  {order.paymentStatus === 'paid'
                    ? `Pembayaran lunas${order.verifiedAt ? ` · ${order.verifiedAt}` : ''}`
                    : 'Pesanan kedaluwarsa (bukan pembatalan/refund)'}
                </span>
              </div>
            )}
          </div>

          <div
            style={{
              border: '1px solid var(--border-soft)',
              borderRadius: 'var(--radius-sm)',
              padding: 12,
            }}
          >
            <KitchenStatusStepper order={order} onUpdate={onStatusChange} />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 12,
              color: 'var(--text-muted)',
            }}
          >
            <CreditCard size={14} />
            <span>
              Status dapur urut: {KITCHEN_STEPS.map((step) => step.short).join(' → ')}. Reschedule maksimal H-1.
            </span>
          </div>
        </div>
      </div>}

      <RescheduleDialog
        open={rescheduleOpen}
        order={order}
        getDailyLoad={getDailyLoad}
        onClose={() => setRescheduleOpen(false)}
        onSubmit={(orderId, newDate, reason) => {
          onReschedule(orderId, newDate, reason);
          setRescheduleOpen(false);
        }}
      />
    </Card>
  );
}

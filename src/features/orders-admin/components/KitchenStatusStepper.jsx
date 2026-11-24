import React from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import { AlertBanner, Badge, Button } from '../../../components/ui';
import { KITCHEN_STEPS } from '../constants';

export default function KitchenStatusStepper({ order, onUpdate }) {
  const currentIndex = KITCHEN_STEPS.findIndex((step) => step.key === order.orderStatus);
  const currentStep = KITCHEN_STEPS[currentIndex] || KITCHEN_STEPS[0];
  const isPaid = order.paymentStatus === 'paid';
  const canAdvance = isPaid && currentIndex >= 0 && currentIndex < KITCHEN_STEPS.length - 1;
  const nextStep = canAdvance ? KITCHEN_STEPS[currentIndex + 1] : null;

  const handleSelect = (event) => {
    const key = event.target.value;
    if (key !== order.orderStatus) onUpdate(order.id, key);
  };

  return (
    <div className="stack-sm">
      <div className="row-between">
        <span style={{ fontSize: 13, fontWeight: 700 }}>Status Pengerjaan Dapur</span>
        <Badge tone={isPaid ? currentStep.meta.tone : 'neutral'}>{currentStep.label}</Badge>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 6,
        }}
      >
        {KITCHEN_STEPS.map((step, index) => {
          const isDone = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isNext = index === currentIndex + 1 && canAdvance;

          return (
            <button
              key={step.key}
              type="button"
              disabled={!isNext}
              onClick={() => onUpdate(order.id, step.key)}
              title={isNext ? `Lanjutkan ke ${step.label}` : step.label}
              style={{
                border: `1px solid ${isCurrent ? 'var(--primary)' : 'var(--border-soft)'}`,
                borderRadius: 'var(--radius-sm)',
                padding: '8px 4px',
                background: isCurrent
                  ? 'var(--primary-soft)'
                  : isDone
                    ? 'var(--success-bg)'
                    : 'var(--bg-canvas)',
                color: isCurrent
                  ? 'var(--primary)'
                  : isDone
                    ? 'var(--success-text)'
                    : 'var(--text-muted)',
                cursor: isNext ? 'pointer' : 'default',
                fontSize: 11,
                fontWeight: 700,
                opacity: !isPaid && !isCurrent ? 0.55 : 1,
              }}
            >
              <span style={{ display: 'block', fontSize: 10, marginBottom: 2 }}>
                {isDone ? '✓' : `0${index + 1}`}
              </span>
              {step.short}
            </button>
          );
        })}
      </div>

      <div className="row-gap">
        <div className="field" style={{ flex: 1, minWidth: 180 }}>
          <label style={{ fontSize: 12 }}>Ubah status ke</label>
          <select
            className="select"
            value={order.orderStatus}
            onChange={handleSelect}
            disabled={!canAdvance}
            aria-label={`Ubah status ${order.orderCode}`}
          >
            {KITCHEN_STEPS.map((step, index) => (
              <option
                key={step.key}
                value={step.key}
                disabled={!isPaid || (index !== currentIndex && index !== currentIndex + 1)}
              >
                {step.label}
              </option>
            ))}
          </select>
        </div>

        {nextStep && (
          <Button size="sm" onClick={() => onUpdate(order.id, nextStep.key)} style={{ marginTop: 18 }}>
            <ArrowRight size={14} /> {nextStep.short}
          </Button>
        )}
      </div>

      {!isPaid && (
        <AlertBanner
          tone="info"
          title="Menunggu verifikasi pembayaran"
          description="Status dapur hanya bisa diubah setelah pembayaran dinyatakan Lunas (Full Payment)."
        />
      )}

      {isPaid && !canAdvance && (
        <p style={{ fontSize: 12, color: 'var(--success-text)' }}>
          <Lock size={12} style={{ verticalAlign: -2, marginRight: 4 }} />
          Pesanan telah mencapai tahap akhir.
        </p>
      )}
    </div>
  );
}

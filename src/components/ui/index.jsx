import React from 'react';
import { AlertCircle, Check, Clock3, Info } from 'lucide-react';
import AnimatedNumber from '../AnimatedNumber';

export function formatRupiah(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDateId(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function ModuleTag({ children }) {
  return <span className="module-tag">{children}</span>;
}

const BADGE_ICON_MAP = {
  success: Check,
  warning: Clock3,
  danger: AlertCircle,
  info: Info,
};

export function Badge({ tone = 'neutral', children }) {
  const Icon = BADGE_ICON_MAP[tone];
  return (
    <span className={`badge badge-${tone}`}>
      {Icon && <Icon size={12} aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}

export function Button({ variant = 'primary', size = 'md', className = '', type = 'button', ...props }) {
  const sizeClass = size === 'sm' ? 'btn-sm' : '';
  return <button type={type} className={`btn btn-${variant} ${sizeClass} ${className}`.trim()} {...props} />;
}

export function Card({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={`card ${className}`.trim()}>
      {(title || subtitle || action) && (
        <div className="card-header">
          <div>
            {title && <h2 className="card-title">{title}</h2>}
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ label, value, hint, icon, module }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        {icon ? <div className="stat-icon">{icon}</div> : module ? <ModuleTag>{module}</ModuleTag> : null}
      </div>
      <div className="stat-value">
        {typeof value === 'number' ? <AnimatedNumber value={value} /> : value}
      </div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
  );
}

export function AlertBanner({ tone = 'info', title, description, action }) {
  return (
    <div className={`alert alert-${tone}`}>
      <div>
        {title && <div className="alert-title">{title}</div>}
        {description && <div>{description}</div>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function PageHeader({ title, subtitle, module, actions }) {
  return (
    <header className="page-header">
      <div>
        <div className="page-header-title-row">
          <h1>{title}</h1>
          {module && <ModuleTag>{module}</ModuleTag>}
        </div>
        {subtitle && <p className="page-header-sub">{subtitle}</p>}
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </header>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      {description && <p style={{ marginTop: 6, fontSize: 13 }}>{description}</p>}
      {action && <div style={{ marginTop: 14 }}>{action}</div>}
    </div>
  );
}

export const PAYMENT_STATUS_META = {
  pending_payment: { label: 'Menunggu Bayar', tone: 'warning' },
  waiting_verification: { label: 'Menunggu Verifikasi', tone: 'info' },
  paid: { label: 'Lunas', tone: 'success' },
  expired: { label: 'Kedaluwarsa', tone: 'danger' },
};

export const ORDER_STATUS_META = {
  unprocessed: { label: 'Belum Diproses', tone: 'neutral' },
  in_progress: { label: 'Sedang Diproses', tone: 'info' },
  ready_to_deliver: { label: 'Siap Kirim', tone: 'warning' },
  completed: { label: 'Selesai', tone: 'success' },
};

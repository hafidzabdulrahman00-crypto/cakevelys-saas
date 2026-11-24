export function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isLowStock(item) {
  return Number(item?.currentStock) <= Number(item?.minThreshold);
}

export function channelMeta(channel) {
  if (channel === 'online') {
    return { label: 'Online', tone: 'info', note: 'Estimasi kirim 3–4 hari' };
  }
  return { label: 'Offline', tone: 'success', note: 'Beli langsung / datang ke toko' };
}

export function supplierRoleMeta(isBackup) {
  return isBackup
    ? { label: 'Cadangan / Backup', tone: 'warning' }
    : { label: 'Utama', tone: 'primary' };
}

export function normalizeLeadTime(channel, value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return channel === 'online' ? 3 : 0;
  return Math.round(parsed);
}

export function leadTimeLabel(supplier) {
  if (!supplier) return '-';
  const days = Number(supplier.leadTimeDays) || 0;
  if (supplier.channel === 'online') return days ? `${days} hari kirim` : '3–4 hari kirim';
  return days > 0 ? `${days} hari` : 'Langsung';
}

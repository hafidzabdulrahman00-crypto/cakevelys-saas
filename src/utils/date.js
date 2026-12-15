/**
 * Helper tanggal lokal (WIB / timezone perangkat) agar tidak mundur 1 hari
 * antara pukul 00:00 sampai 06:59 WIB seperti saat memakai toISOString().
 */
export function toLocalIsoDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayLocalIso() {
  return toLocalIsoDate(new Date());
}

export function offsetLocalIso(days = 0) {
  const date = new Date();
  date.setDate(date.getDate() + Number(days || 0));
  return toLocalIsoDate(date);
}

/**
 * Parsing timestamp pesanan secara aman untuk pengurutan kronologis.
 * Mendukung ISO-8601 (`2026-12-15T13:45:00.000Z`), SQLite (`2026-12-15 13:45`),
 * serta fallback `deliveryDate` (`YYYY-MM-DD`) tanpa menghasilkan NaN.
 */
export function parseOrderTimestamp(order) {
  if (!order) return 0;
  const candidates = [order.createdAt, order.created_at, order.deliveryDate];
  for (const raw of candidates) {
    if (!raw) continue;
    const str = String(raw).trim();
    if (!str) continue;
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(str)
      ? `${str}T00:00:00`
      : /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(str)
        ? str.replace(' ', 'T')
        : str;
    const ms = Date.parse(normalized);
    if (!Number.isNaN(ms)) return ms;
  }
  return 0;
}

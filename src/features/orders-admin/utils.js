export function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayIso() {
  return toIsoDate(new Date());
}

export function addDays(dateStr, amount) {
  const base = dateStr ? new Date(`${dateStr}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return todayIso();
  base.setDate(base.getDate() + amount);
  return toIsoDate(base);
}

export function tomorrowIso() {
  return addDays(todayIso(), 1);
}

export function isRescheduleDateAllowed(dateStr) {
  return Boolean(dateStr) && dateStr >= tomorrowIso();
}

export function isImageSource(value) {
  return /^(data:image\/(jpeg|jpg|png|webp|gif);base64,|https?:\/\/|\/images\/|blob:)/i.test(String(value || ''));
}

export function getInitials(name = '') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || '?';
}

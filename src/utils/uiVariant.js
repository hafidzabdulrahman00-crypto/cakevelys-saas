export function isBentoVariant() {
  if (typeof window !== 'undefined') {
    const q = new URLSearchParams(window.location.search).get('variant');
    if (q === 'editorial') return false;
    if (q === 'bento') return true;
  }
  return import.meta.env.VITE_UI_VARIANT !== 'editorial';
}

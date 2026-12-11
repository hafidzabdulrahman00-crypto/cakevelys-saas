export const VENDOR_SESSION_KEY = 'cakevelys_vendor_session_v1';

// Precomputed salted SHA-256 hashes (only used if running completely offline without Cloudflare Worker)
export const DEFAULT_OWNER_AUTH_HASH =
  'cv256_3cdc3b16e6f5fad42dbf2935b6a55b159bf933476bac93999d0744457546db7f';
export const DEFAULT_NAMIRA_PASS_HASH =
  'cv256_45c5460b161da0e1199bd56460b72f4385ffa4a6ff730fb6cd6a73fe8b20a054';
export const DEFAULT_DAPUR_PASS_HASH =
  'cv256_39d4546bab08b32c7b2283e5ed0bb26fb0a4937c39aabbafdcd2f852fc25f07c';

export function hashVendorSecret(plain) {
  const input = `cv_vendor_2026::${String(plain || '')}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= ch + (i + 1) * 31;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return `vhash_${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

export async function sha256VendorSecret(plain) {
  const raw = `cv_sec_2026_v2::${String(plain || '')}`;
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const bytes = new TextEncoder().encode(raw);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return `cv256_${hex}`;
  }
  return hashVendorSecret(plain);
}

export async function verifyLocalSecretHash(plain, storedHash) {
  const target = String(storedHash || '').trim();
  if (!target) return false;
  if (target.startsWith('cv256_')) {
    const computed = await sha256VendorSecret(plain);
    return computed === target;
  }
  if (target.startsWith('vhash_')) {
    return hashVendorSecret(plain) === target;
  }
  return false;
}

export function createDefaultVouchers() {
  return [
    {
      id: 'vch-cakevelys10',
      code: 'CAKEVELYS10',
      percent: 10,
      maxQuota: 25,
      usedCount: 0,
      active: true,
      label: 'Diskon 10% subtotal produk',
    },
    {
      id: 'vch-hemat15',
      code: 'HEMAT15',
      percent: 15,
      maxQuota: 10,
      usedCount: 0,
      active: false,
      label: 'Promo spesial akhir pekan 15%',
    },
  ];
}

export function createDefaultVendorAccounts() {
  return [
    {
      id: 'vacc-namira',
      username: 'namira@cakevelys.id',
      alias: 'cakevelys',
      displayName: 'Kak Namira',
      role: 'owner',
      active: true,
      passwordHash: DEFAULT_NAMIRA_PASS_HASH,
    },
    {
      id: 'vacc-dapur',
      username: 'dapur@cakevelys.id',
      alias: 'admindapur',
      displayName: 'Admin Dapur',
      role: 'admin',
      active: true,
      passwordHash: DEFAULT_DAPUR_PASS_HASH,
    },
  ];
}

export async function verifyVendorLoginLocal(tenant, identifier, plainPassword) {
  if (!tenant) {
    return { ok: false, error: 'Toko vendor tidak ditemukan.' };
  }
  const idClean = String(identifier || '').trim().toLowerCase();
  const passClean = String(plainPassword || '');
  if (!idClean || !passClean) {
    return { ok: false, error: 'Masukkan username/email dan kata sandi vendor.' };
  }

  const accounts =
    Array.isArray(tenant.vendorAccounts) && tenant.vendorAccounts.length > 0
      ? tenant.vendorAccounts
      : createDefaultVendorAccounts();

  const matched = accounts.find(
    (acc) =>
      String(acc.username || '').trim().toLowerCase() === idClean ||
      (acc.alias && String(acc.alias).trim().toLowerCase() === idClean)
  );

  if (!matched || !(await verifyLocalSecretHash(passClean, matched.passwordHash))) {
    return { ok: false, error: 'Username/email atau kata sandi vendor tidak valid.' };
  }
  if (matched.active === false) {
    return { ok: false, error: 'Akun vendor ini sedang dinonaktifkan oleh pemilik toko.' };
  }

  return {
    ok: true,
    session: {
      token: `local_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
      accountId: matched.id,
      username: matched.username,
      displayName: matched.displayName,
      role: matched.role === 'admin' ? 'admin' : 'owner',
      businessId: tenant.id,
      expiresAt: Date.now() + 12 * 60 * 60 * 1000,
    },
  };
}

export function loadVendorSession() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(VENDOR_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      parsed.token &&
      parsed.accountId &&
      parsed.username &&
      parsed.businessId
    ) {
      if (parsed.expiresAt && Date.now() > Number(parsed.expiresAt)) {
        window.localStorage.removeItem(VENDOR_SESSION_KEY);
        return null;
      }
      return parsed;
    }
    window.localStorage.removeItem(VENDOR_SESSION_KEY);
    return null;
  } catch {
    return null;
  }
}

export function saveVendorSession(session) {
  if (typeof window === 'undefined') return;
  try {
    if (session && session.token) {
      window.localStorage.setItem(VENDOR_SESSION_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(VENDOR_SESSION_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
}

export function clearVendorSession() {
  saveVendorSession(null);
}

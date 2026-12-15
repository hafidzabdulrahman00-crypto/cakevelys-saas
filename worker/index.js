/**
 * Cloudflare Worker API untuk Cakevelys SaaS (Workers + Static Assets + D1)
 * - Seluruh endpoint /api/* membaca & menyimpan data ke Cloudflare D1 (binding: env.DB).
 * - Seluruh query ke tabel bisnis wajib memakai parameterized SQL dengan filter business_id.
 * - Catatan Go-Live: saat login akun resmi diaktifkan, business_id diambil dari sesi login
 *   terverifikasi di sisi server (bukan hanya dari parameter URL/header).
 */

const CAKEVELYS_OFFICIAL_QRIS =
  '00020101021126570011ID.DANA.WWW011893600915319109412102091910941210303UMI51440014ID.CO.QRIS.WWW0215ID10211172406010303UMI5204581353033605802ID5909Cakevelys6013Kota Semarang61055026663042E61';

const DEMO_STATIC_QRIS = CAKEVELYS_OFFICIAL_QRIS;

const CAKEVELYS_PRICELIST_2026 = [
  {
    id: 'cake-10',
    category: 'Cake',
    name: 'Custom Cake · 10 cm',
    tag: 'Bento',
    sizeLabel: '10 cm (Bento)',
    basePrice: 58000,
    needsCar: false,
    consultationOnly: false,
    servingsLabel: '1 - 3 orang',
    minGuests: 1,
    maxGuests: 3,
    imageUrl: '/images/live/cake-10cm.jpeg',
    timeNote: 'Estimasi 3,5 sampai 5 jam',
    description: 'Bento sponge cake lembut ukuran 10 cm dengan pilihan bentuk bulat atau hati. Sudah termasuk pisau kue dan kartu ucapan.',
  },
  {
    id: 'cake-12',
    category: 'Cake',
    name: 'Custom Cake · 12 cm',
    tag: '',
    sizeLabel: '12 cm',
    basePrice: 78000,
    needsCar: false,
    consultationOnly: false,
    servingsLabel: '3 - 5 orang',
    minGuests: 3,
    maxGuests: 5,
    imageUrl: '/images/live/cake-12cm.jpeg',
    timeNote: 'Estimasi 3,5 sampai 5 jam',
    description: 'Custom cake 12 cm dengan pilihan rasa Vanilla, Red Velvet, atau Chocolate Sponge Cake. Sudah termasuk pisau dan kartu ucapan.',
  },
  {
    id: 'cake-14',
    category: 'Cake',
    name: 'Custom Cake · 14 cm',
    tag: 'Karakter',
    sizeLabel: '14 cm',
    basePrice: 110000,
    needsCar: false,
    consultationOnly: false,
    servingsLabel: '5 - 8 orang',
    minGuests: 5,
    maxGuests: 8,
    imageUrl: '/images/live/cake-14cm.jpeg',
    timeNote: 'Estimasi 4 sampai 5,5 jam',
    description: 'Ukuran favorit untuk desain karakter maupun vintage cake. Sudah termasuk pisau kue dan kartu ucapan gratis.',
  },
  {
    id: 'cake-16',
    category: 'Cake',
    name: 'Custom Cake · 16 cm',
    tag: 'Favorit',
    sizeLabel: '16 cm',
    basePrice: 150000,
    needsCar: true,
    consultationOnly: false,
    servingsLabel: '8 - 12 orang',
    minGuests: 8,
    maxGuests: 12,
    imageUrl: '/images/live/cake-16cm.jpeg',
    timeNote: 'Estimasi 4,5 sampai 6 jam',
    description: 'Custom cake 16 cm pilihan favorit perayaan ulang tahun dan keluarga. Disarankan pengiriman mobil atau self pick-up.',
  },
  {
    id: 'cake-18',
    category: 'Cake',
    name: 'Custom Cake · 18 cm',
    tag: '',
    sizeLabel: '18 cm',
    basePrice: 180000,
    needsCar: true,
    consultationOnly: false,
    servingsLabel: '12 - 18 orang',
    minGuests: 12,
    maxGuests: 18,
    imageUrl: '/images/live/cake-18cm.jpeg',
    timeNote: 'Estimasi 5 sampai 6 jam',
    description: 'Custom cake 18 cm untuk momen ramai bersama keluarga atau tim kantor. Disarankan pengiriman mobil atau self pick-up.',
  },
  {
    id: 'cake-custom',
    category: 'Cake',
    name: 'Custom Cake · 20 cm ke atas / Tier',
    tag: 'Konsultasi',
    sizeLabel: '20 cm+ / Tier',
    basePrice: 0,
    priceLabel: 'Harga via konsultasi',
    needsCar: true,
    consultationOnly: true,
    servingsLabel: '20+ orang',
    minGuests: 15,
    maxGuests: 50,
    imageUrl: '/images/live/gallery-lily-princess.jpeg',
    timeNote: 'Estimasi 5 sampai 6+ jam',
    description: 'Ukuran besar dan kue bertingkat (tier) menyesuaikan desain. Konsultasikan langsung agar kami bantu hitung harga pastinya.',
  },
  {
    id: 'cookie-12',
    category: 'Cookies',
    name: 'Custom Cookie · Bento 12 cm',
    tag: 'Bento',
    sizeLabel: 'Bento 12 cm',
    basePrice: 45000,
    needsCar: false,
    consultationOnly: false,
    servingsLabel: '1 - 4 orang',
    minGuests: 1,
    maxGuests: 4,
    imageUrl: '/images/live/cookie-12cm.jpeg',
    timeNote: 'Estimasi 1 sampai 2 jam',
    description: 'Cookie cake tebal dan chewy ukuran bento 12 cm dengan 6 pilihan rasa dan opsi filling. Termasuk pisau dan kartu ucapan.',
  },
  {
    id: 'cookie-18',
    category: 'Cookies',
    name: 'Custom Cookie · Giant 18 cm',
    tag: 'Giant',
    sizeLabel: 'Giant 18 cm',
    basePrice: 78000,
    needsCar: false,
    consultationOnly: false,
    servingsLabel: '5 - 10 orang',
    minGuests: 5,
    maxGuests: 10,
    imageUrl: '/images/live/cookie-18cm.jpeg',
    timeNote: 'Estimasi 1,5 sampai 2 jam',
    description: 'Giant soft cookie cake 18 cm dengan dekorasi buttercream dan tulisan bebas. Tersedia 6 varian rasa.',
  },
  {
    id: 'cookie-custom',
    category: 'Cookies',
    name: 'Custom Cookie · Custom / Jumbo',
    tag: 'Konsultasi',
    sizeLabel: 'Custom / Jumbo',
    basePrice: 0,
    priceLabel: 'Harga via konsultasi',
    needsCar: false,
    consultationOnly: true,
    servingsLabel: '10+ orang',
    minGuests: 10,
    maxGuests: 30,
    imageUrl: '/images/live/gallery-giant-cookie.jpeg',
    timeNote: 'Estimasi 2 jam',
    description: 'Ukuran jumbo atau susun sesuai permintaan khusus. Hubungi admin untuk estimasi harga dan desain terbaik.',
  },
  {
    id: 'mentai-10',
    category: 'Mentai Cake',
    name: 'Mentai Cake · 10 cm',
    tag: '',
    sizeLabel: '10 cm',
    basePrice: 50000,
    chickenExtra: 5000,
    needsCar: false,
    consultationOnly: false,
    servingsLabel: '1 - 3 orang',
    minGuests: 1,
    maxGuests: 3,
    imageUrl: '/images/live/mentai-10cm.jpeg',
    timeNote: 'Estimasi 1 sampai 1,5 jam',
    description: 'Mentai cake gurih dengan topping melimpah. Pilihan Crabstick Rp 50.000 atau Chicken Rp 55.000.',
  },
  {
    id: 'mentai-14',
    category: 'Mentai Cake',
    name: 'Mentai Cake · 14 cm',
    tag: '',
    sizeLabel: '14 cm',
    basePrice: 100000,
    chickenExtra: 10000,
    needsCar: true,
    consultationOnly: false,
    servingsLabel: '4 - 8 orang',
    minGuests: 4,
    maxGuests: 8,
    imageUrl: '/images/live/mentai-14cm.jpeg',
    timeNote: 'Estimasi 1,5 sampai 2 jam',
    description: 'Mentai cake gurih ukuran 14 cm. Pilihan Crabstick Rp 100.000 atau Chicken Rp 110.000. Disarankan self pick-up atau mobil.',
  },
];

const CAKEVELYS_TAGLINE_2026 = 'from our kitchen, to yours · Custom Cake, Custom Cookie & Mentai Cake Banyumanik, Semarang.';

const CAKEVELYS_TERMS_2026 =
  '1. Pemesanan melalui website ini, WhatsApp, atau DM Instagram @cakevelys. Mohon jaga komitmen pemesanan (no hit & run).\n2. Harga produk tertera belum termasuk design fee; biaya desain menyesuaikan tingkat kerumitan (Polos gratis, Minimalis +Rp 10.000, Karakter 2D +Rp 25.000, Full Custom/3D +Rp 50.000).\n3. Seluruh produk dibuat secara handmade sehingga desain dan gambar tidak bisa 100% identik dengan foto referensi.\n4. Pemesanan maksimal H-1 sebelum tanggal acara. Order di hari yang sama (Same-Day) menyesuaikan ketersediaan slot dapur.\n5. Tidak menerima tambahan atau perubahan desain pada hari-H pengerjaan.\n6. Ketahanan produk: Cake bertahan sekitar 5 hari di kulkas, Cookies 2 minggu, dan Mentai Cake 1 hari di suhu ruang atau 2 hari di kulkas.\n7. Cake ukuran 16 cm ke atas serta Mentai Cake 14 cm disarankan menggunakan pengiriman mobil atau self pick-up.\n8. Jika tetap memilih pengiriman motor untuk ukuran besar, kerusakan di luar tanggung jawab kami. Pembayaran lunas tidak dapat dibatalkan maupun dikembalikan.';

const PRODUCT_TIME_ESTIMATES = {
  Cake: { polos: 3.0, sederhana: 3.5, simple: 3.5, minimalis: 4.0, sedang: 4.5, karakter_2d: 5.0, rumit: 6.0, full_3d: 6.0 },
  Cookies: { polos: 1.0, sederhana: 1.0, simple: 1.0, minimalis: 1.25, sedang: 1.5, karakter_2d: 1.75, rumit: 2.0, full_3d: 2.0 },
  'Mentai Cake': { polos: 1.0, sederhana: 1.0, simple: 1.0, minimalis: 1.25, sedang: 1.5, karakter_2d: 1.75, rumit: 2.0, full_3d: 2.0 },
};

function offsetDate(daysFromToday) {
  const wibMs = Date.now() + 7 * 60 * 60 * 1000 + Number(daysFromToday || 0) * 86400000;
  const date = new Date(wibMs);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function estimateHours(category, complexity = 'sedang') {
  const table = PRODUCT_TIME_ESTIMATES[category] || PRODUCT_TIME_ESTIMATES.Cake;
  return table[complexity] || 2;
}

const BASE_SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-Permitted-Cross-Domain-Policies': 'none',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
};

const BASE_CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

function buildSecurityHeaders(isHttps = true) {
  return {
    ...BASE_SECURITY_HEADERS,
    'Content-Security-Policy': isHttps ? `${BASE_CSP}; upgrade-insecure-requests` : BASE_CSP,
  };
}

const SECURITY_HEADERS = buildSecurityHeaders(true);

function withSecurityHeaders(response, isHttps = true) {
  const next = new Response(response.body, response);
  const headers = buildSecurityHeaders(isHttps);
  for (const [key, value] of Object.entries(headers)) {
    if (!next.headers.has(key)) {
      next.headers.set(key, value);
    }
  }
  return next;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...SECURITY_HEADERS,
    },
  });
}

function sanitizeText(value, maxLen = 300) {
  return String(value ?? '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim()
    .slice(0, maxLen);
}

const MAX_IMAGE_DATA_URL_LEN = 650000;
const SAFE_RASTER_DATA_URL_RE = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i;
const ALLOWED_ORDER_STATUSES = new Set(['unprocessed', 'in_progress', 'ready_to_deliver', 'completed']);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function sanitizeReferenceImage(value) {
  const raw = String(value || '').trim();
  if (!raw) return { ok: true, value: '' };
  if (/^data:/i.test(raw)) {
    const compact = raw.replace(/\s+/g, '');
    if (compact.length > MAX_IMAGE_DATA_URL_LEN) {
      return { ok: false, status: 413, error: 'Ukuran foto referensi terlalu besar (maksimal ~480 KB setelah kompresi).' };
    }
    if (!SAFE_RASTER_DATA_URL_RE.test(compact)) {
      return { ok: false, status: 400, error: 'Format foto referensi harus JPG, PNG, atau WEBP yang valid.' };
    }
    return { ok: true, value: compact };
  }
  if (/^(\/images\/|https:\/\/)/i.test(raw) && raw.length <= 500) {
    return { ok: true, value: raw };
  }
  return { ok: false, status: 400, error: 'URL foto referensi tidak valid.' };
}

function sanitizeProofPayload(value) {
  const raw = String(value || '').trim();
  if (!raw) return { ok: true, value: 'bukti-qris-unggah.jpg' };
  if (/^data:/i.test(raw)) {
    const compact = raw.replace(/\s+/g, '');
    if (compact.length > MAX_IMAGE_DATA_URL_LEN) {
      return { ok: false, status: 413, error: 'Ukuran foto bukti transfer terlalu besar (maksimal ~480 KB).' };
    }
    if (!SAFE_RASTER_DATA_URL_RE.test(compact)) {
      return { ok: false, status: 400, error: 'Format bukti transfer harus gambar JPG, PNG, atau WEBP yang valid.' };
    }
    return { ok: true, value: compact };
  }
  if (/^javascript:/i.test(raw)) {
    return { ok: false, status: 400, error: 'Referensi bukti transfer tidak valid.' };
  }
  const clean = sanitizeText(raw, 200).replace(/[<>]/g, '');
  return { ok: true, value: clean || 'bukti-qris-unggah.jpg' };
}

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const DEFAULT_NAMIRA_PASS_HASH = 'cv256_45c5460b161da0e1199bd56460b72f4385ffa4a6ff730fb6cd6a73fe8b20a054';
const DEFAULT_DAPUR_PASS_HASH = 'cv256_39d4546bab08b32c7b2283e5ed0bb26fb0a4937c39aabbafdcd2f852fc25f07c';
const DEFAULT_OWNER_AUTH_HASH = 'cv256_3cdc3b16e6f5fad42dbf2935b6a55b159bf933476bac93999d0744457546db7f';

function hashVendorSecret(plain) {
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

async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(String(input || ''));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function sha256VendorSecret(plain) {
  const hex = await sha256Hex(`cv_sec_2026_v2::${String(plain || '')}`);
  return `cv256_${hex}`;
}

function constantTimeEqual(a, b) {
  const strA = String(a || '');
  const strB = String(b || '');
  const len = Math.max(strA.length, strB.length);
  let diff = strA.length ^ strB.length;
  for (let i = 0; i < len; i += 1) {
    diff |= (strA.charCodeAt(i) || 0) ^ (strB.charCodeAt(i) || 0);
  }
  return diff === 0;
}

async function verifySecretHash(plain, storedHash) {
  const target = String(storedHash || '').trim();
  if (!target) return false;
  if (target.startsWith('cv256_')) {
    const computed = await sha256VendorSecret(plain);
    return constantTimeEqual(computed, target);
  }
  if (target.startsWith('vhash_')) {
    const computed = hashVendorSecret(plain);
    return constantTimeEqual(computed, target);
  }
  return false;
}

function defaultVouchersForSlug() {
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

function defaultVendorAccountsForSlug() {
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

function sanitizeVendorAccount(acc) {
  return {
    id: acc.id,
    username: acc.username,
    alias: acc.alias || '',
    displayName: acc.displayName,
    role: acc.role === 'admin' ? 'admin' : 'owner',
    active: acc.active !== false,
  };
}

function getRawVendorAccounts(bizRow) {
  if (bizRow?.vendor_accounts_json && String(bizRow.vendor_accounts_json).trim() !== '') {
    const parsed = safeJsonParse(bizRow.vendor_accounts_json, null);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  }
  return defaultVendorAccountsForSlug(bizRow?.slug);
}

function getOwnerAuthHash(bizRow) {
  if (bizRow?.owner_auth_hash && String(bizRow.owner_auth_hash).trim() !== '') {
    return String(bizRow.owner_auth_hash).trim();
  }
  return DEFAULT_OWNER_AUTH_HASH;
}

function mapBusinessRow(row) {
  const isCakevelys = row.slug === 'cakevelys';
  const handle = row.instagram_handle || '@cakevelys';
  const rawAccounts = getRawVendorAccounts(row);
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    tagline: row.tagline || '',
    ownerName: row.owner_name || '',
    instagramHandle: handle,
    instagram: handle.replace(/^@/, ''),
    whatsappNumber: row.whatsapp_number || (isCakevelys ? '62895391631300' : ''),
    city: isCakevelys ? 'Banyumanik, Semarang' : 'Semarang',
    pickupAddress: isCakevelys
      ? 'Villa Krista Blok A5, Gedawang, Banyumanik, Kota Semarang 50266'
      : 'Tembalang, Semarang',
    mapsUrl: isCakevelys ? 'https://maps.app.goo.gl/2eSKTmAxVoww9qh16' : '',
    hours: isCakevelys ? 'Senin - Minggu, 09.00 - 21.00 WIB' : 'Selasa - Minggu, 09.00 - 19.00 WIB',
    maxOrdersPerDay: Number(row.max_orders_per_day) || 5,
    maxHoursPerDay: Number(row.max_hours_per_day) || 9,
    paymentDeadlineHours: Number(row.payment_deadline_hours) || 6,
    monthlyOverheadEstimate: Number(row.monthly_overhead_estimate) || 0,
    staticQrisString: row.static_qris_string || DEMO_STATIC_QRIS,
    bankFallbackInfo: row.bank_fallback_info || '',
    termsText: row.terms_text || '',
    catalog: safeJsonParse(row.catalog_json, []),
    vouchers:
      row.vouchers_json && String(row.vouchers_json).trim() !== ''
        ? safeJsonParse(row.vouchers_json, defaultVouchersForSlug(row.slug))
        : defaultVouchersForSlug(row.slug),
    vendorAccounts: rawAccounts.map(sanitizeVendorAccount),
  };
}

function mapCustomerRow(row) {
  return {
    id: row.id,
    businessId: row.business_id,
    name: row.name,
    instagramHandle: row.instagram_handle || '-',
    phone: row.phone || '-',
    notes: row.notes || '',
  };
}

function mapOrderRow(row) {
  return {
    id: row.id,
    orderCode: row.order_code,
    businessId: row.business_id,
    customerId: row.customer_id,
    customerName: row.customer_name,
    customerInstagram: row.customer_instagram || '-',
    customerPhone: row.customer_phone || '',
    deliveryAddress: row.delivery_address || '',
    deliveryDate: row.delivery_date,
    deliveryTime: row.delivery_time || '13:00',
    deliveryMethod: row.delivery_method || 'Kurir Instant',
    isSameDay: Boolean(row.is_same_day),
    items: safeJsonParse(row.items_json, []),
    referenceImageUrl: row.reference_image_url || '',
    pricing: safeJsonParse(row.pricing_json, {
      basePrice: 0,
      designFee: 0,
      deliveryFee: 0,
      addonsFee: 0,
      total: 0,
    }),
    paymentStatus: row.payment_status,
    paymentDeadline: row.payment_deadline || '',
    paymentProofName: row.payment_proof_name || '',
    verifiedAt: row.verified_at || '',
    orderStatus: row.order_status,
    rescheduleHistory: safeJsonParse(row.reschedule_history_json, []),
    createdAt: row.created_at,
  };
}

function mapComplaintRow(row) {
  return {
    id: row.id,
    businessId: row.business_id,
    orderId: row.order_id,
    orderCode: row.order_code,
    customerId: row.customer_id,
    customerName: row.customer_name,
    category: row.category,
    description: row.description || '',
    resolutionType: row.resolution_type,
    compensationAmount: Number(row.compensation_amount) || 0,
    status: row.status,
    createdAt: row.created_at,
  };
}

function mapSupplierRow(row) {
  return {
    id: row.id,
    businessId: row.business_id,
    name: row.name,
    channel: row.channel,
    leadTimeDays: Number(row.lead_time_days) || 0,
    isBackup: Boolean(row.is_backup),
    contact: row.contact || '-',
    notes: row.notes || '',
  };
}

function mapInventoryRow(row) {
  return {
    id: row.id,
    businessId: row.business_id,
    name: row.name,
    unit: row.unit,
    currentStock: Number(row.current_stock) || 0,
    minThreshold: Number(row.min_threshold) || 1,
    primarySupplierId: row.primary_supplier_id || '',
    backupSupplierId: row.backup_supplier_id || '',
  };
}

function mapPurchaseRow(row) {
  return {
    id: row.id,
    businessId: row.business_id,
    supplierId: row.supplier_id || '',
    supplierName: row.supplier_name,
    date: row.date,
    receiptNumber: row.receipt_number || '-',
    items: safeJsonParse(row.items_json, []),
    totalCost: Number(row.total_cost) || 0,
    status: row.status,
  };
}

async function ensureTables(db) {
  const statements = [
    `CREATE TABLE IF NOT EXISTS businesses (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL,
      tagline TEXT DEFAULT '',
      owner_name TEXT DEFAULT '',
      instagram_handle TEXT DEFAULT '',
      whatsapp_number TEXT DEFAULT '',
      max_orders_per_day INTEGER NOT NULL DEFAULT 5,
      max_hours_per_day REAL NOT NULL DEFAULT 9,
      payment_deadline_hours INTEGER NOT NULL DEFAULT 6,
      monthly_overhead_estimate INTEGER NOT NULL DEFAULT 0,
      static_qris_string TEXT DEFAULT '',
      bank_fallback_info TEXT DEFAULT '',
      terms_text TEXT DEFAULT '',
      catalog_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      business_id TEXT NOT NULL,
      name TEXT NOT NULL,
      instagram_handle TEXT DEFAULT '-',
      phone TEXT DEFAULT '-',
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE INDEX IF NOT EXISTS idx_customers_business ON customers (business_id)`,
    `CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      business_id TEXT NOT NULL,
      order_code TEXT NOT NULL,
      customer_id TEXT,
      customer_name TEXT NOT NULL,
      customer_instagram TEXT DEFAULT '-',
      customer_phone TEXT DEFAULT '',
      delivery_address TEXT DEFAULT '',
      delivery_date TEXT NOT NULL,
      delivery_time TEXT DEFAULT '13:00',
      delivery_method TEXT DEFAULT 'Kurir Instant',
      is_same_day INTEGER NOT NULL DEFAULT 0,
      items_json TEXT NOT NULL DEFAULT '[]',
      reference_image_url TEXT DEFAULT '',
      pricing_json TEXT NOT NULL DEFAULT '{}',
      payment_status TEXT NOT NULL DEFAULT 'pending_payment',
      payment_deadline TEXT DEFAULT '',
      payment_proof_name TEXT DEFAULT '',
      verified_at TEXT DEFAULT '',
      order_status TEXT NOT NULL DEFAULT 'unprocessed',
      reschedule_history_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE INDEX IF NOT EXISTS idx_orders_business_date ON orders (business_id, delivery_date)`,
    `CREATE INDEX IF NOT EXISTS idx_orders_business_code ON orders (business_id, order_code)`,
    `CREATE TABLE IF NOT EXISTS complaints (
      id TEXT PRIMARY KEY,
      business_id TEXT NOT NULL,
      order_id TEXT NOT NULL,
      order_code TEXT NOT NULL,
      customer_id TEXT,
      customer_name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT DEFAULT '',
      resolution_type TEXT NOT NULL,
      compensation_amount INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE INDEX IF NOT EXISTS idx_complaints_business ON complaints (business_id)`,
    `CREATE TABLE IF NOT EXISTS suppliers (
      id TEXT PRIMARY KEY,
      business_id TEXT NOT NULL,
      name TEXT NOT NULL,
      channel TEXT NOT NULL DEFAULT 'offline',
      lead_time_days INTEGER NOT NULL DEFAULT 0,
      is_backup INTEGER NOT NULL DEFAULT 0,
      contact TEXT DEFAULT '-',
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE INDEX IF NOT EXISTS idx_suppliers_business ON suppliers (business_id)`,
    `CREATE TABLE IF NOT EXISTS inventory (
      id TEXT PRIMARY KEY,
      business_id TEXT NOT NULL,
      name TEXT NOT NULL,
      unit TEXT NOT NULL DEFAULT 'pcs',
      current_stock REAL NOT NULL DEFAULT 0,
      min_threshold REAL NOT NULL DEFAULT 1,
      primary_supplier_id TEXT DEFAULT '',
      backup_supplier_id TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE INDEX IF NOT EXISTS idx_inventory_business ON inventory (business_id)`,
    `CREATE TABLE IF NOT EXISTS purchases (
      id TEXT PRIMARY KEY,
      business_id TEXT NOT NULL,
      supplier_id TEXT DEFAULT '',
      supplier_name TEXT NOT NULL,
      date TEXT NOT NULL,
      receipt_number TEXT DEFAULT '-',
      items_json TEXT NOT NULL DEFAULT '[]',
      total_cost INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'ordered',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE INDEX IF NOT EXISTS idx_purchases_business ON purchases (business_id)`,
    `CREATE TABLE IF NOT EXISTS vendor_sessions (
      token_hash TEXT PRIMARY KEY,
      business_id TEXT NOT NULL,
      account_id TEXT NOT NULL,
      username TEXT NOT NULL,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS vendor_auth_attempts (
      attempt_key TEXT PRIMARY KEY,
      fail_count INTEGER NOT NULL DEFAULT 0,
      locked_until INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL DEFAULT 0
    )`,
  ];
  await db.batch(statements.map((sql) => db.prepare(sql)));

  const bizInfo = await db.prepare('PRAGMA table_info(businesses)').all();
  const bizCols = new Set((bizInfo.results || []).map((col) => col.name));
  if (!bizCols.has('whatsapp_number')) {
    await db.prepare("ALTER TABLE businesses ADD COLUMN whatsapp_number TEXT DEFAULT ''").run();
  }
  if (!bizCols.has('vouchers_json')) {
    await db.prepare("ALTER TABLE businesses ADD COLUMN vouchers_json TEXT DEFAULT ''").run();
  }
  if (!bizCols.has('vendor_accounts_json')) {
    await db.prepare("ALTER TABLE businesses ADD COLUMN vendor_accounts_json TEXT DEFAULT ''").run();
  }
  if (!bizCols.has('owner_auth_hash')) {
    await db.prepare("ALTER TABLE businesses ADD COLUMN owner_auth_hash TEXT DEFAULT ''").run();
  }

  const orderInfo = await db.prepare('PRAGMA table_info(orders)').all();
  const orderCols = new Set((orderInfo.results || []).map((col) => col.name));
  if (!orderCols.has('delivery_address')) {
    await db.prepare("ALTER TABLE orders ADD COLUMN delivery_address TEXT DEFAULT ''").run();
  }
  if (!orderCols.has('customer_phone')) {
    await db.prepare("ALTER TABLE orders ADD COLUMN customer_phone TEXT DEFAULT ''").run();
  }
}

async function seedDemoData(db, forceReset = false) {
  await ensureTables(db);
  if (!forceReset) {
    const existing = await db.prepare('SELECT COUNT(*) AS cnt FROM businesses').first();
    if (existing && Number(existing.cnt) > 0) return;
  } else {
    await db.batch([
      db.prepare('DELETE FROM purchases'),
      db.prepare('DELETE FROM inventory'),
      db.prepare('DELETE FROM suppliers'),
      db.prepare('DELETE FROM complaints'),
      db.prepare('DELETE FROM orders'),
      db.prepare('DELETE FROM customers'),
      db.prepare('DELETE FROM businesses'),
    ]);
  }

  const today = offsetDate(0);
  const tomorrow = offsetDate(1);
  const dayAfter = offsetDate(2);
  const yesterday = offsetDate(-1);

  const cakevelysCatalog = CAKEVELYS_PRICELIST_2026;
  const termsCakevelys = CAKEVELYS_TERMS_2026;

  await db.batch([
    db
      .prepare(
        `INSERT INTO businesses (id, name, slug, tagline, owner_name, instagram_handle, max_orders_per_day, max_hours_per_day, payment_deadline_hours, monthly_overhead_estimate, static_qris_string, bank_fallback_info, terms_text, catalog_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        'tenant-cakevelys-demo',
        'Cakevelys',
        'cakevelys',
        CAKEVELYS_TAGLINE_2026,
        'Kak Namira',
        '@cakevelys',
        5,
        9,
        6,
        350000,
        DEMO_STATIC_QRIS,
        'Rekening Cadangan BCA a.n. Cakevelys Studio',
        termsCakevelys,
        JSON.stringify(cakevelysCatalog)
      ),

    db
      .prepare('INSERT INTO customers (id, business_id, name, instagram_handle, phone, notes) VALUES (?, ?, ?, ?, ?, ?)')
      .bind('cust-1', 'tenant-cakevelys-demo', 'Nabila Putri', '@nabilaputri', '0812-3456-4821', 'Suka rasa cokelat tidak terlalu manis.'),
    db
      .prepare('INSERT INTO customers (id, business_id, name, instagram_handle, phone, notes) VALUES (?, ?, ?, ?, ?, ?)')
      .bind('cust-2', 'tenant-cakevelys-demo', 'Rafi Pratama', '@rafipratama', '0812-9876-1024', 'Sering pesan untuk acara kantor.'),
    db
      .prepare('INSERT INTO customers (id, business_id, name, instagram_handle, phone, notes) VALUES (?, ?, ?, ?, ?, ?)')
      .bind('cust-3', 'tenant-cakevelys-demo', 'Tania Maharani', '@taniamhrn', '0813-7788-2319', 'Alergi kacang.'),

    db
      .prepare(
        `INSERT INTO orders (id, business_id, order_code, customer_id, customer_name, customer_instagram, delivery_date, delivery_time, delivery_method, is_same_day, items_json, reference_image_url, pricing_json, payment_status, payment_deadline, payment_proof_name, order_status, reschedule_history_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        'ord-1',
        'tenant-cakevelys-demo',
        'CV-2026-001',
        'cust-1',
        'Nabila Putri',
        '@nabilaputri',
        tomorrow,
        '14:00',
        'Ojol Mobil',
        0,
        JSON.stringify([
          {
            category: 'Cake',
            name: 'Custom Cake 16 cm',
            flavor: 'Chocolate Sponge Cake',
            size: '16 cm',
            inscription: 'Happy Birthday Nabila',
            cakeText: 'Happy Birthday Nabila',
            complexity: 'rumit',
            estimatedHours: 6,
            addonsNote: 'Lilin angka + topper pita',
          },
        ]),
        '',
        JSON.stringify({ basePrice: 150000, designFee: 35000, deliveryFee: 25000, addonsFee: 12000, total: 222000 }),
        'waiting_verification',
        `${today} 21:00`,
        'bukti-qris-001.jpg',
        'unprocessed',
        '[]',
        `${today} 10:15`
      ),
    db
      .prepare(
        `INSERT INTO orders (id, business_id, order_code, customer_id, customer_name, customer_instagram, delivery_date, delivery_time, delivery_method, is_same_day, items_json, reference_image_url, pricing_json, payment_status, payment_deadline, payment_proof_name, order_status, reschedule_history_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        'ord-2',
        'tenant-cakevelys-demo',
        'CV-2026-002',
        'cust-2',
        'Rafi Pratama',
        '@rafipratama',
        tomorrow,
        '10:00',
        'Self Pick Up (Banyumanik)',
        0,
        JSON.stringify([
          {
            category: 'Cake',
            name: 'Custom Cake 14 cm',
            flavor: 'Red Velvet Sponge Cake',
            size: '14 cm',
            inscription: 'Congrats Tim!',
            cakeText: 'Congrats Tim!',
            complexity: 'sedang',
            estimatedHours: 4.5,
            addonsNote: 'Lilin kue',
          },
        ]),
        '',
        JSON.stringify({ basePrice: 110000, designFee: 15000, deliveryFee: 0, addonsFee: 2000, total: 127000 }),
        'paid',
        `${yesterday} 20:00`,
        'bukti-qris-002.jpg',
        'in_progress',
        '[]',
        `${yesterday} 14:20`
      ),
    db
      .prepare(
        `INSERT INTO orders (id, business_id, order_code, customer_id, customer_name, customer_instagram, delivery_date, delivery_time, delivery_method, is_same_day, items_json, reference_image_url, pricing_json, payment_status, payment_deadline, payment_proof_name, order_status, reschedule_history_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        'ord-3',
        'tenant-cakevelys-demo',
        'CV-2026-003',
        'cust-3',
        'Tania Maharani',
        '@taniamhrn',
        today,
        '17:00',
        'Ojol Mobil',
        1,
        JSON.stringify([
          {
            category: 'Mentai Cake',
            name: 'Custom Mentai Cake 14 cm',
            flavor: 'Chicken',
            size: '14 cm',
            inscription: 'Happy Anniversary',
            cakeText: 'Happy Anniversary',
            complexity: 'simple',
            estimatedHours: 1.5,
            addonsNote: 'Tanpa kacang',
          },
        ]),
        '',
        JSON.stringify({ basePrice: 110000, designFee: 0, deliveryFee: 25000, addonsFee: 0, total: 135000 }),
        'paid',
        `${today} 12:30`,
        'bukti-qris-003.jpg',
        'ready_to_deliver',
        '[]',
        `${today} 11:00`
      ),
    db
      .prepare(
        `INSERT INTO orders (id, business_id, order_code, customer_id, customer_name, customer_instagram, delivery_date, delivery_time, delivery_method, is_same_day, items_json, reference_image_url, pricing_json, payment_status, payment_deadline, payment_proof_name, order_status, reschedule_history_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        'ord-4',
        'tenant-cakevelys-demo',
        'CV-2026-004',
        'cust-1',
        'Nabila Putri',
        '@nabilaputri',
        yesterday,
        '15:00',
        'Ojol Motor',
        0,
        JSON.stringify([
          {
            category: 'Cookies',
            name: 'Custom Cookie 18 cm (Giant)',
            flavor: 'Choco Paradise',
            size: '18 cm (Giant)',
            inscription: 'Thank You',
            cakeText: 'Thank You',
            complexity: 'sedang',
            estimatedHours: 1.5,
            addonsNote: 'Kartu ucapan khusus',
          },
        ]),
        '',
        JSON.stringify({ basePrice: 88000, designFee: 15000, deliveryFee: 15000, addonsFee: 0, total: 118000 }),
        'paid',
        `${offsetDate(-3)} 19:00`,
        'bukti-qris-004.jpg',
        'completed',
        '[]',
        `${offsetDate(-3)} 13:00`
      ),
    db
      .prepare(
        `INSERT INTO orders (id, business_id, order_code, customer_id, customer_name, customer_instagram, delivery_date, delivery_time, delivery_method, is_same_day, items_json, reference_image_url, pricing_json, payment_status, payment_deadline, payment_proof_name, order_status, reschedule_history_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        'ord-5',
        'tenant-cakevelys-demo',
        'CV-2026-005',
        'cust-2',
        'Rafi Pratama',
        '@rafipratama',
        dayAfter,
        '13:00',
        'Ojol Mobil',
        0,
        JSON.stringify([
          {
            category: 'Cake',
            name: 'Custom Cake 18 cm',
            flavor: 'Red Velvet Sponge Cake',
            size: '18 cm',
            inscription: 'HBD Pak Budi',
            cakeText: 'HBD Pak Budi',
            complexity: 'sedang',
            estimatedHours: 5.0,
            addonsNote: 'Topper emas',
          },
        ]),
        '',
        JSON.stringify({ basePrice: 180000, designFee: 15000, deliveryFee: 25000, addonsFee: 10000, total: 230000 }),
        'pending_payment',
        `${today} 22:00`,
        '',
        'unprocessed',
        '[]',
        `${today} 16:00`
      ),

    // Complaints
    db
      .prepare(
        `INSERT INTO complaints (id, business_id, order_id, order_code, customer_id, customer_name, category, description, resolution_type, compensation_amount, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        'cmp-1',
        'tenant-cakevelys-demo',
        'ord-4',
        'CV-2026-004',
        'cust-1',
        'Nabila Putri',
        'Salah Detail Dekorasi',
        'Tulisan pada kue sedikit kurang rapi saat diterima, diselesaikan dengan kompensasi 20%.',
        'refund_20',
        20600,
        'resolved',
        yesterday
      ),

    // Suppliers
    db
      .prepare('INSERT INTO suppliers (id, business_id, name, channel, lead_time_days, is_backup, contact, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind('sup-1', 'tenant-cakevelys-demo', 'Toko Bahan Kue Jaya Semarang', 'online', 4, 0, 'Marketplace / WhatsApp Pemasok', 'Pemasok utama whip cream, cokelat compound, dan topper.'),
    db
      .prepare('INSERT INTO suppliers (id, business_id, name, channel, lead_time_days, is_backup, contact, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind('sup-2', 'tenant-cakevelys-demo', 'TBK Banyumanik (Cadangan)', 'offline', 0, 1, 'Kunjungan langsung', 'Pemasok cadangan untuk kebutuhan mendadak.'),

    // Inventory
    db
      .prepare('INSERT INTO inventory (id, business_id, name, unit, current_stock, min_threshold, primary_supplier_id, backup_supplier_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind('inv-1', 'tenant-cakevelys-demo', 'Whipped Cream 1L', 'kotak', 1, 1, 'sup-1', 'sup-2'),
    db
      .prepare('INSERT INTO inventory (id, business_id, name, unit, current_stock, min_threshold, primary_supplier_id, backup_supplier_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind('inv-2', 'tenant-cakevelys-demo', 'Cokelat Compound Dark 1kg', 'pack', 4, 1, 'sup-1', 'sup-2'),
    db
      .prepare('INSERT INTO inventory (id, business_id, name, unit, current_stock, min_threshold, primary_supplier_id, backup_supplier_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind('inv-3', 'tenant-cakevelys-demo', 'Box Kue Custom 20x20 cm', 'pack (isi 10)', 1, 1, 'sup-1', 'sup-2'),
    db
      .prepare('INSERT INTO inventory (id, business_id, name, unit, current_stock, min_threshold, primary_supplier_id, backup_supplier_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind('inv-4', 'tenant-cakevelys-demo', 'Mentega / Butter Unsalted', 'blok', 5, 2, 'sup-2', 'sup-1'),

    // Purchases
    db
      .prepare('INSERT INTO purchases (id, business_id, supplier_id, supplier_name, date, receipt_number, items_json, total_cost, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(
        'pur-1',
        'tenant-cakevelys-demo',
        'sup-1',
        'Toko Bahan Kue Jaya Semarang',
        offsetDate(-4),
        'NOTA-2026-01',
        JSON.stringify([{ inventoryId: 'inv-2', name: 'Cokelat Compound Dark 1kg', qty: 3 }]),
        210000,
        'received'
      ),
    db
      .prepare('INSERT INTO purchases (id, business_id, supplier_id, supplier_name, date, receipt_number, items_json, total_cost, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(
        'pur-2',
        'tenant-cakevelys-demo',
        'sup-1',
        'Toko Bahan Kue Jaya Semarang',
        today,
        'NOTA-2026-02',
        JSON.stringify([{ inventoryId: 'inv-1', name: 'Whipped Cream 1L', qty: 4 }]),
        220000,
        'ordered'
      ),
  ]);
}

async function syncCakevelysPricelist2026(db) {
  await db.batch([
    db.prepare("DELETE FROM purchases WHERE business_id = 'tenant-melati-demo'"),
    db.prepare("DELETE FROM inventory WHERE business_id = 'tenant-melati-demo'"),
    db.prepare("DELETE FROM suppliers WHERE business_id = 'tenant-melati-demo'"),
    db.prepare("DELETE FROM complaints WHERE business_id = 'tenant-melati-demo'"),
    db.prepare("DELETE FROM orders WHERE business_id = 'tenant-melati-demo'"),
    db.prepare("DELETE FROM customers WHERE business_id = 'tenant-melati-demo'"),
    db.prepare("DELETE FROM businesses WHERE id = 'tenant-melati-demo'"),
  ]);

  const row = await db
    .prepare('SELECT name, owner_name, whatsapp_number, catalog_json, static_qris_string FROM businesses WHERE id = ?')
    .bind('tenant-cakevelys-demo')
    .first();
  if (!row) return;

  // Bersihkan label lama yang masih mengandung kata Simulasi/Fiktif/NOTA-SIM pada database D1 lokal
  const legacyCheck = await db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM businesses WHERE name LIKE '%Simulasi%') +
        (SELECT COUNT(*) FROM customers WHERE name LIKE '%Simulasi%' OR name LIKE '%Fiktif%' OR name LIKE '%Uji Coba%') +
        (SELECT COUNT(*) FROM orders WHERE customer_name LIKE '%Simulasi%' OR customer_name LIKE '%Fiktif%' OR customer_name LIKE '%Uji Coba%' OR payment_proof_name LIKE '%simulasi%') +
        (SELECT COUNT(*) FROM purchases WHERE receipt_number LIKE '%NOTA-SIM%') AS cnt`
    )
    .first();

  if (Number(legacyCheck?.cnt || 0) > 0) {
    await db.batch([
      db.prepare(`UPDATE businesses SET name = 'Cakevelys', owner_name = 'Kak Namira', bank_fallback_info = 'Rekening Cadangan BCA a.n. Cakevelys Studio' WHERE id = 'tenant-cakevelys-demo'`),
      db.prepare(`UPDATE customers SET name = 'Nabila Putri', instagram_handle = '@nabilaputri', phone = '0812-3456-4821', notes = 'Suka rasa cokelat tidak terlalu manis.' WHERE id = 'cust-1'`),
      db.prepare(`UPDATE customers SET name = 'Rafi Pratama', instagram_handle = '@rafipratama', phone = '0812-9876-1024', notes = 'Sering pesan untuk acara kantor.' WHERE id = 'cust-2'`),
      db.prepare(`UPDATE customers SET name = 'Tania Maharani', instagram_handle = '@taniamhrn', phone = '0813-7788-2319', notes = 'Alergi kacang.' WHERE id = 'cust-3'`),
      db.prepare(`UPDATE orders SET customer_name = 'Nabila Putri', customer_instagram = '@nabilaputri', payment_proof_name = 'bukti-qris-001.jpg' WHERE id = 'ord-1'`),
      db.prepare(`UPDATE orders SET customer_name = 'Nabila Putri', customer_instagram = '@nabilaputri', payment_proof_name = 'bukti-qris-004.jpg' WHERE id = 'ord-4'`),
      db.prepare(`UPDATE orders SET customer_name = 'Rafi Pratama', customer_instagram = '@rafipratama', payment_proof_name = 'bukti-qris-002.jpg' WHERE id = 'ord-2'`),
      db.prepare(`UPDATE orders SET customer_name = 'Rafi Pratama', customer_instagram = '@rafipratama' WHERE id = 'ord-5'`),
      db.prepare(`UPDATE orders SET customer_name = 'Tania Maharani', customer_instagram = '@taniamhrn', payment_proof_name = 'bukti-qris-003.jpg' WHERE id = 'ord-3'`),
      db.prepare(`UPDATE suppliers SET name = 'Toko Bahan Kue Jaya Semarang', contact = 'Marketplace / WhatsApp Pemasok' WHERE id = 'sup-1'`),
      db.prepare(`UPDATE purchases SET receipt_number = 'NOTA-2026-01', supplier_name = 'Toko Bahan Kue Jaya Semarang' WHERE id = 'pur-1'`),
      db.prepare(`UPDATE purchases SET receipt_number = 'NOTA-2026-02', supplier_name = 'Toko Bahan Kue Jaya Semarang' WHERE id = 'pur-2'`),
      db.prepare(`UPDATE complaints SET customer_name = 'Nabila Putri', description = 'Tulisan pada kue sedikit kurang rapi saat diterima, diselesaikan dengan kompensasi 20%.' WHERE id = 'cmp-1'`),
    ]);
  }

  const catalog = safeJsonParse(row.catalog_json, []);
  const has11LiveImages =
    Array.isArray(catalog) &&
    catalog.length === 11 &&
    String(catalog[0]?.imageUrl || '').startsWith('/images/live/');
  const qrisStr = String(row.static_qris_string || '').trim();
  const needsUpgrade =
    !has11LiveImages ||
    !row.whatsapp_number ||
    !qrisStr ||
    qrisStr.includes('JAKARTA') ||
    qrisStr.includes('ID.DEMO.SIM') ||
    String(row.catalog_json || '').includes('Redvelvet');
  if (!needsUpgrade) return;

  await db
    .prepare(
      `UPDATE businesses
       SET tagline = ?, instagram_handle = ?, whatsapp_number = ?, static_qris_string = ?, terms_text = ?, catalog_json = ?
       WHERE id = ?`
    )
    .bind(
      CAKEVELYS_TAGLINE_2026,
      '@cakevelys',
      row.whatsapp_number || '62895391631300',
      DEMO_STATIC_QRIS,
      CAKEVELYS_TERMS_2026,
      JSON.stringify(CAKEVELYS_PRICELIST_2026),
      'tenant-cakevelys-demo'
    )
    .run();
}

async function fetchFullState(db) {
  await seedDemoData(db, false);
  await syncCakevelysPricelist2026(db);
  const [bizRes, custRes, ordRes, cmpRes, supRes, invRes, purRes] = await db.batch([
    db.prepare('SELECT * FROM businesses ORDER BY created_at ASC'),
    db.prepare('SELECT * FROM customers ORDER BY created_at DESC'),
    db.prepare('SELECT * FROM orders ORDER BY created_at DESC'),
    db.prepare('SELECT * FROM complaints ORDER BY created_at DESC'),
    db.prepare('SELECT * FROM suppliers ORDER BY created_at DESC'),
    db.prepare('SELECT * FROM inventory ORDER BY created_at DESC'),
    db.prepare('SELECT * FROM purchases ORDER BY created_at DESC'),
  ]);

  return {
    tenants: (bizRes.results || []).map(mapBusinessRow),
    customers: (custRes.results || []).map(mapCustomerRow),
    orders: (ordRes.results || []).map(mapOrderRow),
    complaints: (cmpRes.results || []).map(mapComplaintRow),
    suppliers: (supRes.results || []).map(mapSupplierRow),
    inventory: (invRes.results || []).map(mapInventoryRow),
    purchases: (purRes.results || []).map(mapPurchaseRow),
  };
}

async function verifyTenantExists(db, businessId) {
  await ensureTables(db);
  const row = await db.prepare('SELECT id, slug FROM businesses WHERE id = ?').bind(businessId).first();
  return row || null;
}

const VENDOR_SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const AUTH_WINDOW_MS = 10 * 60 * 1000;
const AUTH_MAX_FAILS = 5;
const AUTH_LOCKOUT_MS = 30 * 1000;

function getClientIp(request) {
  return (
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    '127.0.0.1'
  );
}

async function checkRateLimit(db, attemptKey) {
  const row = await db
    .prepare('SELECT fail_count, locked_until, updated_at FROM vendor_auth_attempts WHERE attempt_key = ?')
    .bind(attemptKey)
    .first();
  if (row && Number(row.locked_until) > Date.now()) {
    const retryAfterSec = Math.max(1, Math.ceil((Number(row.locked_until) - Date.now()) / 1000));
    return { blocked: true, retryAfterSec, lockedUntil: Number(row.locked_until) };
  }
  return { blocked: false, row };
}

async function recordAuthFailure(db, attemptKey) {
  const now = Date.now();
  const row = await db
    .prepare('SELECT fail_count, locked_until, updated_at FROM vendor_auth_attempts WHERE attempt_key = ?')
    .bind(attemptKey)
    .first();
  const expiredWindow = !row || now - Number(row.updated_at || 0) > AUTH_WINDOW_MS || (Number(row.locked_until || 0) > 0 && Number(row.locked_until) <= now);
  const nextCount = (expiredWindow ? 0 : Number(row.fail_count || 0)) + 1;
  const locked = nextCount >= AUTH_MAX_FAILS;
  const lockedUntil = locked ? now + AUTH_LOCKOUT_MS : 0;
  const retryAfterSec = locked ? Math.ceil(AUTH_LOCKOUT_MS / 1000) : 0;
  await db
    .prepare(
      `INSERT INTO vendor_auth_attempts (attempt_key, fail_count, locked_until, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(attempt_key) DO UPDATE SET
         fail_count = excluded.fail_count,
         locked_until = excluded.locked_until,
         updated_at = excluded.updated_at`
    )
    .bind(attemptKey, nextCount, lockedUntil, now)
    .run();
  return { failCount: nextCount, locked, retryAfterSec, lockedUntil };
}

async function clearAuthFailures(db, attemptKey) {
  await db.prepare('DELETE FROM vendor_auth_attempts WHERE attempt_key = ?').bind(attemptKey).run();
}

async function checkPublicWriteThrottle(db, request, scope, maxPerMinute = 20) {
  await ensureTables(db);
  const now = Date.now();
  const windowMs = 60 * 1000;
  const key = `pub::${getClientIp(request)}::${scope}`;
  const row = await db
    .prepare('SELECT fail_count, locked_until, updated_at FROM vendor_auth_attempts WHERE attempt_key = ?')
    .bind(key)
    .first();

  if (row && Number(row.locked_until) > now) {
    const retryAfterSec = Math.max(1, Math.ceil((Number(row.locked_until) - now) / 1000));
    return {
      ok: false,
      response: json(
        {
          ok: false,
          retryAfterSec,
          error: `Terlalu banyak permintaan dalam 1 menit. Silakan coba lagi dalam ${retryAfterSec} detik.`,
        },
        429
      ),
    };
  }

  const expired = !row || now - Number(row.updated_at || 0) > windowMs;
  const nextCount = (expired ? 0 : Number(row.fail_count || 0)) + 1;
  const lockedUntil = nextCount > maxPerMinute ? now + windowMs : 0;

  await db
    .prepare(
      `INSERT INTO vendor_auth_attempts (attempt_key, fail_count, locked_until, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(attempt_key) DO UPDATE SET
         fail_count = excluded.fail_count,
         locked_until = excluded.locked_until,
         updated_at = excluded.updated_at`
    )
    .bind(key, nextCount, lockedUntil, now)
    .run();

  if (lockedUntil > now) {
    return {
      ok: false,
      response: json(
        {
          ok: false,
          retryAfterSec: 60,
          error: 'Terlalu banyak permintaan dalam 1 menit. Silakan coba lagi dalam 60 detik.',
        },
        429
      ),
    };
  }
  return { ok: true };
}

function extractVendorToken(request) {
  const direct = request.headers.get('X-Vendor-Token');
  if (direct && direct.trim()) return direct.trim();
  const authHeader = request.headers.get('Authorization') || '';
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }
  return '';
}

async function issueVendorSession(db, { businessId, account }) {
  const now = Date.now();
  await db.prepare('DELETE FROM vendor_sessions WHERE expires_at < ?').bind(now).run();
  const rawToken = `cvtok_${crypto.randomUUID().replace(/-/g, '')}${crypto.randomUUID().replace(/-/g, '')}`;
  const tokenHash = await sha256Hex(`cv_sess_2026::${rawToken}`);
  const expiresAt = now + VENDOR_SESSION_TTL_MS;
  const role = account.role === 'admin' ? 'admin' : 'owner';

  await db
    .prepare(
      `INSERT INTO vendor_sessions (token_hash, business_id, account_id, username, display_name, role, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(tokenHash, businessId, account.id, account.username, account.displayName, role, expiresAt)
    .run();

  return {
    token: rawToken,
    accountId: account.id,
    username: account.username,
    displayName: account.displayName,
    role,
    businessId,
    expiresAt,
  };
}

async function requireVendorAuth(request, db, expectedBusinessId = null, { ownerOnly = false } = {}) {
  await ensureTables(db);
  const rawToken = extractVendorToken(request);
  if (!rawToken) {
    return {
      ok: false,
      response: json({ ok: false, error: 'Sesi login vendor diperlukan. Silakan masuk terlebih dahulu.' }, 401),
    };
  }

  const tokenHash = await sha256Hex(`cv_sess_2026::${rawToken}`);
  const sess = await db.prepare('SELECT * FROM vendor_sessions WHERE token_hash = ?').bind(tokenHash).first();
  if (!sess || Number(sess.expires_at) <= Date.now()) {
    if (sess) {
      await db.prepare('DELETE FROM vendor_sessions WHERE token_hash = ?').bind(tokenHash).run();
    }
    return {
      ok: false,
      response: json({ ok: false, error: 'Sesi vendor tidak valid atau telah berakhir. Silakan login kembali.' }, 401),
    };
  }

  const bizRow = await db.prepare('SELECT id, slug, vendor_accounts_json FROM businesses WHERE id = ?').bind(sess.business_id).first();
  if (!bizRow) {
    await db.prepare('DELETE FROM vendor_sessions WHERE token_hash = ?').bind(tokenHash).run();
    return {
      ok: false,
      response: json({ ok: false, error: 'Toko vendor tidak ditemukan.' }, 401),
    };
  }

  const rawAccounts = getRawVendorAccounts(bizRow);
  const liveAcc = rawAccounts.find((a) => a.id === sess.account_id);
  if (!liveAcc || liveAcc.active === false) {
    await db.prepare('DELETE FROM vendor_sessions WHERE token_hash = ?').bind(tokenHash).run();
    return {
      ok: false,
      response: json({ ok: false, error: 'Akun vendor tidak aktif atau telah dihapus.' }, 401),
    };
  }

  const authoritativeRole = liveAcc.role === 'admin' ? 'admin' : 'owner';
  if (expectedBusinessId && sess.business_id !== expectedBusinessId) {
    return {
      ok: false,
      response: json({ ok: false, error: 'Sesi vendor tidak memiliki akses ke toko ini.' }, 403),
    };
  }
  if (ownerOnly && authoritativeRole !== 'owner') {
    return {
      ok: false,
      response: json({ ok: false, error: 'Akses ditolak: tindakan ini hanya diizinkan untuk Pemilik Toko.' }, 403),
    };
  }

  return {
    ok: true,
    session: {
      accountId: liveAcc.id,
      username: liveAcc.username,
      displayName: liveAcc.displayName,
      role: authoritativeRole,
      businessId: sess.business_id,
      expiresAt: Number(sess.expires_at),
      tokenHash,
    },
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    const isHttps = url.protocol === 'https:';

    if (!pathname.startsWith('/api/')) {
      const assetRes = await env.ASSETS.fetch(request);
      return withSecurityHeaders(assetRes, isHttps);
    }

    const allowedMethods = new Set(['GET', 'HEAD', 'POST', 'PATCH']);
    if (!allowedMethods.has(request.method)) {
      return json({ ok: false, error: 'Metode HTTP tidak diizinkan.' }, 405);
    }

    const contentLength = Number(request.headers.get('Content-Length') || 0);
    if (Number.isFinite(contentLength) && contentLength > 1000000) {
      return json({ ok: false, error: 'Ukuran data melebihi batas maksimum keamanan (1 MB).' }, 413);
    }

    if (request.method === 'POST' || request.method === 'PATCH') {
      const secFetchSite = (request.headers.get('Sec-Fetch-Site') || '').toLowerCase();
      if (secFetchSite === 'cross-site') {
        return json({ ok: false, error: 'Permintaan lintas-asal ditolak demi keamanan.' }, 403);
      }
      const originHeader = request.headers.get('Origin');
      if (originHeader) {
        try {
          const originHost = new URL(originHeader).host;
          if (originHost !== url.host) {
            return json({ ok: false, error: 'Origin permintaan tidak sesuai dengan domain resmi.' }, 403);
          }
        } catch {
          return json({ ok: false, error: 'Header Origin tidak valid.' }, 403);
        }
      }
    }

    try {
      const db = env.DB;
      if (!db) {
        return json({ ok: false, error: 'Binding Cloudflare D1 (DB) belum dikonfigurasi.' }, 500);
      }

      // 1. Health check
      if (pathname === '/api/health' && request.method === 'GET') {
        await seedDemoData(db, false);
        const bizCount = await db.prepare('SELECT COUNT(*) AS cnt FROM businesses').first();
        const ordCount = await db.prepare('SELECT COUNT(*) AS cnt FROM orders').first();
        return json({
          ok: true,
          platform: 'Cloudflare Workers + D1',
          businesses: Number(bizCount?.cnt || 0),
          orders: Number(ordCount?.cnt || 0),
        });
      }

      // 2. Bootstrap seluruh data (untuk state awal multi-tenant demo)
      if (pathname === '/api/bootstrap' && request.method === 'GET') {
        const data = await fetchFullState(db);
        return json({ ok: true, database: 'Cloudflare D1', ...data });
      }

      // 2b. Autentikasi & Sesi Portal Vendor (Server-Side D1 + SHA-256 + Rate Limit)
      if (pathname === '/api/vendor/session' && request.method === 'GET') {
        const auth = await requireVendorAuth(request, db);
        if (!auth.ok) return auth.response;
        const { tokenHash: _ignored, ...safeSession } = auth.session;
        return json({ ok: true, session: safeSession });
      }

      if (pathname === '/api/vendor/logout' && request.method === 'POST') {
        await ensureTables(db);
        const rawToken = extractVendorToken(request);
        if (rawToken) {
          const tokenHash = await sha256Hex(`cv_sess_2026::${rawToken}`);
          await db.prepare('DELETE FROM vendor_sessions WHERE token_hash = ?').bind(tokenHash).run();
        }
        return json({ ok: true });
      }

      if (pathname === '/api/vendor/login' && request.method === 'POST') {
        await seedDemoData(db, false);
        await syncCakevelysPricelist2026(db);
        const body = await request.json().catch(() => ({}));
        const businessId = String(body.businessId || 'tenant-cakevelys-demo').trim();
        const idClean = String(body.identifier || '').trim().toLowerCase();
        const passClean = String(body.password || '');

        if (!idClean || !passClean) {
          return json({ ok: false, error: 'Masukkan username/email dan kata sandi vendor.' }, 400);
        }

        const attemptKey = `${getClientIp(request)}::login::${idClean}`;
        const rate = await checkRateLimit(db, attemptKey);
        if (rate.blocked) {
          return json(
            {
              ok: false,
              retryAfterSec: rate.retryAfterSec,
              lockedUntil: rate.lockedUntil,
              error: `Terlalu banyak percobaan gagal. Demi keamanan, akses dikunci sementara selama ${rate.retryAfterSec} detik.`,
            },
            429
          );
        }

        const bizRow = await db.prepare('SELECT * FROM businesses WHERE id = ?').bind(businessId).first();
        if (!bizRow) {
          return json({ ok: false, error: 'Toko vendor tidak ditemukan.' }, 404);
        }

        const rawAccounts = getRawVendorAccounts(bizRow);
        const matchedIdx = rawAccounts.findIndex(
          (acc) =>
            String(acc.username || '').trim().toLowerCase() === idClean ||
            (acc.alias && String(acc.alias).trim().toLowerCase() === idClean)
        );
        const matched = matchedIdx >= 0 ? rawAccounts[matchedIdx] : null;
        const passValid = matched ? await verifySecretHash(passClean, matched.passwordHash) : false;

        if (!matched || !passValid) {
          const fail = await recordAuthFailure(db, attemptKey);
          if (fail.locked) {
            return json(
              {
                ok: false,
                retryAfterSec: fail.retryAfterSec,
                lockedUntil: fail.lockedUntil,
                error: `Terlalu banyak percobaan gagal. Demi keamanan, akses dikunci sementara selama ${fail.retryAfterSec} detik.`,
              },
              429
            );
          }
          return json({ ok: false, error: 'Username/email atau kata sandi vendor tidak valid.' }, 401);
        }

        if (matched.active === false) {
          return json({ ok: false, error: 'Akun vendor ini sedang dinonaktifkan oleh pemilik toko.' }, 403);
        }

        await clearAuthFailures(db, attemptKey);

        if (String(matched.passwordHash || '').startsWith('vhash_')) {
          const upgraded = rawAccounts.map((acc, idx) =>
            idx === matchedIdx ? { ...acc, passwordHash: null } : acc
          );
          upgraded[matchedIdx].passwordHash = await sha256VendorSecret(passClean);
          await db
            .prepare('UPDATE businesses SET vendor_accounts_json = ? WHERE id = ?')
            .bind(JSON.stringify(upgraded), businessId)
            .run();
        }

        const session = await issueVendorSession(db, { businessId, account: matched });
        return json({ ok: true, session });
      }

      if (pathname === '/api/vendor/register' && request.method === 'POST') {
        await seedDemoData(db, false);
        await syncCakevelysPricelist2026(db);
        const body = await request.json().catch(() => ({}));
        const businessId = String(body.businessId || 'tenant-cakevelys-demo').trim();
        const authCodeClean = String(body.authCode || '').trim().toUpperCase();
        const cleanName = String(body.displayName || '').trim();
        const cleanUser = String(body.username || '').trim().toLowerCase();
        const cleanPass = String(body.password || '');
        const cleanRole = body.role === 'owner' ? 'owner' : 'admin';

        const attemptKey = `${getClientIp(request)}::authcode::global`;
        const rate = await checkRateLimit(db, attemptKey);
        if (rate.blocked) {
          return json(
            {
              ok: false,
              retryAfterSec: rate.retryAfterSec,
              lockedUntil: rate.lockedUntil,
              error: `Terlalu banyak percobaan kode otorisasi gagal. Coba lagi dalam ${rate.retryAfterSec} detik.`,
            },
            429
          );
        }

        const bizRow = await db.prepare('SELECT * FROM businesses WHERE id = ?').bind(businessId).first();
        if (!bizRow) return json({ ok: false, error: 'Toko vendor tidak ditemukan.' }, 404);

        const codeValid = await verifySecretHash(authCodeClean, getOwnerAuthHash(bizRow));
        if (!codeValid) {
          const fail = await recordAuthFailure(db, attemptKey);
          if (fail.locked) {
            return json(
              {
                ok: false,
                retryAfterSec: fail.retryAfterSec,
                lockedUntil: fail.lockedUntil,
                error: `Terlalu banyak percobaan kode otorisasi gagal. Coba lagi dalam ${fail.retryAfterSec} detik.`,
              },
              429
            );
          }
          return json(
            { ok: false, error: 'Kode otorisasi pemilik toko tidak valid. Hubungi pemilik Cakevelys untuk akses pendaftaran.' },
            403
          );
        }

        if (cleanName.length < 2) return json({ ok: false, error: 'Nama vendor minimal 2 huruf.' }, 400);
        if (cleanUser.length < 4 || /\s/.test(cleanUser)) {
          return json({ ok: false, error: 'Username/email minimal 4 karakter tanpa spasi.' }, 400);
        }
        if (cleanPass.length < 6) return json({ ok: false, error: 'Kata sandi vendor minimal 6 karakter.' }, 400);

        const rawAccounts = getRawVendorAccounts(bizRow);
        if (
          rawAccounts.some(
            (acc) =>
              String(acc.username || '').trim().toLowerCase() === cleanUser ||
              (acc.alias && String(acc.alias).trim().toLowerCase() === cleanUser)
          )
        ) {
          return json({ ok: false, error: `Username "${cleanUser}" sudah terdaftar pada toko ini.` }, 409);
        }

        const created = {
          id: `vacc-${crypto.randomUUID().slice(0, 8)}`,
          username: cleanUser,
          alias: '',
          displayName: cleanName,
          role: cleanRole,
          active: true,
          passwordHash: await sha256VendorSecret(cleanPass),
        };
        const nextAccounts = [...rawAccounts, created];
        await db
          .prepare('UPDATE businesses SET vendor_accounts_json = ? WHERE id = ?')
          .bind(JSON.stringify(nextAccounts), businessId)
          .run();

        await clearAuthFailures(db, attemptKey);
        const session = await issueVendorSession(db, { businessId, account: created });
        return json({
          ok: true,
          session,
          vendorAccounts: nextAccounts.map(sanitizeVendorAccount),
        }, 201);
      }

      if (pathname === '/api/vendor/reset-password' && request.method === 'POST') {
        await seedDemoData(db, false);
        await syncCakevelysPricelist2026(db);
        const body = await request.json().catch(() => ({}));
        const businessId = String(body.businessId || 'tenant-cakevelys-demo').trim();
        const idClean = String(body.identifier || '').trim().toLowerCase();
        const newPass = String(body.newPassword || '');
        const authCodeClean = String(body.authCode || '').trim().toUpperCase();

        const attemptKey = `${getClientIp(request)}::authcode::global`;
        const rate = await checkRateLimit(db, attemptKey);
        if (rate.blocked) {
          return json(
            {
              ok: false,
              retryAfterSec: rate.retryAfterSec,
              lockedUntil: rate.lockedUntil,
              error: `Terlalu banyak percobaan kode otorisasi gagal. Coba lagi dalam ${rate.retryAfterSec} detik.`,
            },
            429
          );
        }

        const bizRow = await db.prepare('SELECT * FROM businesses WHERE id = ?').bind(businessId).first();
        if (!bizRow) return json({ ok: false, error: 'Toko vendor tidak ditemukan.' }, 404);

        const codeValid = await verifySecretHash(authCodeClean, getOwnerAuthHash(bizRow));
        if (!codeValid) {
          const fail = await recordAuthFailure(db, attemptKey);
          if (fail.locked) {
            return json(
              {
                ok: false,
                retryAfterSec: fail.retryAfterSec,
                lockedUntil: fail.lockedUntil,
                error: `Terlalu banyak percobaan kode otorisasi gagal. Coba lagi dalam ${fail.retryAfterSec} detik.`,
              },
              429
            );
          }
          return json({ ok: false, error: 'Kode otorisasi pemilik toko tidak valid.' }, 403);
        }

        if (!idClean) return json({ ok: false, error: 'Masukkan username/email vendor yang terdaftar.' }, 400);
        if (newPass.length < 6) return json({ ok: false, error: 'Kata sandi baru minimal 6 karakter.' }, 400);

        const rawAccounts = getRawVendorAccounts(bizRow);
        const matchedIdx = rawAccounts.findIndex(
          (acc) =>
            String(acc.username || '').trim().toLowerCase() === idClean ||
            (acc.alias && String(acc.alias).trim().toLowerCase() === idClean)
        );
        if (matchedIdx < 0) {
          return json({ ok: false, error: 'Akun vendor tersebut belum terdaftar di toko ini.' }, 404);
        }

        const matched = rawAccounts[matchedIdx];
        const nextHash = await sha256VendorSecret(newPass);
        const nextAccounts = rawAccounts.map((acc, idx) =>
          idx === matchedIdx ? { ...acc, passwordHash: nextHash } : acc
        );
        await db.batch([
          db.prepare('UPDATE businesses SET vendor_accounts_json = ? WHERE id = ?').bind(JSON.stringify(nextAccounts), businessId),
          db.prepare('DELETE FROM vendor_sessions WHERE account_id = ?').bind(matched.id),
        ]);

        await clearAuthFailures(db, attemptKey);
        return json({
          ok: true,
          username: matched.username,
          displayName: matched.displayName,
        });
      }

      // 3. Reset data awal (khusus Pemilik Toko)
      if (pathname === '/api/reset-demo' && request.method === 'POST') {
        const auth = await requireVendorAuth(request, db, null, { ownerOnly: true });
        if (!auth.ok) return auth.response;
        await seedDemoData(db, true);
        const data = await fetchFullState(db);
        return json({ ok: true, ...data });
      }

      // 4. Route tenant-scoped: /api/tenant/:businessId/...
      const tenantMatch = pathname.match(/^\/api\/tenant\/([^/]+)(\/.*)?$/);
      if (tenantMatch) {
        const businessId = decodeURIComponent(tenantMatch[1]);
        const subPath = tenantMatch[2] || '';
        const tenant = await verifyTenantExists(db, businessId);
        if (!tenant) {
          return json({ ok: false, error: 'Tenant bisnis tidak ditemukan.' }, 404);
        }

        // GET /api/tenant/:businessId/data
        if (subPath === '/data' && request.method === 'GET') {
          const [custRes, ordRes, cmpRes, supRes, invRes, purRes] = await db.batch([
            db.prepare('SELECT * FROM customers WHERE business_id = ? ORDER BY created_at DESC').bind(businessId),
            db.prepare('SELECT * FROM orders WHERE business_id = ? ORDER BY created_at DESC').bind(businessId),
            db.prepare('SELECT * FROM complaints WHERE business_id = ? ORDER BY created_at DESC').bind(businessId),
            db.prepare('SELECT * FROM suppliers WHERE business_id = ? ORDER BY created_at DESC').bind(businessId),
            db.prepare('SELECT * FROM inventory WHERE business_id = ? ORDER BY created_at DESC').bind(businessId),
            db.prepare('SELECT * FROM purchases WHERE business_id = ? ORDER BY created_at DESC').bind(businessId),
          ]);
          return json({
            ok: true,
            customers: (custRes.results || []).map(mapCustomerRow),
            orders: (ordRes.results || []).map(mapOrderRow),
            complaints: (cmpRes.results || []).map(mapComplaintRow),
            suppliers: (supRes.results || []).map(mapSupplierRow),
            inventory: (invRes.results || []).map(mapInventoryRow),
            purchases: (purRes.results || []).map(mapPurchaseRow),
          });
        }

        // POST /api/tenant/:businessId/vendor-accounts (khusus Pemilik Toko)
        if (subPath === '/vendor-accounts' && request.method === 'POST') {
          const auth = await requireVendorAuth(request, db, businessId, { ownerOnly: true });
          if (!auth.ok) return auth.response;

          const body = await request.json().catch(() => ({}));
          const action = String(body.action || '').trim();
          const current = await db.prepare('SELECT * FROM businesses WHERE id = ?').bind(businessId).first();
          const rawAccounts = getRawVendorAccounts(current);

          if (action === 'create') {
            const cleanName = String(body.displayName || '').trim();
            const cleanUser = String(body.username || '').trim().toLowerCase();
            const cleanPass = String(body.password || '');
            const cleanRole = body.role === 'owner' ? 'owner' : 'admin';
            if (cleanName.length < 2) return json({ ok: false, error: 'Nama vendor minimal 2 huruf.' }, 400);
            if (cleanUser.length < 4 || /\s/.test(cleanUser)) {
              return json({ ok: false, error: 'Username/email minimal 4 karakter tanpa spasi.' }, 400);
            }
            if (cleanPass.length < 6) return json({ ok: false, error: 'Kata sandi vendor minimal 6 karakter.' }, 400);
            if (
              rawAccounts.some(
                (acc) =>
                  String(acc.username || '').trim().toLowerCase() === cleanUser ||
                  (acc.alias && String(acc.alias).trim().toLowerCase() === cleanUser)
              )
            ) {
              return json({ ok: false, error: `Username "${cleanUser}" sudah terdaftar pada toko ini.` }, 409);
            }
            const created = {
              id: `vacc-${crypto.randomUUID().slice(0, 8)}`,
              username: cleanUser,
              alias: '',
              displayName: cleanName,
              role: cleanRole,
              active: true,
              passwordHash: await sha256VendorSecret(cleanPass),
            };
            const nextAccounts = [...rawAccounts, created];
            await db
              .prepare('UPDATE businesses SET vendor_accounts_json = ? WHERE id = ?')
              .bind(JSON.stringify(nextAccounts), businessId)
              .run();
            return json({
              ok: true,
              account: sanitizeVendorAccount(created),
              vendorAccounts: nextAccounts.map(sanitizeVendorAccount),
            }, 201);
          }

          if (action === 'change-password') {
            const targetId = String(body.accountId || '').trim();
            const newPass = String(body.newPassword || '');
            if (newPass.length < 6) return json({ ok: false, error: 'Kata sandi baru minimal 6 karakter.' }, 400);
            const targetIdx = rawAccounts.findIndex((a) => a.id === targetId);
            if (targetIdx < 0) return json({ ok: false, error: 'Akun vendor tidak ditemukan.' }, 404);
            const nextHash = await sha256VendorSecret(newPass);
            const nextAccounts = rawAccounts.map((acc, idx) =>
              idx === targetIdx ? { ...acc, passwordHash: nextHash } : acc
            );
            await db.batch([
              db.prepare('UPDATE businesses SET vendor_accounts_json = ? WHERE id = ?').bind(JSON.stringify(nextAccounts), businessId),
              db.prepare('DELETE FROM vendor_sessions WHERE account_id = ? AND token_hash != ?').bind(targetId, auth.session.tokenHash),
            ]);
            return json({ ok: true, vendorAccounts: nextAccounts.map(sanitizeVendorAccount) });
          }

          if (action === 'toggle') {
            const targetId = String(body.accountId || '').trim();
            if (targetId === auth.session.accountId) {
              return json({ ok: false, error: 'Tidak dapat menonaktifkan akun yang sedang login.' }, 400);
            }
            const target = rawAccounts.find((a) => a.id === targetId);
            if (!target) return json({ ok: false, error: 'Akun vendor tidak ditemukan.' }, 404);
            const nextActive = target.active === false;
            const nextAccounts = rawAccounts.map((acc) =>
              acc.id === targetId ? { ...acc, active: nextActive } : acc
            );
            const stmts = [
              db.prepare('UPDATE businesses SET vendor_accounts_json = ? WHERE id = ?').bind(JSON.stringify(nextAccounts), businessId),
            ];
            if (!nextActive) {
              stmts.push(db.prepare('DELETE FROM vendor_sessions WHERE account_id = ?').bind(targetId));
            }
            await db.batch(stmts);
            return json({ ok: true, vendorAccounts: nextAccounts.map(sanitizeVendorAccount) });
          }

          if (action === 'delete') {
            const targetId = String(body.accountId || '').trim();
            if (targetId === auth.session.accountId) {
              return json({ ok: false, error: 'Tidak dapat menghapus akun yang sedang login.' }, 400);
            }
            if (rawAccounts.length <= 1) {
              return json({ ok: false, error: 'Minimal harus tersisa satu akun vendor aktif.' }, 400);
            }
            const nextAccounts = rawAccounts.filter((acc) => acc.id !== targetId);
            await db.batch([
              db.prepare('UPDATE businesses SET vendor_accounts_json = ? WHERE id = ?').bind(JSON.stringify(nextAccounts), businessId),
              db.prepare('DELETE FROM vendor_sessions WHERE account_id = ?').bind(targetId),
            ]);
            return json({ ok: true, vendorAccounts: nextAccounts.map(sanitizeVendorAccount) });
          }

          if (action === 'rotate-auth-code') {
            const currentPass = String(body.currentPassword || '');
            const cleanNewCode = String(body.newAuthCode || '').trim().toUpperCase();
            if (cleanNewCode.length < 6) {
              return json({ ok: false, error: 'Kode otorisasi baru minimal 6 karakter.' }, 400);
            }
            const ownerAcc = rawAccounts.find((a) => a.id === auth.session.accountId);
            const passOk = ownerAcc ? await verifySecretHash(currentPass, ownerAcc.passwordHash) : false;
            if (!passOk) {
              return json({ ok: false, error: 'Kata sandi pemilik saat ini salah.' }, 403);
            }
            const nextAuthHash = await sha256VendorSecret(cleanNewCode);
            await db
              .prepare('UPDATE businesses SET owner_auth_hash = ? WHERE id = ?')
              .bind(nextAuthHash, businessId)
              .run();
            return json({ ok: true, vendorAccounts: rawAccounts.map(sanitizeVendorAccount) });
          }

          return json({ ok: false, error: 'Aksi manajemen akun vendor tidak dikenali.' }, 400);
        }

        // PATCH /api/tenant/:businessId/settings (vouchers: owner/admin; profil & QRIS: khusus owner)
        if (subPath === '/settings' && request.method === 'PATCH') {
          const body = await request.json().catch(() => ({}));
          const bodyKeys = Object.keys(body || {});
          const isVoucherOnlyPatch = bodyKeys.length > 0 && bodyKeys.every((k) => k === 'vouchers');
          const auth = await requireVendorAuth(request, db, businessId, { ownerOnly: !isVoucherOnlyPatch });
          if (!auth.ok) return auth.response;

          const current = await db.prepare('SELECT * FROM businesses WHERE id = ?').bind(businessId).first();
          await db
            .prepare(
              `UPDATE businesses
               SET name = ?, tagline = ?, whatsapp_number = ?, max_orders_per_day = ?, max_hours_per_day = ?,
                   payment_deadline_hours = ?, monthly_overhead_estimate = ?,
                   static_qris_string = ?, bank_fallback_info = ?, terms_text = ?, catalog_json = ?,
                   vouchers_json = ?
               WHERE id = ?`
            )
            .bind(
              body.name ?? current.name,
              body.tagline ?? current.tagline,
              body.whatsappNumber ?? current.whatsapp_number ?? '',
              Number(body.maxOrdersPerDay ?? current.max_orders_per_day),
              Number(body.maxHoursPerDay ?? current.max_hours_per_day),
              Number(body.paymentDeadlineHours ?? current.payment_deadline_hours),
              Number(body.monthlyOverheadEstimate ?? current.monthly_overhead_estimate),
              body.staticQrisString ?? current.static_qris_string,
              body.bankFallbackInfo ?? current.bank_fallback_info,
              body.termsText ?? current.terms_text,
              body.catalog ? JSON.stringify(body.catalog) : current.catalog_json,
              Array.isArray(body.vouchers) ? JSON.stringify(body.vouchers) : (current.vouchers_json || ''),
              businessId
            )
            .run();
          const updated = await db.prepare('SELECT * FROM businesses WHERE id = ?').bind(businessId).first();
          return json({ ok: true, tenant: mapBusinessRow(updated) });
        }

        // POST /api/tenant/:businessId/orders
        if (subPath === '/orders' && request.method === 'POST') {
          const throttle = await checkPublicWriteThrottle(db, request, 'orders', 20);
          if (!throttle.ok) return throttle.response;

          const body = await request.json().catch(() => ({}));
          if (!ISO_DATE_RE.test(String(body.deliveryDate || ''))) {
            return json({ ok: false, error: 'Format tanggal pengiriman tidak valid (YYYY-MM-DD).' }, 400);
          }
          if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 25) {
            return json({ ok: false, error: 'Daftar item pesanan harus berisi 1 sampai 25 item.' }, 400);
          }
          const refImgCheck = sanitizeReferenceImage(body.referenceImageUrl);
          if (!refImgCheck.ok) {
            return json({ ok: false, error: refImgCheck.error }, refImgCheck.status);
          }

          const cleanCustomerName = sanitizeText(body.customerName, 100) || 'Pelanggan';
          const cleanCustomerPhone = sanitizeText(body.customerPhone, 25);
          const cleanCustomerIg = sanitizeText(body.customerInstagram, 60) || '-';
          const cleanCustomerNotes = sanitizeText(body.customerNotes, 400);
          const cleanDeliveryAddress = sanitizeText(body.deliveryAddress, 300);
          const cleanDeliveryTime = sanitizeText(body.deliveryTime, 20) || '13:00';
          const cleanDeliveryMethod = sanitizeText(body.deliveryMethod, 120) || 'Kurir Instant';

          const existingCodesRes = await db
            .prepare('SELECT order_code FROM orders WHERE business_id = ?')
            .bind(businessId)
            .all();
          const existingCodeSet = new Set(
            (existingCodesRes.results || []).map((r) => String(r.order_code || '').toUpperCase())
          );
          let maxOrderSeq = existingCodeSet.size;
          for (const code of existingCodeSet) {
            const m = code.match(/-(\d+)$/);
            if (m) {
              const num = Number.parseInt(m[1], 10);
              if (!Number.isNaN(num) && num > maxOrderSeq) maxOrderSeq = num;
            }
          }
          const prefix = tenant.slug === 'cakevelys' ? 'CV' : 'TM';
          const requestedCode = sanitizeText(body.orderCode, 32).toUpperCase();
          let orderCode =
            requestedCode && !existingCodeSet.has(requestedCode)
              ? requestedCode
              : `${prefix}-2026-${String(maxOrderSeq + 1).padStart(3, '0')}`;
          let seqCursor = maxOrderSeq + 1;
          while (existingCodeSet.has(orderCode)) {
            seqCursor += 1;
            orderCode = `${prefix}-2026-${String(seqCursor).padStart(3, '0')}`;
          }
          const orderId = sanitizeText(body.id, 48) || `ord-${crypto.randomUUID().slice(0, 8)}`;

          let customerId = body.customerId ? sanitizeText(body.customerId, 48) : '';
          let createdCustomer = null;
          if (!customerId) {
            const ig = cleanCustomerIg;
            const existingCust = cleanCustomerPhone && cleanCustomerPhone !== '-'
              ? await db.prepare('SELECT * FROM customers WHERE business_id = ? AND phone = ?').bind(businessId, cleanCustomerPhone).first()
              : (ig !== '-' ? await db.prepare('SELECT * FROM customers WHERE business_id = ? AND lower(instagram_handle) = lower(?)').bind(businessId, ig).first() : null);
            if (existingCust) {
              customerId = existingCust.id;
            } else {
              customerId = `cust-${crypto.randomUUID().slice(0, 8)}`;
              await db
                .prepare('INSERT INTO customers (id, business_id, name, instagram_handle, phone, notes) VALUES (?, ?, ?, ?, ?, ?)')
                .bind(customerId, businessId, cleanCustomerName, ig, cleanCustomerPhone || '-', cleanCustomerNotes)
                .run();
              createdCustomer = mapCustomerRow({
                id: customerId,
                business_id: businessId,
                name: cleanCustomerName,
                instagram_handle: ig,
                phone: cleanCustomerPhone || '-',
                notes: cleanCustomerNotes,
              });
            }
          }

          const basePrice = Math.max(0, Number(body.pricing?.basePrice) || 0);
          const designFee = Math.max(0, Number(body.pricing?.designFee) || 0);
          const deliveryFee = Math.max(0, Number(body.pricing?.deliveryFee) || 0);
          const addonsFee = Math.max(0, Number(body.pricing?.addonsFee) || 0);
          const requestedVoucherCode = String(body.pricing?.voucherCode || '').trim().toUpperCase();
          let voucherCode = '';
          let discountAmount = 0;

          if (requestedVoucherCode) {
            const bizRow = await db
              .prepare('SELECT slug, vouchers_json FROM businesses WHERE id = ?')
              .bind(businessId)
              .first();
            const currentVouchers =
              bizRow?.vouchers_json && String(bizRow.vouchers_json).trim() !== ''
                ? safeJsonParse(bizRow.vouchers_json, defaultVouchersForSlug(bizRow?.slug))
                : defaultVouchersForSlug(bizRow?.slug);
            const matchedVoucher = currentVouchers.find(
              (v) =>
                String(v.code || '').toUpperCase() === requestedVoucherCode &&
                v.active !== false &&
                (Number(v.usedCount) || 0) < (Number(v.maxQuota) || 1)
            );
            if (matchedVoucher) {
              voucherCode = requestedVoucherCode;
              const maxAllowedDiscount = Math.round(((basePrice + designFee + addonsFee) * (Number(matchedVoucher.percent) || 0)) / 100);
              discountAmount = Math.min(maxAllowedDiscount, Math.max(0, Number(body.pricing?.discountAmount) || maxAllowedDiscount));
            }
          }

          const pricing = {
            basePrice,
            designFee,
            deliveryFee,
            addonsFee,
            discountAmount,
            voucherCode,
            total: Math.max(0, basePrice + designFee + deliveryFee + addonsFee - discountAmount),
          };

          const items = (body.items || []).map((item) => ({
            ...item,
            inscription: item.inscription || item.cakeText || '',
            cakeText: item.cakeText || item.inscription || '',
            estimatedHours: Number(item.estimatedHours) || estimateHours(item.category, item.complexity),
          }));

          const isSameDay = body.deliveryDate === offsetDate(0) ? 1 : 0;
          const createdAt = body.createdAt || new Date().toISOString();

          await db
            .prepare(
              `INSERT INTO orders (id, business_id, order_code, customer_id, customer_name, customer_instagram, customer_phone, delivery_address, delivery_date, delivery_time, delivery_method, is_same_day, items_json, reference_image_url, pricing_json, payment_status, payment_deadline, payment_proof_name, order_status, reschedule_history_json, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
            )
            .bind(
              orderId,
              businessId,
              orderCode,
              customerId,
              cleanCustomerName,
              cleanCustomerIg,
              cleanCustomerPhone,
              cleanDeliveryAddress,
              body.deliveryDate,
              cleanDeliveryTime,
              cleanDeliveryMethod,
              isSameDay,
              JSON.stringify(items),
              refImgCheck.value,
              JSON.stringify(pricing),
              'pending_payment',
              sanitizeText(body.paymentDeadline, 40) || `${offsetDate(0)} 23:59`,
              '',
              'unprocessed',
              '[]',
              createdAt
            )
            .run();

          let updatedVouchers = null;
          if (voucherCode) {
            const bizRow = await db
              .prepare('SELECT slug, vouchers_json FROM businesses WHERE id = ?')
              .bind(businessId)
              .first();
            const currentVouchers =
              bizRow?.vouchers_json && String(bizRow.vouchers_json).trim() !== ''
                ? safeJsonParse(bizRow.vouchers_json, defaultVouchersForSlug(bizRow?.slug))
                : defaultVouchersForSlug(bizRow?.slug);
            const nextVouchers = currentVouchers.map((v) =>
              String(v.code || '').toUpperCase() === voucherCode
                ? { ...v, usedCount: (Number(v.usedCount) || 0) + 1 }
                : v
            );
            updatedVouchers = nextVouchers;
            await db
              .prepare('UPDATE businesses SET vouchers_json = ? WHERE id = ?')
              .bind(JSON.stringify(nextVouchers), businessId)
              .run();
          }

          const inserted = await db
            .prepare('SELECT * FROM orders WHERE id = ? AND business_id = ?')
            .bind(orderId, businessId)
            .first();
          return json({ ok: true, order: mapOrderRow(inserted), customer: createdCustomer, vouchers: updatedVouchers }, 201);
        }

        // PATCH /api/tenant/:businessId/orders/:orderId/(payment-proof|verify|expire|status|reschedule)
        const orderActionMatch = subPath.match(/^\/orders\/([^/]+)\/(payment-proof|verify|expire|status|reschedule)$/);
        if (orderActionMatch && request.method === 'PATCH') {
          const orderId = decodeURIComponent(orderActionMatch[1]);
          const action = orderActionMatch[2];
          if (action !== 'payment-proof') {
            const auth = await requireVendorAuth(request, db, businessId);
            if (!auth.ok) return auth.response;
          }
          const body = await request.json().catch(() => ({}));
          const existing = await db
            .prepare('SELECT * FROM orders WHERE id = ? AND business_id = ?')
            .bind(orderId, businessId)
            .first();
          if (!existing) return json({ ok: false, error: 'Pesanan tidak ditemukan pada toko ini.' }, 404);

          if (action === 'payment-proof') {
            const throttle = await checkPublicWriteThrottle(db, request, 'proof', 20);
            if (!throttle.ok) return throttle.response;
            if (existing.payment_status === 'paid' || existing.payment_status === 'expired') {
              return json({ ok: false, error: 'Bukti pembayaran tidak dapat diubah untuk pesanan yang sudah lunas atau kedaluwarsa.' }, 400);
            }
            const proofCheck = sanitizeProofPayload(body.proofName);
            if (!proofCheck.ok) {
              return json({ ok: false, error: proofCheck.error }, proofCheck.status);
            }
            await db
              .prepare('UPDATE orders SET payment_proof_name = ?, payment_status = ? WHERE id = ? AND business_id = ?')
              .bind(proofCheck.value, 'waiting_verification', orderId, businessId)
              .run();
          } else if (action === 'verify') {
            await db
              .prepare('UPDATE orders SET payment_status = ?, verified_at = ? WHERE id = ? AND business_id = ?')
              .bind('paid', new Date().toISOString(), orderId, businessId)
              .run();
          } else if (action === 'expire') {
            if (existing.payment_status !== 'paid') {
              await db
                .prepare('UPDATE orders SET payment_status = ? WHERE id = ? AND business_id = ?')
                .bind('expired', orderId, businessId)
                .run();
            }
          } else if (action === 'status') {
            const nextStatus = String(body.nextStatus || '');
            if (!ALLOWED_ORDER_STATUSES.has(nextStatus)) {
              return json({ ok: false, error: 'Status produksi pesanan tidak valid.' }, 400);
            }
            if (existing.payment_status !== 'paid') {
              return json({ ok: false, error: 'Verifikasi pembayaran Lunas terlebih dahulu sebelum mengubah status dapur.' }, 400);
            }
            const KITCHEN_FLOW = ['unprocessed', 'in_progress', 'ready_to_deliver', 'completed'];
            const curIdx = KITCHEN_FLOW.indexOf(String(existing.order_status || 'unprocessed'));
            const nextIdx = KITCHEN_FLOW.indexOf(nextStatus);
            if (curIdx >= 0 && nextIdx !== curIdx && nextIdx !== curIdx + 1) {
              return json({ ok: false, error: 'Urutan status dapur harus berurutan.' }, 400);
            }
            await db
              .prepare('UPDATE orders SET order_status = ? WHERE id = ? AND business_id = ?')
              .bind(nextStatus, orderId, businessId)
              .run();
          } else if (action === 'reschedule') {
            const nextDate = String(body.newDate || '').trim();
            if (!ISO_DATE_RE.test(nextDate) || nextDate < offsetDate(1)) {
              return json({ ok: false, error: 'Tanggal ubah jadwal harus berformat YYYY-MM-DD dan minimal H+1 (besok).' }, 400);
            }
            const history = safeJsonParse(existing.reschedule_history_json, []);
            history.push({
              fromDate: existing.delivery_date,
              toDate: nextDate,
              reason: sanitizeText(body.reason, 240),
              changedAt: new Date().toISOString(),
            });
            await db
              .prepare('UPDATE orders SET delivery_date = ?, is_same_day = ?, reschedule_history_json = ? WHERE id = ? AND business_id = ?')
              .bind(nextDate, nextDate === offsetDate(0) ? 1 : 0, JSON.stringify(history), orderId, businessId)
              .run();
          }

          const updated = await db
            .prepare('SELECT * FROM orders WHERE id = ? AND business_id = ?')
            .bind(orderId, businessId)
            .first();
          return json({ ok: true, order: mapOrderRow(updated) });
        }

        // POST /api/tenant/:businessId/customers
        if (subPath === '/customers' && request.method === 'POST') {
          const auth = await requireVendorAuth(request, db, businessId);
          if (!auth.ok) return auth.response;
          const body = await request.json();
          const id = body.id || `cust-${crypto.randomUUID().slice(0, 8)}`;
          await db
            .prepare('INSERT INTO customers (id, business_id, name, instagram_handle, phone, notes) VALUES (?, ?, ?, ?, ?, ?)')
            .bind(id, businessId, body.name, body.instagramHandle || '-', body.phone || '-', body.notes || '')
            .run();
          const row = await db.prepare('SELECT * FROM customers WHERE id = ? AND business_id = ?').bind(id, businessId).first();
          return json({ ok: true, customer: mapCustomerRow(row) }, 201);
        }

        // POST /api/tenant/:businessId/complaints
        if (subPath === '/complaints' && request.method === 'POST') {
          const optAuth = await requireVendorAuth(request, db, businessId);
          const isVendor = optAuth.ok;
          if (!isVendor) {
            const throttle = await checkPublicWriteThrottle(db, request, 'complaints', 15);
            if (!throttle.ok) return throttle.response;
          }
          const body = await request.json().catch(() => ({}));
          const id = sanitizeText(body.id, 48) || `cmp-${crypto.randomUUID().slice(0, 8)}`;
          const safeResType = body.resolutionType === 'remake' ? 'remake' : 'refund_20';
          const orderRow = await db
            .prepare('SELECT id, order_code, customer_id, customer_name, payment_status, pricing_json FROM orders WHERE id = ? AND business_id = ?')
            .bind(sanitizeText(body.orderId, 64), businessId)
            .first();

          if (!isVendor) {
            if (!orderRow) {
              return json({ ok: false, error: 'Pesanan terkait komplain tidak ditemukan.' }, 404);
            }
            if (orderRow.payment_status !== 'paid') {
              return json({ ok: false, error: 'Komplain produksi hanya berlaku untuk pesanan yang sudah terverifikasi Lunas.' }, 400);
            }
          }

          let safeComp = isVendor ? Math.max(0, Number(body.compensationAmount) || 0) : 0;
          if (!isVendor && safeResType === 'refund_20' && orderRow) {
            const orderPricing = safeJsonParse(orderRow.pricing_json, {});
            const eligibleBase = Math.max(0, Number(orderPricing.basePrice) || 0) + Math.max(0, Number(orderPricing.designFee) || 0);
            safeComp = Math.round(eligibleBase * 0.2);
          }

          const safeStatus = isVendor ? (body.status === 'resolved' ? 'resolved' : 'open') : 'open';
          const resolvedOrderId = orderRow ? orderRow.id : sanitizeText(body.orderId, 64);
          const resolvedOrderCode = orderRow ? orderRow.order_code : sanitizeText(body.orderCode, 32);
          const resolvedCustomerId = orderRow ? (orderRow.customer_id || '') : sanitizeText(body.customerId, 48);
          const resolvedCustomerName = orderRow ? orderRow.customer_name : sanitizeText(body.customerName, 100);
          const safeCategory = sanitizeText(body.category, 80) || 'Lainnya';
          const safeDescription = sanitizeText(body.description, 800);

          await db
            .prepare(
              `INSERT INTO complaints (id, business_id, order_id, order_code, customer_id, customer_name, category, description, resolution_type, compensation_amount, status, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
            )
            .bind(
              id,
              businessId,
              resolvedOrderId,
              resolvedOrderCode,
              resolvedCustomerId,
              resolvedCustomerName,
              safeCategory,
              safeDescription,
              safeResType,
              safeComp,
              safeStatus,
              offsetDate(0)
            )
            .run();
          const row = await db.prepare('SELECT * FROM complaints WHERE id = ? AND business_id = ?').bind(id, businessId).first();
          return json({ ok: true, complaint: mapComplaintRow(row) }, 201);
        }

        // PATCH /api/tenant/:businessId/complaints/:id/resolve
        const cmpMatch = subPath.match(/^\/complaints\/([^/]+)\/resolve$/);
        if (cmpMatch && request.method === 'PATCH') {
          const auth = await requireVendorAuth(request, db, businessId);
          if (!auth.ok) return auth.response;
          const cmpId = decodeURIComponent(cmpMatch[1]);
          const body = await request.json().catch(() => ({}));
          const existing = await db
            .prepare('SELECT * FROM complaints WHERE id = ? AND business_id = ?')
            .bind(cmpId, businessId)
            .first();
          if (!existing) return json({ ok: false, error: 'Komplain tidak ditemukan.' }, 404);
          await db
            .prepare('UPDATE complaints SET status = ?, compensation_amount = ?, description = ? WHERE id = ? AND business_id = ?')
            .bind(
              'resolved',
              Number(body.compensationAmount ?? existing.compensation_amount),
              body.description ?? existing.description,
              cmpId,
              businessId
            )
            .run();
          const updated = await db.prepare('SELECT * FROM complaints WHERE id = ? AND business_id = ?').bind(cmpId, businessId).first();
          return json({ ok: true, complaint: mapComplaintRow(updated) });
        }

        // POST /api/tenant/:businessId/suppliers
        if (subPath === '/suppliers' && request.method === 'POST') {
          const auth = await requireVendorAuth(request, db, businessId);
          if (!auth.ok) return auth.response;
          const body = await request.json();
          const id = body.id || `sup-${crypto.randomUUID().slice(0, 8)}`;
          await db
            .prepare('INSERT INTO suppliers (id, business_id, name, channel, lead_time_days, is_backup, contact, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
            .bind(
              id,
              businessId,
              body.name,
              body.channel || 'offline',
              Number(body.leadTimeDays) || 0,
              body.isBackup ? 1 : 0,
              body.contact || '-',
              body.notes || ''
            )
            .run();
          const row = await db.prepare('SELECT * FROM suppliers WHERE id = ? AND business_id = ?').bind(id, businessId).first();
          return json({ ok: true, supplier: mapSupplierRow(row) }, 201);
        }

        // POST /api/tenant/:businessId/inventory
        if (subPath === '/inventory' && request.method === 'POST') {
          const auth = await requireVendorAuth(request, db, businessId);
          if (!auth.ok) return auth.response;
          const body = await request.json();
          const id = body.id || `inv-${crypto.randomUUID().slice(0, 8)}`;
          await db
            .prepare('INSERT INTO inventory (id, business_id, name, unit, current_stock, min_threshold, primary_supplier_id, backup_supplier_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
            .bind(
              id,
              businessId,
              body.name,
              body.unit || 'pcs',
              Number(body.currentStock) || 0,
              Number(body.minThreshold) || 1,
              body.primarySupplierId || '',
              body.backupSupplierId || ''
            )
            .run();
          const row = await db.prepare('SELECT * FROM inventory WHERE id = ? AND business_id = ?').bind(id, businessId).first();
          return json({ ok: true, item: mapInventoryRow(row) }, 201);
        }

        // PATCH /api/tenant/:businessId/inventory/:itemId
        const invMatch = subPath.match(/^\/inventory\/([^/]+)$/);
        if (invMatch && request.method === 'PATCH') {
          const auth = await requireVendorAuth(request, db, businessId);
          if (!auth.ok) return auth.response;
          const itemId = decodeURIComponent(invMatch[1]);
          const body = await request.json();
          await db
            .prepare('UPDATE inventory SET current_stock = ? WHERE id = ? AND business_id = ?')
            .bind(Math.max(0, Number(body.currentStock) || 0), itemId, businessId)
            .run();
          const row = await db.prepare('SELECT * FROM inventory WHERE id = ? AND business_id = ?').bind(itemId, businessId).first();
          return json({ ok: true, item: row ? mapInventoryRow(row) : null });
        }

        // POST /api/tenant/:businessId/purchases
        if (subPath === '/purchases' && request.method === 'POST') {
          const auth = await requireVendorAuth(request, db, businessId);
          if (!auth.ok) return auth.response;
          const body = await request.json();
          const id = body.id || `pur-${crypto.randomUUID().slice(0, 8)}`;
          const status = body.status || 'ordered';
          const items = body.items || [];
          await db
            .prepare('INSERT INTO purchases (id, business_id, supplier_id, supplier_name, date, receipt_number, items_json, total_cost, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
            .bind(
              id,
              businessId,
              body.supplierId || '',
              body.supplierName,
              body.date || offsetDate(0),
              body.receiptNumber || '-',
              JSON.stringify(items),
              Number(body.totalCost) || 0,
              status
            )
            .run();

          if (status === 'received' && items.length > 0) {
            const updates = items
              .filter((it) => it.inventoryId)
              .map((it) =>
                db
                  .prepare('UPDATE inventory SET current_stock = current_stock + ? WHERE id = ? AND business_id = ?')
                  .bind(Number(it.qty) || 0, it.inventoryId, businessId)
              );
            if (updates.length > 0) await db.batch(updates);
          }

          const row = await db.prepare('SELECT * FROM purchases WHERE id = ? AND business_id = ?').bind(id, businessId).first();
          return json({ ok: true, purchase: mapPurchaseRow(row) }, 201);
        }

        // PATCH /api/tenant/:businessId/purchases/:purchaseId/receive
        const purMatch = subPath.match(/^\/purchases\/([^/]+)\/receive$/);
        if (purMatch && request.method === 'PATCH') {
          const auth = await requireVendorAuth(request, db, businessId);
          if (!auth.ok) return auth.response;
          const purId = decodeURIComponent(purMatch[1]);
          const existing = await db
            .prepare('SELECT * FROM purchases WHERE id = ? AND business_id = ?')
            .bind(purId, businessId)
            .first();
          if (!existing) return json({ ok: false, error: 'Transaksi pembelian tidak ditemukan.' }, 404);
          if (existing.status !== 'received') {
            const items = safeJsonParse(existing.items_json, []);
            const stmts = [
              db.prepare('UPDATE purchases SET status = ? WHERE id = ? AND business_id = ?').bind('received', purId, businessId),
              ...items
                .filter((it) => it.inventoryId)
                .map((it) =>
                  db
                    .prepare('UPDATE inventory SET current_stock = current_stock + ? WHERE id = ? AND business_id = ?')
                    .bind(Number(it.qty) || 0, it.inventoryId, businessId)
                ),
            ];
            await db.batch(stmts);
          }
          const updated = await db.prepare('SELECT * FROM purchases WHERE id = ? AND business_id = ?').bind(purId, businessId).first();
          return json({ ok: true, purchase: mapPurchaseRow(updated) });
        }
      }

      return json({ ok: false, error: 'Endpoint API tidak ditemukan.' }, 404);
    } catch (err) {
      console.error('[cakevelys-worker-error]', err?.message || err);
      return json({ ok: false, error: 'Terjadi gangguan internal pada server. Silakan coba beberapa saat lagi.' }, 500);
    }
  },
};

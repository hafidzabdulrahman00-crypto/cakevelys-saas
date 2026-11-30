/**
 * Cloudflare Worker API untuk Cakevelys SaaS (Workers + Static Assets + D1)
 * - Seluruh endpoint /api/* membaca & menyimpan data ke Cloudflare D1 (binding: env.DB).
 * - Seluruh query ke tabel bisnis wajib memakai parameterized SQL dengan filter business_id.
 * - Catatan Go-Live: saat login akun resmi diaktifkan, business_id diambil dari sesi login
 *   terverifikasi di sisi server (bukan hanya dari parameter URL/header).
 */

function serializeTlv(tag, value) {
  const strVal = String(value);
  return `${tag}${String(strVal.length).padStart(2, '0')}${strVal}`;
}

function calculateCrc16Ccitt(payload) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function buildDemoStaticQris() {
  const merchant26 =
    serializeTlv('00', 'ID.DEMO.SIM') +
    serializeTlv('01', '936000000000000001') +
    serializeTlv('02', 'DEMO000001') +
    serializeTlv('03', 'UMI');
  const merchant51 =
    serializeTlv('00', 'ID.CO.QRIS.WWW') +
    serializeTlv('02', 'ID1020000000001') +
    serializeTlv('03', 'UMI');
  const body =
    serializeTlv('00', '01') +
    serializeTlv('01', '11') +
    serializeTlv('26', merchant26) +
    serializeTlv('51', merchant51) +
    serializeTlv('52', '5462') +
    serializeTlv('53', '360') +
    serializeTlv('58', 'ID') +
    serializeTlv('59', 'CAKEVELYS STUDIO') +
    serializeTlv('60', 'SEMARANG') +
    serializeTlv('61', '50269') +
    '6304';
  return `${body}${calculateCrc16Ccitt(body)}`;
}

const DEMO_STATIC_QRIS = buildDemoStaticQris();

const CAKEVELYS_PRICELIST_2026 = [
  {
    id: 'cake-10',
    category: 'Cake',
    name: 'Custom Cake 10 cm (Bento)',
    sizeLabel: '10 cm (Bento)',
    basePrice: 58000,
    needsCar: false,
    imageUrl: '/images/pricelist/cake-10cm.jpg',
    timeNote: 'Estimasi 3,5 sampai 5 jam',
    description: 'Bento cake ukuran 10 cm dengan pilihan bentuk bulat atau hati, gratis pisau kue dan kartu ucapan.',
  },
  {
    id: 'cake-12',
    category: 'Cake',
    name: 'Custom Cake 12 cm',
    sizeLabel: '12 cm',
    basePrice: 78000,
    needsCar: false,
    imageUrl: '/images/pricelist/cake-12cm.jpg',
    timeNote: 'Estimasi 3,5 sampai 5 jam',
    description: 'Custom cake ukuran 12 cm dengan tiga pilihan rasa sponge cake, gratis pisau kue dan kartu ucapan.',
  },
  {
    id: 'cake-14',
    category: 'Cake',
    name: 'Custom Cake 14 cm',
    sizeLabel: '14 cm',
    basePrice: 110000,
    needsCar: false,
    imageUrl: '/images/pricelist/cake-14cm.jpg',
    timeNote: 'Estimasi 4 sampai 5,5 jam',
    description: 'Custom cake ukuran 14 cm favorit untuk perayaan spesial, sudah termasuk pisau kue dan kartu ucapan gratis.',
  },
  {
    id: 'cake-16',
    category: 'Cake',
    name: 'Custom Cake 16 cm',
    sizeLabel: '16 cm',
    basePrice: 150000,
    needsCar: true,
    imageUrl: '/images/pricelist/cake-16cm.jpg',
    timeNote: 'Estimasi 4,5 sampai 6 jam',
    description: 'Custom cake ukuran 16 cm. Tolong gunakan pengiriman mobil atau ambil langsung di tempat.',
  },
  {
    id: 'cake-18',
    category: 'Cake',
    name: 'Custom Cake 18 cm',
    sizeLabel: '18 cm',
    basePrice: 180000,
    needsCar: true,
    imageUrl: '/images/pricelist/cake-18cm.jpg',
    timeNote: 'Estimasi 5 sampai 6 jam',
    description: 'Custom cake ukuran 18 cm untuk momen bersama keluarga. Tolong gunakan pengiriman mobil atau ambil langsung di tempat.',
  },
  {
    id: 'cake-custom',
    category: 'Cake',
    name: 'Custom Cake Ukuran Khusus',
    sizeLabel: 'Custom Size',
    basePrice: 200000,
    priceLabel: 'Mulai Rp200.000++',
    needsCar: true,
    imageUrl: '/images/pricelist/cake-custom.jpg',
    timeNote: 'Estimasi 5 sampai 6 jam',
    description: 'Custom cake ukuran besar atau bertingkat mulai dari Rp200.000 ke atas. Tolong gunakan pengiriman mobil atau ambil langsung di tempat.',
  },
  {
    id: 'cookie-12',
    category: 'Cookies',
    name: 'Custom Cookie 12 cm (Bento)',
    sizeLabel: '12 cm (Bento)',
    basePrice: 45000,
    needsCar: false,
    imageUrl: '/images/pricelist/cookie-12cm.jpg',
    timeNote: 'Estimasi 1 sampai 2 jam',
    description: 'Bento soft cookie ukuran 12 cm dengan enam pilihan rasa, sudah termasuk pisau kue dan kartu ucapan gratis.',
  },
  {
    id: 'cookie-18',
    category: 'Cookies',
    name: 'Custom Cookie 18 cm (Giant)',
    sizeLabel: '18 cm (Giant)',
    basePrice: 78000,
    needsCar: false,
    imageUrl: '/images/pricelist/cookie-18cm.jpg',
    timeNote: 'Estimasi 1,5 sampai 2 jam',
    description: 'Giant soft cookie ukuran 18 cm dengan dekorasi custom, sudah termasuk pisau kue dan kartu ucapan gratis.',
  },
  {
    id: 'cookie-custom',
    category: 'Cookies',
    name: 'Custom Cookie Ukuran Khusus',
    sizeLabel: 'Custom Size',
    basePrice: 150000,
    priceLabel: 'Mulai Rp150.000++',
    needsCar: false,
    imageUrl: '/images/pricelist/cookie-custom.jpg',
    timeNote: 'Estimasi 2 jam',
    description: 'Custom cookie susun atau ukuran khusus mulai dari Rp150.000 ke atas dengan enam pilihan rasa.',
  },
  {
    id: 'mentai-10',
    category: 'Mentai Cake',
    name: 'Custom Mentai Cake 10 cm',
    sizeLabel: '10 cm',
    basePrice: 50000,
    chickenExtra: 5000,
    needsCar: false,
    imageUrl: '/images/pricelist/mentai-10cm.jpg',
    timeNote: 'Estimasi 1 sampai 1,5 jam',
    description: 'Mentai cake gurih ukuran 10 cm dengan pilihan Crabstick Rp50.000 atau Chicken Rp55.000.',
  },
  {
    id: 'mentai-14',
    category: 'Mentai Cake',
    name: 'Custom Mentai Cake 14 cm',
    sizeLabel: '14 cm',
    basePrice: 100000,
    chickenExtra: 10000,
    needsCar: true,
    imageUrl: '/images/pricelist/mentai-14cm.jpg',
    timeNote: 'Estimasi 1,5 sampai 2 jam',
    description: 'Mentai cake gurih ukuran 14 cm dengan pilihan Crabstick Rp100.000 atau Chicken Rp110.000. Tolong gunakan mobil atau ambil langsung di tempat.',
  },
];

const CAKEVELYS_TAGLINE_2026 = 'Custom Cake, Custom Cookie, dan Custom Mentai Cake di Banyumanik, Semarang.';

const CAKEVELYS_TERMS_2026 =
  '1. Tolong jaga komitmen pemesanan dan hindari pembatalan sepihak.\n2. Semua pemesanan resmi dapat dilakukan lewat portal ini atau DM Instagram @cakevelys.\n3. Harga tertera belum termasuk biaya desain. Tolong tanyakan atau konsultasikan biaya desain terlebih dahulu.\n4. Semua desain dan gambar tidak bisa seratus persen sama dengan referensi karena produk dibuat secara handmade.\n5. Kami tidak menerima tambahan atau perubahan desain pada hari pengerjaan.\n6. Tolong lakukan pemesanan paling lambat satu hari sebelum acara. Pemesanan di hari yang sama tetap dapat dilayani sesuai ketersediaan stok.\n7. Ketahanan produk: Cake bertahan kurang lebih 5 hari di dalam kulkas, Cookies bertahan 2 minggu di dalam kulkas, dan Mentai Cake bertahan 1 hari di suhu ruang atau 2 hari di dalam kulkas.\n8. Untuk Cake ukuran 16 cm ke atas serta Mentai Cake ukuran 14 cm, tolong gunakan pengiriman mobil atau ambil langsung di tempat. Apabila tetap memilih pengiriman motor, segala kerusakan berada di luar tanggung jawab kami.\n9. Semua pembayaran yang sudah dilakukan bersifat lunas dan tidak dapat dibatalkan maupun dikembalikan.';

const PRODUCT_TIME_ESTIMATES = {
  Cake: { sederhana: 3.5, simple: 3.5, sedang: 4.5, rumit: 6.0 },
  Cookies: { sederhana: 1.0, simple: 1.0, sedang: 1.5, rumit: 2.0 },
  'Mentai Cake': { sederhana: 1.0, simple: 1.0, sedang: 1.5, rumit: 2.0 },
};

function offsetDate(daysFromToday) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function estimateHours(category, complexity = 'sedang') {
  const table = PRODUCT_TIME_ESTIMATES[category] || PRODUCT_TIME_ESTIMATES.Cake;
  return table[complexity] || 2;
}

const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
};

function withSecurityHeaders(response) {
  const next = new Response(response.body, response);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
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

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function mapBusinessRow(row) {
  const isCakevelys = row.slug === 'cakevelys';
  const handle = row.instagram_handle || (isCakevelys ? '@cakevelys' : '@dapurmelati.demo');
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    tagline: row.tagline || '',
    ownerName: row.owner_name || '',
    instagramHandle: handle,
    instagram: handle.replace(/^@/, ''),
    city: isCakevelys ? 'Banyumanik, Semarang' : 'Semarang',
    pickupAddress: isCakevelys
      ? 'Banyumanik, Semarang (Cek "Cakevelys" di Google Maps)'
      : 'Studio Dapur Melati (Simulasi Tenant B)',
    mapsUrl: isCakevelys ? 'https://share.google/IE0uQyELsgOeJ95qe' : '',
    maxOrdersPerDay: Number(row.max_orders_per_day) || 5,
    maxHoursPerDay: Number(row.max_hours_per_day) || 9,
    paymentDeadlineHours: Number(row.payment_deadline_hours) || 6,
    monthlyOverheadEstimate: Number(row.monthly_overhead_estimate) || 0,
    staticQrisString: row.static_qris_string || DEMO_STATIC_QRIS,
    bankFallbackInfo: row.bank_fallback_info || '',
    termsText: row.terms_text || '',
    catalog: safeJsonParse(row.catalog_json, []),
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
  ];
  await db.batch(statements.map((sql) => db.prepare(sql)));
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
  const melatiCatalog = [
    { id: 'cat-m1', category: 'Cake', name: 'Bento Cake 10 cm', basePrice: 75000, timeNote: '±2–3 jam' },
    { id: 'cat-m2', category: 'Cookies', name: 'Soft Cookies Gift Box', basePrice: 65000, timeNote: '±1 jam' },
  ];

  const termsCakevelys = CAKEVELYS_TERMS_2026;
  const termsMelati =
    '1. Pembayaran lunas di muka.\n2. Tidak melayani pembatalan sepihak.\n3. Ubah jadwal maksimal H-1.';

  await db.batch([
    db
      .prepare(
        `INSERT INTO businesses (id, name, slug, tagline, owner_name, instagram_handle, max_orders_per_day, max_hours_per_day, payment_deadline_hours, monthly_overhead_estimate, static_qris_string, bank_fallback_info, terms_text, catalog_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        'tenant-cakevelys-demo',
        'Cakevelys (Demo Simulasi)',
        'cakevelys',
        CAKEVELYS_TAGLINE_2026,
        'Kak Namira (Simulasi)',
        '@cakevelys',
        5,
        9,
        6,
        350000,
        DEMO_STATIC_QRIS,
        'Transfer Bank Simulasi 0000-1234-5678 a.n. Cakevelys Demo',
        termsCakevelys,
        JSON.stringify(cakevelysCatalog)
      ),
    db
      .prepare(
        `INSERT INTO businesses (id, name, slug, tagline, owner_name, instagram_handle, max_orders_per_day, max_hours_per_day, payment_deadline_hours, monthly_overhead_estimate, static_qris_string, bank_fallback_info, terms_text, catalog_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        'tenant-melati-demo',
        'Dapur Melati (Demo Multi-Tenant B)',
        'dapur-melati',
        'Studio Bento Cake & Tart Rumahan (Contoh Tenant Lain)',
        'Siti Simulasi',
        '@dapurmelati.demo',
        6,
        10,
        4,
        250000,
        DEMO_STATIC_QRIS,
        'Transfer Bank Simulasi 9999-8888-7777 a.n. Dapur Melati Demo',
        termsMelati,
        JSON.stringify(melatiCatalog)
      ),

    // Customers (100% fiktif)
    db
      .prepare('INSERT INTO customers (id, business_id, name, instagram_handle, phone, notes) VALUES (?, ?, ?, ?, ?, ?)')
      .bind('cust-1', 'tenant-cakevelys-demo', 'Rina Contoh', '@rina.contoh', '0812-0000-0101', 'Suka rasa cokelat tidak terlalu manis (data fiktif).'),
    db
      .prepare('INSERT INTO customers (id, business_id, name, instagram_handle, phone, notes) VALUES (?, ?, ?, ?, ?, ?)')
      .bind('cust-2', 'tenant-cakevelys-demo', 'Budi Simulasi', '@budi.simulasi', '0812-0000-0102', 'Sering pesan untuk acara kantor (data fiktif).'),
    db
      .prepare('INSERT INTO customers (id, business_id, name, instagram_handle, phone, notes) VALUES (?, ?, ?, ?, ?, ?)')
      .bind('cust-3', 'tenant-cakevelys-demo', 'Dina Fiktif', '@dina.fiktif', '0812-0000-0103', 'Alergi kacang (data fiktif).'),
    db
      .prepare('INSERT INTO customers (id, business_id, name, instagram_handle, phone, notes) VALUES (?, ?, ?, ?, ?, ?)')
      .bind('cust-m1', 'tenant-melati-demo', 'Andi Tenant B', '@andi.tenantb', '0813-0000-0201', 'Pelanggan contoh khusus Dapur Melati.'),

    // Orders (100% fiktif)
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
        'Rina Contoh',
        '@rina.contoh',
        tomorrow,
        '14:00',
        'Kurir Instant',
        0,
        JSON.stringify([
          {
            category: 'Cake',
            name: 'Custom Cake 16 cm',
            flavor: 'Cokelat Belgian',
            size: '16 cm',
            inscription: 'Happy Birthday Rina',
            cakeText: 'Happy Birthday Rina',
            complexity: 'rumit',
            estimatedHours: 6,
            addonsNote: 'Lilin angka + topper pita',
          },
        ]),
        '',
        JSON.stringify({ basePrice: 150000, designFee: 50000, deliveryFee: 25000, addonsFee: 15000, total: 240000 }),
        'waiting_verification',
        `${today} 21:00`,
        'bukti-qris-simulasi-001.jpg',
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
        'Budi Simulasi',
        '@budi.simulasi',
        tomorrow,
        '10:00',
        'Ambil Sendiri (Pick-up)',
        0,
        JSON.stringify([
          {
            category: 'Cake',
            name: 'Custom Cake 14 cm',
            flavor: 'Vanilla Berry',
            size: '14 cm',
            inscription: 'Congrats Tim 3!',
            cakeText: 'Congrats Tim 3!',
            complexity: 'sedang',
            estimatedHours: 4.5,
            addonsNote: 'Lilin spiral',
          },
        ]),
        '',
        JSON.stringify({ basePrice: 140000, designFee: 35000, deliveryFee: 0, addonsFee: 10000, total: 185000 }),
        'paid',
        `${yesterday} 20:00`,
        'bukti-qris-simulasi-002.jpg',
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
        'Dina Fiktif',
        '@dina.fiktif',
        today,
        '17:00',
        'Kurir Instant',
        1,
        JSON.stringify([
          {
            category: 'Mentai Cake',
            name: 'Mentai Cake Custom',
            flavor: 'Salmon Mentai Pedas Sedang',
            size: '16 cm',
            inscription: 'Happy Anniversary',
            cakeText: 'Happy Anniversary',
            complexity: 'sederhana',
            estimatedHours: 1.5,
            addonsNote: 'Tanpa kacang',
          },
        ]),
        '',
        JSON.stringify({ basePrice: 120000, designFee: 15000, deliveryFee: 20000, addonsFee: 0, total: 155000 }),
        'paid',
        `${today} 12:30`,
        'bukti-qris-simulasi-003.jpg',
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
        'Rina Contoh',
        '@rina.contoh',
        yesterday,
        '15:00',
        'Kurir Instant',
        0,
        JSON.stringify([
          {
            category: 'Cookies',
            name: 'Decorated Cookies Box',
            flavor: 'Butter Vanilla',
            size: 'Isi 12 pcs',
            inscription: 'Thank You',
            cakeText: 'Thank You',
            complexity: 'sedang',
            estimatedHours: 1.5,
            addonsNote: 'Pita merah muda',
          },
        ]),
        '',
        JSON.stringify({ basePrice: 85000, designFee: 25000, deliveryFee: 20000, addonsFee: 5000, total: 135000 }),
        'paid',
        `${offsetDate(-3)} 19:00`,
        'bukti-qris-simulasi-004.jpg',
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
        'Budi Simulasi',
        '@budi.simulasi',
        dayAfter,
        '13:00',
        'Kurir Instant',
        0,
        JSON.stringify([
          {
            category: 'Cake',
            name: 'Custom Cake 16 cm',
            flavor: 'Red Velvet',
            size: '16 cm',
            inscription: 'HBD Pak Budi',
            cakeText: 'HBD Pak Budi',
            complexity: 'sedang',
            estimatedHours: 4.5,
            addonsNote: 'Topper emas',
          },
        ]),
        '',
        JSON.stringify({ basePrice: 155000, designFee: 40000, deliveryFee: 25000, addonsFee: 15000, total: 235000 }),
        'pending_payment',
        `${today} 22:00`,
        '',
        'unprocessed',
        '[]',
        `${today} 16:00`
      ),
    db
      .prepare(
        `INSERT INTO orders (id, business_id, order_code, customer_id, customer_name, customer_instagram, delivery_date, delivery_time, delivery_method, is_same_day, items_json, reference_image_url, pricing_json, payment_status, payment_deadline, payment_proof_name, order_status, reschedule_history_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        'ord-m1',
        'tenant-melati-demo',
        'DM-2026-001',
        'cust-m1',
        'Andi Tenant B',
        '@andi.tenantb',
        tomorrow,
        '11:00',
        'Ambil Sendiri',
        0,
        JSON.stringify([
          {
            category: 'Cake',
            name: 'Bento Cake 10 cm',
            flavor: 'Matcha',
            size: '10 cm',
            inscription: 'Semangat!',
            cakeText: 'Semangat!',
            complexity: 'sederhana',
            estimatedHours: 2.5,
            addonsNote: 'Sendok kayu',
          },
        ]),
        '',
        JSON.stringify({ basePrice: 75000, designFee: 15000, deliveryFee: 0, addonsFee: 5000, total: 95000 }),
        'paid',
        `${today} 18:00`,
        'bukti-qris-melati-001.jpg',
        'completed',
        '[]',
        `${yesterday} 09:00`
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
        'Rina Contoh',
        'Salah Rasa / Detail',
        'Contoh simulasi komplain kesalahan produksi (terpisah dari kebijakan tidak boleh batal).',
        'refund_20',
        22000,
        'resolved',
        yesterday
      ),

    // Suppliers
    db
      .prepare('INSERT INTO suppliers (id, business_id, name, channel, lead_time_days, is_backup, contact, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind('sup-1', 'tenant-cakevelys-demo', 'Toko Bahan Kue Online Jaya (Simulasi)', 'online', 4, 0, 'Marketplace / Chat Toko Simulasi', 'Pemasok utama whip cream, cokelat compound, dan topper.'),
    db
      .prepare('INSERT INTO suppliers (id, business_id, name, channel, lead_time_days, is_backup, contact, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind('sup-2', 'tenant-cakevelys-demo', 'TBK Dekat Rumah (Cadangan)', 'offline', 0, 1, 'Kunjungan langsung', 'Pemasok cadangan untuk kebutuhan mendadak.'),
    db
      .prepare('INSERT INTO suppliers (id, business_id, name, channel, lead_time_days, is_backup, contact, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind('sup-m1', 'tenant-melati-demo', 'Supplier Bahan Melati (Simulasi)', 'offline', 0, 0, 'Toko Lokal Simulasi', 'Pemasok khusus Tenant B.'),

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
    db
      .prepare('INSERT INTO inventory (id, business_id, name, unit, current_stock, min_threshold, primary_supplier_id, backup_supplier_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind('inv-m1', 'tenant-melati-demo', 'Box Bento Bagasse', 'pack', 3, 1, 'sup-m1', ''),

    // Purchases
    db
      .prepare('INSERT INTO purchases (id, business_id, supplier_id, supplier_name, date, receipt_number, items_json, total_cost, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(
        'pur-1',
        'tenant-cakevelys-demo',
        'sup-1',
        'Toko Bahan Kue Online Jaya (Simulasi)',
        offsetDate(-4),
        'NOTA-SIM-2026-01',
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
        'Toko Bahan Kue Online Jaya (Simulasi)',
        today,
        'NOTA-SIM-2026-02',
        JSON.stringify([{ inventoryId: 'inv-1', name: 'Whipped Cream 1L', qty: 4 }]),
        220000,
        'ordered'
      ),
    db
      .prepare('INSERT INTO purchases (id, business_id, supplier_id, supplier_name, date, receipt_number, items_json, total_cost, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(
        'pur-m1',
        'tenant-melati-demo',
        'sup-m1',
        'Supplier Bahan Melati (Simulasi)',
        yesterday,
        'NOTA-MELATI-01',
        JSON.stringify([{ inventoryId: 'inv-m1', name: 'Box Bento Bagasse', qty: 2 }]),
        60000,
        'received'
      ),
  ]);
}

async function syncCakevelysPricelist2026(db) {
  const row = await db
    .prepare('SELECT catalog_json, static_qris_string FROM businesses WHERE id = ?')
    .bind('tenant-cakevelys-demo')
    .first();
  if (!row) return;
  const catalog = safeJsonParse(row.catalog_json, []);
  const has11WithImages =
    Array.isArray(catalog) &&
    catalog.length === 11 &&
    String(catalog[0]?.imageUrl || '').startsWith('/images/pricelist/');
  const needsUpgrade = !has11WithImages || String(row.static_qris_string || '').includes('JAKARTA');
  if (!needsUpgrade) return;

  await db
    .prepare(
      `UPDATE businesses
       SET tagline = ?, instagram_handle = ?, static_qris_string = ?, terms_text = ?, catalog_json = ?
       WHERE id = ?`
    )
    .bind(
      CAKEVELYS_TAGLINE_2026,
      '@cakevelys',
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
  const row = await db.prepare('SELECT id, slug FROM businesses WHERE id = ?').bind(businessId).first();
  return row || null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (!pathname.startsWith('/api/')) {
      const assetRes = await env.ASSETS.fetch(request);
      return withSecurityHeaders(assetRes);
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

      // 3. Reset data demo fiktif
      if (pathname === '/api/reset-demo' && request.method === 'POST') {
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

        // PATCH /api/tenant/:businessId/settings
        if (subPath === '/settings' && request.method === 'PATCH') {
          const body = await request.json();
          const current = await db.prepare('SELECT * FROM businesses WHERE id = ?').bind(businessId).first();
          await db
            .prepare(
              `UPDATE businesses
               SET name = ?, tagline = ?, max_orders_per_day = ?, max_hours_per_day = ?,
                   payment_deadline_hours = ?, monthly_overhead_estimate = ?,
                   static_qris_string = ?, bank_fallback_info = ?, terms_text = ?, catalog_json = ?
               WHERE id = ?`
            )
            .bind(
              body.name ?? current.name,
              body.tagline ?? current.tagline,
              Number(body.maxOrdersPerDay ?? current.max_orders_per_day),
              Number(body.maxHoursPerDay ?? current.max_hours_per_day),
              Number(body.paymentDeadlineHours ?? current.payment_deadline_hours),
              Number(body.monthlyOverheadEstimate ?? current.monthly_overhead_estimate),
              body.staticQrisString ?? current.static_qris_string,
              body.bankFallbackInfo ?? current.bank_fallback_info,
              body.termsText ?? current.terms_text,
              body.catalog ? JSON.stringify(body.catalog) : current.catalog_json,
              businessId
            )
            .run();
          const updated = await db.prepare('SELECT * FROM businesses WHERE id = ?').bind(businessId).first();
          return json({ ok: true, tenant: mapBusinessRow(updated) });
        }

        // POST /api/tenant/:businessId/orders
        if (subPath === '/orders' && request.method === 'POST') {
          const body = await request.json();
          const countRes = await db
            .prepare('SELECT COUNT(*) AS cnt FROM orders WHERE business_id = ?')
            .bind(businessId)
            .first();
          const orderNum = Number(countRes?.cnt || 0) + 1;
          const prefix = tenant.slug === 'cakevelys' ? 'CV' : 'TM';
          const orderCode = body.orderCode || `${prefix}-2026-${String(orderNum).padStart(3, '0')}`;
          const orderId = body.id || `ord-${crypto.randomUUID().slice(0, 8)}`;

          let customerId = body.customerId;
          let createdCustomer = null;
          if (!customerId) {
            const ig = String(body.customerInstagram || '-').trim();
            const existingCust = body.customerPhone && body.customerPhone !== '-'
              ? await db.prepare('SELECT * FROM customers WHERE business_id = ? AND phone = ?').bind(businessId, body.customerPhone).first()
              : (ig !== '-' ? await db.prepare('SELECT * FROM customers WHERE business_id = ? AND lower(instagram_handle) = lower(?)').bind(businessId, ig).first() : null);
            if (existingCust) {
              customerId = existingCust.id;
            } else {
              customerId = `cust-${crypto.randomUUID().slice(0, 8)}`;
              await db
                .prepare('INSERT INTO customers (id, business_id, name, instagram_handle, phone, notes) VALUES (?, ?, ?, ?, ?, ?)')
                .bind(customerId, businessId, body.customerName || 'Pelanggan', ig, body.customerPhone || '-', body.customerNotes || '')
                .run();
              createdCustomer = mapCustomerRow({
                id: customerId,
                business_id: businessId,
                name: body.customerName || 'Pelanggan',
                instagram_handle: ig,
                phone: body.customerPhone || '-',
                notes: body.customerNotes || '',
              });
            }
          }

          const basePrice = Number(body.pricing?.basePrice) || 0;
          const designFee = Number(body.pricing?.designFee) || 0;
          const deliveryFee = Number(body.pricing?.deliveryFee) || 0;
          const addonsFee = Number(body.pricing?.addonsFee) || 0;
          const pricing = { basePrice, designFee, deliveryFee, addonsFee, total: basePrice + designFee + deliveryFee + addonsFee };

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
              `INSERT INTO orders (id, business_id, order_code, customer_id, customer_name, customer_instagram, delivery_address, delivery_date, delivery_time, delivery_method, is_same_day, items_json, reference_image_url, pricing_json, payment_status, payment_deadline, payment_proof_name, order_status, reschedule_history_json, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
            )
            .bind(
              orderId,
              businessId,
              orderCode,
              customerId,
              body.customerName || 'Pelanggan',
              body.customerInstagram || '-',
              body.deliveryAddress || '',
              body.deliveryDate,
              body.deliveryTime || '13:00',
              body.deliveryMethod || 'Kurir Instant',
              isSameDay,
              JSON.stringify(items),
              body.referenceImageUrl || '',
              JSON.stringify(pricing),
              'pending_payment',
              body.paymentDeadline || `${offsetDate(0)} 23:59`,
              '',
              'unprocessed',
              '[]',
              createdAt
            )
            .run();

          const inserted = await db
            .prepare('SELECT * FROM orders WHERE id = ? AND business_id = ?')
            .bind(orderId, businessId)
            .first();
          return json({ ok: true, order: mapOrderRow(inserted), customer: createdCustomer }, 201);
        }

        // PATCH /api/tenant/:businessId/orders/:orderId/(payment-proof|verify|expire|status|reschedule)
        const orderActionMatch = subPath.match(/^\/orders\/([^/]+)\/(payment-proof|verify|expire|status|reschedule)$/);
        if (orderActionMatch && request.method === 'PATCH') {
          const orderId = decodeURIComponent(orderActionMatch[1]);
          const action = orderActionMatch[2];
          const body = await request.json().catch(() => ({}));
          const existing = await db
            .prepare('SELECT * FROM orders WHERE id = ? AND business_id = ?')
            .bind(orderId, businessId)
            .first();
          if (!existing) return json({ ok: false, error: 'Pesanan tidak ditemukan pada toko ini.' }, 404);

          if (action === 'payment-proof') {
            await db
              .prepare('UPDATE orders SET payment_proof_name = ?, payment_status = ? WHERE id = ? AND business_id = ?')
              .bind(body.proofName || 'bukti-qris-unggah.jpg', 'waiting_verification', orderId, businessId)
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
            await db
              .prepare('UPDATE orders SET order_status = ? WHERE id = ? AND business_id = ?')
              .bind(body.nextStatus, orderId, businessId)
              .run();
          } else if (action === 'reschedule') {
            const history = safeJsonParse(existing.reschedule_history_json, []);
            history.push({
              fromDate: existing.delivery_date,
              toDate: body.newDate,
              reason: body.reason || '',
              changedAt: new Date().toISOString(),
            });
            await db
              .prepare('UPDATE orders SET delivery_date = ?, is_same_day = ?, reschedule_history_json = ? WHERE id = ? AND business_id = ?')
              .bind(body.newDate, body.newDate === offsetDate(0) ? 1 : 0, JSON.stringify(history), orderId, businessId)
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
          const body = await request.json();
          const id = body.id || `cmp-${crypto.randomUUID().slice(0, 8)}`;
          await db
            .prepare(
              `INSERT INTO complaints (id, business_id, order_id, order_code, customer_id, customer_name, category, description, resolution_type, compensation_amount, status, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
            )
            .bind(
              id,
              businessId,
              body.orderId,
              body.orderCode,
              body.customerId || '',
              body.customerName,
              body.category,
              body.description || '',
              body.resolutionType,
              Number(body.compensationAmount) || 0,
              body.status || 'open',
              offsetDate(0)
            )
            .run();
          const row = await db.prepare('SELECT * FROM complaints WHERE id = ? AND business_id = ?').bind(id, businessId).first();
          return json({ ok: true, complaint: mapComplaintRow(row) }, 201);
        }

        // PATCH /api/tenant/:businessId/complaints/:id/resolve
        const cmpMatch = subPath.match(/^\/complaints\/([^/]+)\/resolve$/);
        if (cmpMatch && request.method === 'PATCH') {
          const cmpId = decodeURIComponent(cmpMatch[1]);
          const body = await request.json().catch(() => ({}));
          const existing = await db
            .prepare('SELECT * FROM complaints WHERE id = ? AND business_id = ?')
            .bind(cmpId, businessId)
            .first();
          if (!existing) return json({ ok: false, error: 'Komplain tidak ditemukan.' }, 404);
          await db
            .prepare('UPDATE complaints SET status = ?, compensation_amount = ? WHERE id = ? AND business_id = ?')
            .bind('resolved', Number(body.compensationAmount ?? existing.compensation_amount), cmpId, businessId)
            .run();
          const updated = await db.prepare('SELECT * FROM complaints WHERE id = ? AND business_id = ?').bind(cmpId, businessId).first();
          return json({ ok: true, complaint: mapComplaintRow(updated) });
        }

        // POST /api/tenant/:businessId/suppliers
        if (subPath === '/suppliers' && request.method === 'POST') {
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
      return json({ ok: false, error: err?.message || 'Terjadi kesalahan pada server Cloudflare Worker.' }, 500);
    }
  },
};

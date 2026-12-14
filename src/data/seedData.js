import { DEMO_STATIC_QRIS } from '../utils/qris';
import { CAKEVELYS_LIVE_CATALOG, CAKEVELYS_LIVE_INFO, TERMS_RULES } from './cakevelysContent';
import { createDefaultVendorAccounts, createDefaultVouchers } from '../utils/vendorAuth';

function offsetDate(daysFromToday) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const CAKEVELYS_LOCATION = {
  city: CAKEVELYS_LIVE_INFO.city,
  pickupAddress: CAKEVELYS_LIVE_INFO.pickupAddress,
  mapsUrl: CAKEVELYS_LIVE_INFO.mapsUrl,
  hours: CAKEVELYS_LIVE_INFO.hours,
};

export const PRODUCT_TIME_ESTIMATES = {
  Cake: { polos: 3.0, sederhana: 3.5, simple: 3.5, minimalis: 4.0, sedang: 4.5, karakter_2d: 5.0, rumit: 6.0, full_3d: 6.0 },
  Cookies: { polos: 1.0, sederhana: 1.0, simple: 1.0, minimalis: 1.25, sedang: 1.5, karakter_2d: 1.75, rumit: 2.0, full_3d: 2.0 },
  'Mentai Cake': { polos: 1.0, sederhana: 1.0, simple: 1.0, minimalis: 1.25, sedang: 1.5, karakter_2d: 1.75, rumit: 2.0, full_3d: 2.0 },
};

// Seed awal toko dengan data sintetis (non-pelanggan asli) untuk operasi lokal.
export function createInitialSeedData() {
  const today = offsetDate(0);
  const tomorrow = offsetDate(1);
  const dayAfter = offsetDate(2);
  const yesterday = offsetDate(-1);

  return {
    activeTenantId: 'tenant-cakevelys-demo',
    activeRole: 'owner', // 'owner' | 'admin'
    tenants: [
      {
        id: 'tenant-cakevelys-demo',
        name: 'Cakevelys',
        slug: 'cakevelys',
        tagline: 'from our kitchen, to yours · Custom Cake, Custom Cookie & Mentai Cake Banyumanik, Semarang.',
        ownerName: 'Kak Namira',
        instagramHandle: '@cakevelys',
        instagram: 'cakevelys',
        whatsappNumber: CAKEVELYS_LIVE_INFO.whatsappNumber,
        city: CAKEVELYS_LOCATION.city,
        pickupAddress: CAKEVELYS_LOCATION.pickupAddress,
        mapsUrl: CAKEVELYS_LOCATION.mapsUrl,
        hours: CAKEVELYS_LOCATION.hours,
        maxOrdersPerDay: 5,
        maxHoursPerDay: 9,
        paymentDeadlineHours: 6,
        monthlyOverheadEstimate: 350000,
        staticQrisString: DEMO_STATIC_QRIS,
        bankFallbackInfo: 'Rekening Cadangan BCA a.n. Cakevelys Studio',
        termsText: TERMS_RULES.map((rule, idx) => `${idx + 1}. ${rule}`).join('\n'),
        catalog: CAKEVELYS_LIVE_CATALOG,
        vouchers: createDefaultVouchers('cakevelys'),
        vendorAccounts: createDefaultVendorAccounts('cakevelys'),
      },
    ],

    customers: [
      {
        id: 'cust-1',
        businessId: 'tenant-cakevelys-demo',
        name: 'Nabila Putri',
        instagramHandle: '@nabilaputri',
        phone: '0812-3456-4821',
        notes: 'Suka rasa cokelat tidak terlalu manis.',
      },
      {
        id: 'cust-2',
        businessId: 'tenant-cakevelys-demo',
        name: 'Rafi Pratama',
        instagramHandle: '@rafipratama',
        phone: '0812-9876-1024',
        notes: 'Sering pesan untuk acara kantor.',
      },
      {
        id: 'cust-3',
        businessId: 'tenant-cakevelys-demo',
        name: 'Tania Maharani',
        instagramHandle: '@taniamhrn',
        phone: '0813-7788-2319',
        notes: 'Alergi kacang.',
      },
    ],

    orders: [
      {
        id: 'ord-1',
        orderCode: 'CV-2026-001',
        businessId: 'tenant-cakevelys-demo',
        customerId: 'cust-1',
        customerName: 'Nabila Putri',
        customerInstagram: '@nabilaputri',
        customerPhone: '081234564821',
        deliveryDate: tomorrow,
        deliveryTime: '14:00',
        deliveryMethod: 'Ojol Mobil',
        isSameDay: false,
        items: [
          {
            category: 'Cake',
            name: 'Custom Cake 16 cm',
            flavor: 'Chocolate Sponge Cake',
            size: '16 cm',
            inscription: 'Happy Birthday Nabila',
            complexity: 'rumit',
            estimatedHours: 6,
            addonsNote: 'Lilin angka + topper pita',
          },
        ],
        referenceImageUrl: '',
        pricing: {
          basePrice: 150000,
          designFee: 35000,
          deliveryFee: 25000,
          addonsFee: 12000,
          total: 222000,
        },
        paymentStatus: 'waiting_verification',
        paymentDeadline: `${today} 21:00`,
        paymentProofName: 'bukti-qris-001.jpg',
        orderStatus: 'unprocessed',
        rescheduleHistory: [],
        createdAt: `${today} 10:15`,
      },
      {
        id: 'ord-2',
        orderCode: 'CV-2026-002',
        businessId: 'tenant-cakevelys-demo',
        customerId: 'cust-2',
        customerName: 'Rafi Pratama',
        customerInstagram: '@rafipratama',
        customerPhone: '081298761024',
        deliveryDate: tomorrow,
        deliveryTime: '10:00',
        deliveryMethod: 'Self Pick Up (Banyumanik)',
        isSameDay: false,
        items: [
          {
            category: 'Cake',
            name: 'Custom Cake 14 cm',
            flavor: 'Red Velvet Sponge Cake',
            size: '14 cm',
            inscription: 'Congrats Tim!',
            complexity: 'sedang',
            estimatedHours: 4.5,
            addonsNote: 'Lilin kue',
          },
        ],
        referenceImageUrl: '',
        pricing: {
          basePrice: 110000,
          designFee: 15000,
          deliveryFee: 0,
          addonsFee: 2000,
          total: 127000,
        },
        paymentStatus: 'paid',
        paymentDeadline: `${yesterday} 20:00`,
        paymentProofName: 'bukti-qris-002.jpg',
        orderStatus: 'in_progress',
        rescheduleHistory: [],
        createdAt: `${yesterday} 14:20`,
      },
      {
        id: 'ord-3',
        orderCode: 'CV-2026-003',
        businessId: 'tenant-cakevelys-demo',
        customerId: 'cust-3',
        customerName: 'Tania Maharani',
        customerInstagram: '@taniamhrn',
        customerPhone: '081377882319',
        deliveryDate: today,
        deliveryTime: '17:00',
        deliveryMethod: 'Ojol Mobil',
        isSameDay: true,
        items: [
          {
            category: 'Mentai Cake',
            name: 'Custom Mentai Cake 14 cm',
            flavor: 'Chicken',
            size: '14 cm',
            inscription: 'Happy Anniversary',
            complexity: 'simple',
            estimatedHours: 1.5,
            addonsNote: 'Tanpa kacang',
          },
        ],
        referenceImageUrl: '',
        pricing: {
          basePrice: 110000,
          designFee: 0,
          deliveryFee: 25000,
          addonsFee: 0,
          total: 135000,
        },
        paymentStatus: 'paid',
        paymentDeadline: `${today} 12:30`,
        paymentProofName: 'bukti-qris-003.jpg',
        orderStatus: 'ready_to_deliver',
        rescheduleHistory: [],
        createdAt: `${today} 11:00`,
      },
      {
        id: 'ord-4',
        orderCode: 'CV-2026-004',
        businessId: 'tenant-cakevelys-demo',
        customerId: 'cust-1',
        customerName: 'Nabila Putri',
        customerInstagram: '@nabilaputri',
        customerPhone: '081234564821',
        deliveryDate: yesterday,
        deliveryTime: '15:00',
        deliveryMethod: 'Ojol Motor',
        isSameDay: false,
        items: [
          {
            category: 'Cookies',
            name: 'Custom Cookie 18 cm (Giant)',
            flavor: 'Choco Paradise',
            size: '18 cm (Giant)',
            inscription: 'Thank You',
            complexity: 'sedang',
            estimatedHours: 1.5,
            addonsNote: 'Kartu ucapan khusus',
          },
        ],
        referenceImageUrl: '',
        pricing: {
          basePrice: 88000,
          designFee: 15000,
          deliveryFee: 15000,
          addonsFee: 0,
          total: 118000,
        },
        paymentStatus: 'paid',
        paymentDeadline: `${offsetDate(-3)} 19:00`,
        paymentProofName: 'bukti-qris-004.jpg',
        orderStatus: 'completed',
        rescheduleHistory: [],
        createdAt: `${offsetDate(-3)} 13:00`,
      },
      {
        id: 'ord-5',
        orderCode: 'CV-2026-005',
        businessId: 'tenant-cakevelys-demo',
        customerId: 'cust-2',
        customerName: 'Rafi Pratama',
        customerInstagram: '@rafipratama',
        customerPhone: '081298761024',
        deliveryDate: dayAfter,
        deliveryTime: '13:00',
        deliveryMethod: 'Ojol Mobil',
        isSameDay: false,
        items: [
          {
            category: 'Cake',
            name: 'Custom Cake 18 cm',
            flavor: 'Red Velvet Sponge Cake',
            size: '18 cm',
            inscription: 'HBD Pak Budi',
            complexity: 'sedang',
            estimatedHours: 5.0,
            addonsNote: 'Topper emas',
          },
        ],
        referenceImageUrl: '',
        pricing: {
          basePrice: 180000,
          designFee: 15000,
          deliveryFee: 25000,
          addonsFee: 10000,
          total: 230000,
        },
        paymentStatus: 'pending_payment',
        paymentDeadline: `${today} 22:00`,
        paymentProofName: '',
        orderStatus: 'unprocessed',
        rescheduleHistory: [],
        createdAt: `${today} 16:00`,
      },
    ],

    complaints: [
      {
        id: 'cmp-1',
        businessId: 'tenant-cakevelys-demo',
        orderId: 'ord-4',
        orderCode: 'CV-2026-004',
        customerId: 'cust-1',
        customerName: 'Nabila Putri',
        category: 'Salah Detail Dekorasi',
        description: 'Tulisan pada kue sedikit kurang rapi saat diterima, diselesaikan dengan kompensasi 20%.',
        resolutionType: 'refund_20', // 'remake' | 'refund_20'
        compensationAmount: 20600,
        status: 'resolved', // 'open' | 'resolved'
        createdAt: yesterday,
      },
    ],

    suppliers: [
      {
        id: 'sup-1',
        businessId: 'tenant-cakevelys-demo',
        name: 'Toko Bahan Kue Jaya Semarang',
        channel: 'online',
        leadTimeDays: 4,
        isBackup: false,
        contact: 'Marketplace / WhatsApp Pemasok',
        notes: 'Pemasok utama whip cream, cokelat compound, dan topper.',
      },
      {
        id: 'sup-2',
        businessId: 'tenant-cakevelys-demo',
        name: 'TBK Banyumanik (Cadangan)',
        channel: 'offline',
        leadTimeDays: 0,
        isBackup: true,
        contact: 'Kunjungan langsung',
        notes: 'Pemasok cadangan untuk kebutuhan mendadak.',
      },
    ],

    inventory: [
      {
        id: 'inv-1',
        businessId: 'tenant-cakevelys-demo',
        name: 'Whipped Cream 1L',
        unit: 'kotak',
        currentStock: 1,
        minThreshold: 1,
        primarySupplierId: 'sup-1',
        backupSupplierId: 'sup-2',
      },
      {
        id: 'inv-2',
        businessId: 'tenant-cakevelys-demo',
        name: 'Cokelat Compound Dark 1kg',
        unit: 'pack',
        currentStock: 4,
        minThreshold: 1,
        primarySupplierId: 'sup-1',
        backupSupplierId: 'sup-2',
      },
      {
        id: 'inv-3',
        businessId: 'tenant-cakevelys-demo',
        name: 'Box Kue Custom 20x20 cm',
        unit: 'pack (isi 10)',
        currentStock: 1,
        minThreshold: 1,
        primarySupplierId: 'sup-1',
        backupSupplierId: 'sup-2',
      },
      {
        id: 'inv-4',
        businessId: 'tenant-cakevelys-demo',
        name: 'Mentega / Butter Unsalted',
        unit: 'blok',
        currentStock: 5,
        minThreshold: 2,
        primarySupplierId: 'sup-2',
        backupSupplierId: 'sup-1',
      },
    ],

    purchases: [
      {
        id: 'pur-1',
        businessId: 'tenant-cakevelys-demo',
        supplierId: 'sup-1',
        supplierName: 'Toko Bahan Kue Jaya Semarang',
        date: offsetDate(-4),
        receiptNumber: 'NOTA-2026-01',
        items: [{ inventoryId: 'inv-2', name: 'Cokelat Compound Dark 1kg', qty: 3 }],
        totalCost: 210000,
        status: 'received', // 'ordered' | 'received'
      },
      {
        id: 'pur-2',
        businessId: 'tenant-cakevelys-demo',
        supplierId: 'sup-1',
        supplierName: 'Toko Bahan Kue Jaya Semarang',
        date: today,
        receiptNumber: 'NOTA-2026-02',
        items: [{ inventoryId: 'inv-1', name: 'Whipped Cream 1L', qty: 4 }],
        totalCost: 220000,
        status: 'ordered',
      },
    ],
  };
}

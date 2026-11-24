# PROJECT RULES — Aturan Wajib "1 Konsep" untuk 4 Anggota & Semua AI

> **WAJIB DIBACA oleh setiap anggota Kelompok 3 dan setiap asisten AI** (Antigravity, ChatGPT, Claude, Gemini, Cursor, Copilot, dll.) **SEBELUM menulis atau mengubah satu baris kode pun.**

---

## 1. Tujuan & Konsep Tunggal Produk

Kita sedang membangun **Cakevelys SaaS**, aplikasi web **multi-bisnis (*multi-tenant*)** untuk UMKM kue custom (*Cake*, *Cookies*, *Mentai Cake*) yang menyatukan:
1. **Portal Pelanggan Mandiri (`Storefront`):** Pelanggan pesan langsung → kuota slot harian otomatis terbaca → bayar langsung via **QRIS Dinamis "Nominal Pas"** (konversi QRIS Statis EMVCo CRC16 tanpa *payment gateway*) + unggah bukti bayar → lacak status pesanan (*Order Tracking*) lewat kode pesanan.
2. **Back-Office Terintegrasi (`ERP + SCM + CRM`):** Pesanan & data pelanggan otomatis masuk dan tersimpan rapi → Admin verifikasi pembayaran 1 klik (`Lunas`) → status pesanan di-*track* sampai `Selesai` → total & rata-rata penjualan bulanan otomatis terhitung → stok bahan & pemasok terbaca rapi.

---

## 2. Pembagian Wilayah Folder (ANTI MERGE CONFLICT!)

**Aturan Emas:** Setiap anggota **HANYA** boleh membuat/mengedit file di dalam folder wilayahnya sendiri dan bekerja di **branch** masing-masing!

| Peran | Nama Branch Git | Folder Eksklusif (Hanya Dia yang Edit) |
| :--- | :--- | :--- |
| **Anggota 1** *(Lead Fondasi & Integrator)* | `feat/foundation-dashboard` | `wrangler.jsonc`, `worker/`, `migrations/`, `src/App.jsx`, `src/components/`, `src/context/`, `src/data/`, `src/styles/`, `src/utils/`, `src/features/dashboard/`, `src/features/settings/` |
| **Anggota 2** *(Portal Pelanggan — Selesai di `main`)* | `feat/storefront` | `src/features/storefront/` |
| **Anggota 3** *(Order Admin & CRM)* | `feat/orders-crm` | `src/features/orders-admin/`, `src/features/crm/` |
| **Anggota 4** *(SCM & Keuangan)* | `feat/scm-finance` | `src/features/scm/`, `src/features/finance/` |

- **JANGAN PERNAH** mengubah atau menghapus folder `17 nov/`, `17 nov.md`, `Kurnia Meydiana.md`, atau `.gitignore`.
- Jika Anggota 2/3/4 membutuhkan tambahan kolom data atau fungsi di `src/context/StoreContext.jsx` atau komponen baru di `src/components/ui/`, **hubungi Anggota 1** agar ditambahkan di 1 pintu lalu semua anggota menjalankan `git pull origin main`.

---

## 3. Aturan Bisnis Wajib (Jangan Pernah Dilanggar oleh AI!)

1. **Pembayaran Penuh di Muka (Full Payment):** Tidak ada fitur DP. Pesanan belum masuk antrean produksi aktif sebelum status pembayaran diverifikasi `Lunas` oleh Admin.
2. **QRIS Dinamis "Nominal Pas" (Opsi 2):** Gunakan utilitas bawaan `src/utils/qris.js` (`convertStaticToDynamicQris` + `generateQrisDataUrl`). **JANGAN** menambah integrasi *payment gateway* berbayar atau menaruh kunci API rahasia di frontend.
3. **Pisahkan Tegas Pembatalan vs Komplain Kesalahan Produksi:**
   - **Pembatalan oleh pelanggan:** **JANGAN** membuat tombol "Cancel & Refund" untuk pesanan yang sudah dibayar (sesuai aturan usaha: tidak boleh batal/refund). Pelanggan hanya boleh mengajukan **Ubah Tanggal (*Reschedule*) maksimal H-1**.
   - **Komplain kesalahan produksi:** Alur terpisah di modul CRM (menempel ke ID pesanan), dengan opsi **Buat Ulang / Ganti Produk** atau **Refund ±20% harga produk**.
4. **Fokus MVP Sistem Order Otomatis & Tracking:** Tidak perlu membuat modul QC dapur yang rumit; formulir pemesanan terstruktur dari pelanggan + unggah foto referensi sudah menjadi pencegahan awal kesalahan salin-tempel.
5. **Kapasitas Slot & Stok Bahan Baku:**
   - **Kuota Slot Harian** (default **5–6 pesanan/hari** + estimasi jam kerja: *Cake* 3,5–6 jam, *Cookies* 1–2 jam, *Mentai Cake* 1–2 jam) **otomatis terbaca** saat memilih tanggal pesan dan di kalender/dashboard.
   - **Stok Bahan Baku (SCM):** **JANGAN** membuat pengurangan stok bahan mentah otomatis berdasarkan resep kue (resep & takaran belum tervalidasi). Stok bertambah otomatis saat pembelian berstatus `Diterima` dan dapat diperbarui manual dengan penanda **"Stok Menipis"** (default `<= 1`).
6. **Multi-Tenant SaaS (All-in-One Cloudflare Workers + D1):** Semua data yang dibuat wajib melalui helper di `StoreContext.jsx` (yang otomatis menyinkronkan ke API `/api/*` di `worker/index.js` → **Cloudflare D1** dengan isolasi `WHERE business_id = ?`). Anggota 2, 3, dan 4 **TIDAK perlu** mengedit `worker/index.js` atau `wrangler.jsonc`, dan **TIDAK perlu login Cloudflare** saat bekerja lokal (`npm.cmd run dev` otomatis memakai emulator D1 lokal).

---

## 4. Aturan Gaya UI & Bahasa ("1 Konsep Visual")

- **Bahasa antarmuka:** Bahasa Indonesia yang jelas, ramah UMKM, dan konsisten (gunakan `Rp` lewat fungsi `formatRupiah()` di `src/components/ui/index.jsx`).
- **Sistem Gaya:** Gunakan **HANYA** variabel & kelas CSS di `src/styles/theme.css` serta komponen bersama di `src/components/ui/index.jsx` (`Card`, `StatCard`, `Badge`, `Button`, `AlertBanner`, `PageHeader`, `EmptyState`, `ModuleTag`).
- **JANGAN** memasang framework CSS lain (Bootstrap, MUI, Chakra, Tailwind) tanpa persetujuan Anggota 1.
- **Palet Warna Resmi (Warm Artisanal Bakery):**
  - Latar utama: `#FAF7F2` (`--bg-canvas`)
  - Permukaan kartu: `#FFFFFF` (`--bg-surface`)
  - Warna utama (*Raspberry Velvet*): `#B5485D` (`--primary`)
  - Warna gelap (*Cocoa Espresso*): `#4A3728` (`--cocoa`)
  - Semantik status: `success` (hijau), `warning` (amber), `danger` (merah), `info` (biru).
- **Responsif:** Semua halaman wajib nyaman dibuka di **HP** maupun **laptop**.

---

## 5. Kontrak Data Bersama (`src/context/StoreContext.jsx`)

Gunakan `const store = useStore();` di komponen fiturmu. **Jangan membuat nama field baru sendiri** di luar skema `StoreContext.jsx`:
- **State baca:** `currentTenant`, `tenants`, `currentRole`, `orders`, `customers`, `suppliers`, `inventory`, `purchases`, `complaints`
- **Helper baca:** `getDailyLoad(dateStr)`, `getOrderEstimatedHours(items)`, `getAlerts()`, `getMonthlyFinanceSummary()`, `trackOrderByCode(orderCode)`
- **Aksi Anggota 1:** `updateTenantSettings(patch)`, `switchTenant(tenantId)`, `switchRole(role)`, `resetDemoData()`
- **Aksi Anggota 2:** `createCustomerOrder(payload)`, `uploadPaymentProof(orderId, proofMeta)`
- **Aksi Anggota 3:** `verifyOrderPayment(orderId)`, `markOrderExpired(orderId)`, `updateOrderStatus(orderId, nextStatus)`, `rescheduleOrder(orderId, newDate, reason)`, `addCustomer(payload)`, `createComplaint(payload)`, `resolveComplaint(complaintId, patch)`
- **Aksi Anggota 4:** `addSupplier(payload)`, `addInventoryItem(payload)`, `adjustStockManual(itemId, newQty)`, `createPurchase(payload)`, `markPurchaseReceived(purchaseId)`

---

## 6. Keamanan & Privasi (Non-Negotiable)

- **Gunakan 100% data fiktif** untuk semua contoh dan uji coba. Dilarang memakai data pelanggan asli Cakevelys.
- **Dilarang menyimpan password, API key, atau token rahasia** di kode frontend maupun di commit GitHub.

# 04 — Alur Integrasi ERP, SCM, dan CRM (Rancangan Data SaaS)

Dokumen ini menjelaskan bagaimana **Portal Pelanggan**, **ERP**, **SCM**, dan **CRM** berbagi **satu sumber data terpusat** dengan **Pesanan (*Order*)** sebagai penghubung utama.

---

## 1. Diagram Integrasi "Satu Data Pesanan sebagai Penghubung"

```text
          [PORTAL PELANGGAN: Pesan Mandiri + QRIS Dinamis Opsi 2 + Lacak Order]
                    |                                            ^
   (1) Submit order | (otomatis simpan data                      | (4) Status terbaru
       + cek slot   |  pelanggan & pesanan)                      |     tampil real-time
                    v                                            |
        +-----------------------+          +-----------------------------------+
        | CRM: Pelanggan &      | <------> | ERP: PUSAT DATA PESANAN (ORDER)   |
        | Komplain Ringkas      |   (5)    | - Kode Order, detail custom, foto |
        +-----------------------+          | - QRIS Dinamis + verifikasi Lunas |
                                           | - Tracking status & slot harian   |
                                           +-----------------+-----------------+
                                                             |
                               +-----------------------------+-----------------------------+
                               | (2) Order Selesai /         | (3) Slot harian &           |
                               |     Kompensasi komplain     |     pesanan masuk           |
                               v                             v                             |
                 +---------------------------+  +--------------------------------------+   |
                 | ERP: Keuangan Otomatis    |  | SCM: Pemasok, Belanja & Stok Terbaca |   |
                 | - Total & rata-rata/bulan |  | - Stok terbaca & tanda menipis <= 1  |   |
                 | - Pengeluaran bahan (SCM) |<-+ - Belanja Diterima -> stok naik +    |---+
                 | - Kompensasi komplain     |  |   masuk pengeluaran keuangan ERP     |
                 +---------------------------+  +--------------------------------------+
```

---

## 2. Enam Titik Integrasi Konkret (Untuk Dijelaskan saat Asistensi)

| No | Pemicu (*Event*) | Dari | Ke | Dampak Otomatis |
| :-: | :--- | :---: | :---: | :--- |
| 1 | Pelanggan mengirim pesanan di web | **Portal Pelanggan** | **CRM** & **ERP** | Profil pelanggan otomatis tersimpan/terhubung di CRM, kuota slot tanggal terkait langsung berkurang di ERP, dan kode QRIS Dinamis "Nominal Pas" langsung terbentuk. |
| 2 | Admin klik **Verifikasi Lunas** | **ERP (Bayar)** | **ERP (Tracking)** & **Portal Pelanggan** | Pesanan masuk daftar produksi aktif & halaman Lacak Pesanan pelanggan otomatis menampilkan status `Lunas / Antrean Produksi`. |
| 3 | Admin/Owner mengubah status menjadi **Selesai** | **ERP (Tracking)** | **ERP (Keuangan)**, **CRM**, & **Portal Pelanggan** | Total & rata-rata penjualan bulanan otomatis bertambah, riwayat belanja pelanggan di CRM terbarui, dan tracking pelanggan menampilkan `Selesai`. |
| 4 | Owner mencatat komplain salah produksi (**Refund ±20%** / **Buat Ulang**) | **CRM (Komplain)** | **ERP (Keuangan / Jadwal)** | Terhubung ke ID Order asli; refund otomatis masuk rekap keuangan ERP, atau revisi ditandai pada jadwal. |
| 5 | Owner menandai belanja bahan **Diterima** | **SCM (Pembelian)** | **SCM (Stok)** & **ERP (Keuangan)** | Jumlah stok bahan otomatis bertambah (status menipis hilang) dan nilai nota belanja otomatis masuk ke rekap Pengeluaran Bahan di ERP. |
| 6 | Bahan mencapai ambang menipis (`<= 1`) atau slot harian penuh | **SCM / ERP** | **Dashboard (ERP)** | Panel Pengingat Otomatis langsung menampilkan peringatan di halaman utama Owner/Admin. |

---

## 3. Kontrak Entitas Data Utama (Multi-Tenant Cloudflare D1 dengan `business_id`)

Seluruh tabel bisnis di database **Cloudflare D1 (`cakevelys-saas-db`)** (terdefinisi di `migrations/0001_initial_schema.sql`) wajib memiliki kolom `business_id` agar tiap toko terisolasi penuh:

1. `tenants` (`businesses`): profil toko, kapasitas harian (`maxOrdersPerDay`, `maxHoursPerDay`), teks ketentuan (`termsText`), `staticQrisString`, katalog produk & estimasi jam kerja.
2. `customers`: data pelanggan (`name`, `instagramHandle`, `phone`, `notes`, `businessId`).
3. `orders`: `orderCode`, `customerId`, `items[]` (kategori, rasa, ukuran, tulisan, kerumitan, estimasi jam), `referenceImageUrl`, `deliveryDate`, `deliveryTime`, `deliveryMethod`, `isSameDay`, `pricing` (`basePrice`, `designFee`, `deliveryFee`, `addonsFee`, `total`), `paymentStatus` (`pending_payment`, `waiting_verification`, `paid`, `expired`), `paymentDeadline`, `paymentProofName`, `orderStatus` (`unprocessed`, `in_progress`, `ready_to_deliver`, `completed`), `rescheduleHistory[]`, `businessId`.
4. `complaints`: `orderId`, `customerId`, `category`, `description`, `resolutionType` (`remake`, `refund_20`), `compensationAmount`, `status`, `businessId`.
5. `suppliers`: `name`, `channel` (`offline` / `online`), `leadTimeDays`, `isBackup`, `contact`, `businessId`.
6. `inventory`: `name`, `unit`, `currentStock`, `minThreshold`, `primarySupplierId`, `backupSupplierId`, `businessId`.
7. `purchases`: `supplierId`, `date`, `receiptNumber`, `items[]`, `totalCost`, `status` (`ordered` / `received`), `businessId`.

---

## 4. Isolasi Multi-Bisnis SaaS di Cloudflare Workers + D1

Karena seluruh hosting dan data berjalan di ekosistem **All-in-One Cloudflare (Workers + Static Assets + D1)**:
- **Tidak ada akses langsung dari browser ke database D1** dan tidak ada kunci rahasia database di kode frontend maupun repositori GitHub.
- Seluruh permintaan data dari React (`StoreContext.jsx`) dikirim ke endpoint `/api/*` di **Cloudflare Worker (`worker/index.js`)**, yang mengakses binding `env.DB` di sisi server.
- Setiap query SQL wajib memakai *parameterized query* dengan syarat `WHERE business_id = ?` sehingga data Toko A dan Toko B terpisah penuh.
- Pada tahap *Go-Live* resmi (setelah login akun aktif), `business_id` ditetapkan dari sesi/token login terverifikasi di server Worker (bukan percaya header/URL dari browser), sehingga akun Toko A secara teknis tidak mungkin mengakses data Toko B.

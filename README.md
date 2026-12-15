# Cakevelys SaaS · Platform Web Terintegrasi untuk Bisnis Kue Custom

Tugas Akhir Mata Kuliah **Sistem Informasi Manajemen (SIM)** · **Kelompok 3** (Dosen Pengampu: **Pak Nana**).

Aplikasi web **SaaS (*Software as a Service*)** yang menggabungkan **Portal Pemesanan Mandiri Pelanggan** (katalog 11 produk Pricelist 2026, keranjang belanja, pembayaran **QRIS Dinamis Nominal Pas**, akun pelanggan, pelacakan pesanan, dan komplain) dengan **Portal Vendor Terintegrasi ERP, SCM, dan CRM** untuk studi kasus mitra **Cakevelys** (kue custom *homemade* milik Kak Namira di Banyumanik, Semarang).

> **Catatan Arsip Tugas Sebelumnya:** Folder `17 nov/`, file `17 nov.md`, dan `Kurnia Meydiana.md` adalah arsip tugas riset kelompok sebelumnya dan **dijaga utuh (jangan diubah atau dihapus)**.

---

## Fitur Utama

### 1. Portal Pelanggan (Bento Grid Storefront)
- **Katalog & Pesan (11 Produk Pricelist 2026)**: Custom Cake (10-18 cm & Tier), Custom Cookie (12-18 cm & Custom), serta Mentai Cake (10-14 cm) dengan foto live, pilihan rasa, tingkat kerumitan desain, add-on dekorasi, dan estimasi kapasitas produksi harian.
- **Keranjang & QRIS Dinamis Nominal Pas**: Menggunakan QRIS resmi **Cakevelys** (`NMID: ID1021117240601`, Kota Semarang) yang otomatis mengunci nominal tagihan di EMVCo Tag 54 + CRC-16, unggah bukti transfer, dan tombol konfirmasi cepat ke WhatsApp.
- **Akun Pelanggan, Lacak Pesanan & Komplain**: Simpan profil nama & WhatsApp pelanggan, lacak progres pesanan secara mandiri, serta ajukan komplain yang langsung terhubung ke menu CRM Portal Vendor.
- **Responsif Lintas Perangkat**: Tampilan rapi untuk desktop, tablet, dan mobile lengkap dengan halaman Home, Tentang Kami, dan Hubungi Kami (WhatsApp & Instagram).

### 2. Portal Vendor / Admin (Bento Grid x Modern Minimalism)
- **Dashboard & Keuangan (ERP)**: Ringkasan KPI harian, slot kapasitas dapur, analisis arus kas (Sankey diagram & pie chart komposisi), serta manajemen pesanan dan verifikasi bukti QRIS.
- **Rantai Pasok (SCM)**: Pemantauan stok bahan baku, pemasok, dan pencatatan nota pembelian.
- **Pelanggan, Voucher & Komplain (CRM)**: Riwayat pelanggan, pengelolaan kode voucher (aktif/nonaktif & kuota pemakaian), serta penanganan komplain dengan perhitungan kompensasi otomatis di sisi server.
- **Keamanan Portal Vendor**: Autentikasi akun berbasis Cloudflare D1 dengan hash salted SHA-256, sesi token 12 jam, rate limiting brute-force (`HTTP 429`), proteksi CSRF Same-Origin, kontrol akses Pemilik vs Admin, dan fitur reset/ubah sandi langsung dari portal.

---

## Arsitektur All-in-One Cloudflare

Seluruh aplikasi (tampilan website + API server + database) berjalan dalam **1 ekosistem Cloudflare**:
- **Frontend:** React + Vite (`src/`)
- **Hosting Web & API Server:** **Cloudflare Pages + Worker (`worker/index.js`, `wrangler.jsonc`, `@cloudflare/vite-plugin`)**
- **Database Utama:** **Cloudflare D1 (`cakevelys-saas-db`)** dengan skema SQL di `migrations/0001_initial_schema.sql` (seluruh tabel bisnis berkolom `business_id` dan diakses eksklusif melalui API Worker dengan *parameterized query*)
- **Link Web Live (Cloudflare Pages + D1):** https://cakevelys-saas.pages.dev

## Cara Menjalankan Aplikasi di Laptop

Pastikan **Node.js** sudah terpasang di laptop. Pengembangan lokal tidak memerlukan login Cloudflare karena Vite otomatis menjalankan emulator Worker + D1 lokal.

1. Tarik pembaruan terbaru dari `main` lalu pasang dependensi:
   ```powershell
   git pull origin main
   npm.cmd install
   ```
2. Jalankan server lokal untuk melihat tampilan website + API D1 lokal di browser:
   ```powershell
   npm.cmd run dev
   ```
3. Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`) di browser.

---

## Dokumen Rancangan & Panduan Kerja Tim (`docs/`)

| File | Isi Utama |
| :--- | :--- |
| `PROJECT_RULES.md` | **WAJIB DIBACA semua anggota & AI sebelum coding** · aturan "1 Konsep", palet warna, wilayah folder 4 orang, dan larangan bisnis/keamanan. |
| `docs/01-ringkasan-wawancara-dan-analisis-masalah.md` | Fakta notulen wawancara Cakevelys, pemisahan fakta vs hipotesis, analisis masalah, penyebab, dampak, dan prioritas. |
| `docs/02-proses-bisnis-as-is-dan-to-be.md` | Alur proses saat ini (*As-Is*) vs usulan (*To-Be*) berbasis pemesanan mandiri web, QRIS Dinamis Opsi 2, tracking otomatis, & pemisahan batal vs komplain. |
| `docs/03-kebutuhan-dan-batasan-mvp.md` | Ruang lingkup MVP (Portal Pelanggan + ERP + SCM + CRM + SaaS), peran pengguna, dan fitur yang sengaja ditunda. |
| `docs/04-integrasi-erp-scm-crm.md` | Alur integrasi "Satu Data Pesanan sebagai Penghubung", rancangan tabel `business_id`, dan keamanan multi-bisnis **Cloudflare Workers + D1**. |
| `docs/05-asumsi-dan-pertanyaan-lanjutan.md` | Asumsi sementara, status verifikasi, draf chat *follow-up* ke Kak Namira, dan panduan privasi Google Sheets. |
| `docs/06-skenario-uji-coba-manual.md` | 8 skenario uji coba manual (*UAT*) untuk seluruh alur inti + uji isolasi multi-bisnis SaaS. |
| `docs/07-pembagian-kerja-tim.md` | Pembagian kerja 4 orang, nama *branch* GitHub anti-bentrok, dan **Template Prompt Wajib 1 Konsep** untuk AI tiap anggota. |

---

## Aturan Keamanan & Privasi Wajib

1. **Dilarang keras** memasukkan data pribadi pelanggan asli Cakevelys ke dalam kode atau repositori GitHub.
2. **Dilarang keras** menyimpan *password* plaintext, *API key* rahasia, atau kredensial database di kode sisi browser maupun GitHub (`.env` sudah masuk `.gitignore`).

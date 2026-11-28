# Cakevelys SaaS — Platform Web Terintegrasi untuk Bisnis Kue Custom

Tugas Akhir Mata Kuliah **Sistem Informasi Manajemen (SIM)** — **Kelompok 3** (Dosen Pengampu: **Pak Nana**).

Aplikasi web berbentuk **SaaS (*Software as a Service*)** yang menggabungkan **Portal Pemesanan Mandiri Pelanggan** (pesan langsung, bayar dengan **QRIS Dinamis "Nominal Pas"**, dan lacak status pesanan) dengan **Back-Office Terintegrasi ERP, SCM, dan CRM** untuk studi kasus mitra **Cakevelys** (kue custom *homemade* milik Kak Namira), serta dirancang *multi-tenant* agar kelak dapat dipakai oleh UMKM kue custom lain.

> **Catatan Arsip Tugas Sebelumnya:** Folder `17 nov/`, file `17 nov.md`, dan `Kurnia Meydiana.md` adalah arsip tugas riset kelompok sebelumnya dan **dijaga utuh (jangan diubah atau dihapus)**.

---

## Arsitektur All-in-One Cloudflare

Seluruh aplikasi (tampilan website + API server + database) berjalan dalam **1 ekosistem Cloudflare**:
- **Frontend:** React + Vite (`src/`)
- **Hosting Web & API Server:** **Cloudflare Workers + Static Assets** (`worker/index.js`, `wrangler.jsonc`, `@cloudflare/vite-plugin`)
- **Database Utama:** **Cloudflare D1 (`cakevelys-saas-db`)** dengan skema SQL di `migrations/0001_initial_schema.sql` (seluruh tabel bisnis berkolom `business_id` dan diakses eksklusif melalui API Worker dengan *parameterized query*)
- **Link Web Live (Ramah HP Android — Cloudflare Pages + D1):** `https://cakevelys-saas.pages.dev`
- **Link Alternatif (Cloudflare Workers + D1):** `https://cakevelys-saas.cakevelys-sim.workers.dev`

## Cara Menjalankan Aplikasi di Laptop (Untuk Anggota 1, 2, 3 & 4)

Pastikan **Node.js** sudah terpasang di laptop. Anggota 2, 3, dan 4 **tidak perlu login Cloudflare** untuk mengembangkan secara lokal — Vite otomatis menjalankan emulator Worker + D1 lokal di laptop masing-masing!

1. Tarik pembaruan terbaru dari `main` lalu pasang paket dependensi:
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
| `PROJECT_RULES.md` | **WAJIB DIBACA semua anggota & AI sebelum coding** — aturan "1 Konsep", palet warna, wilayah folder 4 orang, dan larangan bisnis/keamanan. |
| `docs/01-ringkasan-wawancara-dan-analisis-masalah.md` | Fakta notulen wawancara Cakevelys, pemisahan fakta vs hipotesis, analisis masalah–penyebab–dampak, dan prioritas. |
| `docs/02-proses-bisnis-as-is-dan-to-be.md` | Alur proses saat ini (*As-Is*) vs usulan (*To-Be*) berbasis pemesanan mandiri web, QRIS Dinamis Opsi 2, tracking otomatis, & pemisahan batal vs komplain. |
| `docs/03-kebutuhan-dan-batasan-mvp.md` | Ruang lingkup MVP (Portal Pelanggan + ERP + SCM + CRM + SaaS), peran pengguna, dan fitur yang sengaja ditunda. |
| `docs/04-integrasi-erp-scm-crm.md` | Alur integrasi "Satu Data Pesanan sebagai Penghubung", rancangan tabel `business_id`, dan keamanan multi-bisnis **Cloudflare Workers + D1**. |
| `docs/05-asumsi-dan-pertanyaan-lanjutan.md` | Asumsi sementara, status verifikasi, draf chat *follow-up* ke Kak Namira, dan panduan privasi Google Sheets. |
| `docs/06-skenario-uji-coba-manual.md` | 8 skenario uji coba manual (*UAT*) untuk seluruh alur inti + uji isolasi multi-bisnis SaaS memakai data fiktif. |
| `docs/07-pembagian-kerja-tim.md` | Pembagian kerja 4 orang, nama *branch* GitHub anti-bentrok, dan **Template Prompt Wajib 1 Konsep** untuk AI tiap anggota. |

---

## Aturan Keamanan & Privasi Wajib

1. **Dilarang keras** memasukkan data pribadi pelanggan asli Cakevelys ke dalam kode, contoh data demo, atau repositori GitHub. Seluruh data uji memakai data fiktif.
2. **Dilarang keras** menyimpan *password*, *API key* rahasia, atau `service_role key` database di kode sisi browser maupun GitHub (`.env` sudah masuk `.gitignore`).

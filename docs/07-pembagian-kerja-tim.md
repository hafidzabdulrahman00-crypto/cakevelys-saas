# 07 — Pembagian Kerja 4 Orang & Panduan Kolaborasi GitHub ("1 Konsep")

Dokumen ini mengatur cara kerja 4 anggota **Kelompok 3** di repo `cakevelys-saas` agar **walaupun tiap anggota memakai AI dan prompt yang berbeda, hasilnya tetap 1 konsep, rapi, saling terhubung, dan bebas bentrok (*merge conflict*)**.

---

## 1. Pembagian Tugas 4 Anggota (Folder Eksklusif)

Isi kolom **Nama Anggota** sesuai kesepakatan kelompok (Bayu Dwi Afriyan, Hafidz Abdul Rahman, Kurnia Meydiana, Zahrani Ghaida Zhafirah):

| Peran | Nama Anggota | Branch Git | Wilayah Folder Eksklusif | Fitur yang Dibangun |
| :--- | :--- | :--- | :--- | :--- |
| **Anggota 1** *(Lead Fondasi, Integrasi Keseluruhan, Polish UI/UX, Audit & Finalisasi Sistem)* | Bayu Dwi Afriyan | `feat/foundation-dashboard` | Fondasi (`wrangler.jsonc`, `worker/`, `migrations/`, `App.jsx`, `components/`, `context/`, `styles/`, `utils/`), `src/features/dashboard/`, `src/features/settings/` | Pondasi React + Vite, tema 1 konsep, integrasi keseluruhan **Cloudflare Pages + Workers + D1**, `StoreContext`, utilitas **QRIS Dinamis Nominal Pas**, **Dashboard & Pengaturan Toko SaaS**, polish UI/UX lintas perangkat, audit keamanan & bug, serta finalisasi sistem dan *review & merge* PR di GitHub. |
| **Anggota 2** *(Portal Pelanggan / Storefront)* | Hafidz Abdul Rahman | `feat/storefront` | `src/features/storefront/` | **Portal Pemesanan Mandiri** (katalog, form custom, slot harian terbaca otomatis, 4 komponen harga, *notes/disclaimer*), **Halaman Pembayaran QRIS Dinamis Opsi 2 + upload bukti bayar**, dan **Halaman Lacak Pesanan (*Order Tracking*)**. |
| **Anggota 3** *(Order Admin, CRM & Koordinasi Vendor)* | Kurnia Meydiana | `feat/orders-crm` | `src/features/orders-admin/`, `src/features/crm/` | **Kelola Pesanan Masuk** (verifikasi bayar 1 klik `Lunas`, update status tracking sampai `Selesai`, jadwal harian & *Same-Day*, **Reschedule maks. H-1** tanpa *cancel+refund*), **CRM Pelanggan** (riwayat otomatis & catatan komplain salah produksi: buat ulang / refund ±20%), serta **koordinasi langsung dengan vendor Cakevelys**. |
| **Anggota 4** *(SCM & Keuangan)* | Zahrani Ghaida Zhafirah | `feat/scm-finance` | `src/features/scm/`, `src/features/finance/` | **Master Pemasok** (utama/cadangan, offline/online 3–4 hari), **Pembelian & Nota** (`Dipesan` → `Diterima` → stok naik + masuk pengeluaran), **Daftar Stok Terbaca** (tanda menipis `<= 1`, update manual tanpa potong resep otomatis), dan **Laporan Penjualan & Keuangan Bulanan Otomatis**. |

---

## 2. Alur Kerja GitHub Anti-Bentrok (Langkah Demi Langkah)

1. **Fase A (Anggota 1 dulu):** Anggota 1 menyelesaikan Tahap 1 (fondasi + `PROJECT_RULES.md` + `StoreContext` + Dashboard & Pengaturan Toko) lalu mengunggahnya ke branch `main`.
2. **Fase B (Anggota 3 & 4 kerja bersamaan — sangat mudah, tidak perlu login Cloudflare!):**
   - Tarik kode terbaru dari `main` lalu pasang paket baru (`@cloudflare/vite-plugin`):
     ```powershell
     git checkout main
     git pull origin main
     npm.cmd install
     npm.cmd run dev
     ```
   - Buat branch masing-masing (cukup 1 kali):
     ```powershell
     git checkout -b feat/orders-crm
     ```
     *(Atau `git checkout -b feat/scm-finance` untuk Anggota 4).*
   - Kerjakan **hanya** file di dalam folder wilayah masing-masing. Data yang kamu simpan saat tes lokal otomatis memakai emulator **Cloudflare D1** di laptopmu!
3. **Fase C (Gabung lewat Pull Request):**
   - Simpan dan unggah perubahan ke branch sendiri:
     ```powershell
     git add .
     git commit -m "Tambah fitur [nama fitur]"
     git push -u origin feat/storefront
     ```
   - Buka GitHub di browser → klik **Compare & pull request** → buat **Pull Request (PR)** ke `main`.
   - Anggota 1 memeriksa sebentar apakah `npm.cmd run build` berjalan tanpa error, lalu klik **Merge**.
   - Setelah di-merge, anggota lain jalankan `git checkout main` → `git pull origin main` agar mendapat kode terbaru teman-temannya.

---

## 3. Template "Prompt Wajib 1 Konsep" (Salin-Tempel ke AI Pilihan Masing-Masing)

Setiap anggota **WAJIB** menempelkan prompt ini di awal sesi dengan AI apa pun (Antigravity, ChatGPT, Claude, Gemini, Cursor, dll.):

```text
Saya mengerjakan tugas akhir SIM (Cakevelys SaaS — aplikasi web kue custom) dalam tim 4 orang.
SEBELUM menulis kode apa pun, WAJIB baca file berikut di repositori ini:
1. PROJECT_RULES.md
2. docs/03-kebutuhan-dan-batasan-mvp.md
3. docs/04-integrasi-erp-scm-crm.md
4. src/context/StoreContext.jsx
5. src/components/ui/index.jsx

Peran saya: Anggota [isi: 2 / 3 / 4]
Folder wilayah eksklusif saya: [isi: src/features/storefront/ ATAU src/features/orders-admin/ & src/features/crm/ ATAU src/features/scm/ & src/features/finance/]

Aturan ketat yang WAJIB dipatuhi:
- JANGAN mengubah file di luar folder wilayah saya (jangan ubah App.jsx, StoreContext.jsx, theme.css, atau folder 17 nov/).
- Gunakan Bahasa Indonesia yang konsisten, komponen UI dari src/components/ui/index.jsx, dan kelas CSS dari src/styles/theme.css (jangan instal library CSS baru).
- Gunakan hanya data dan fungsi dari useStore() di src/context/StoreContext.jsx.
- Patuhi aturan bisnis: pembayaran QRIS Dinamis Opsi 2 menggunakan src/utils/qris.js (tanpa payment gateway), tidak ada tombol cancel+refund untuk pembatalan pelanggan (hanya reschedule maks H-1), komplain salah produksi adalah alur terpisah (buat ulang / refund ±20%), dan JANGAN membuat pengurangan stok otomatis berbasis resep.
- Gunakan 100% data fiktif, jangan simpan password/API key.

Tugas kecil saya sekarang: [jelaskan 1 fitur yang sedang dikerjakan].
Jelaskan dulu file yang akan dibuat/diubah sebelum menulis kode.
```

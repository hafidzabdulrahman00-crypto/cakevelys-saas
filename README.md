# Cakevelys SaaS — Platform Web Terintegrasi untuk Bisnis Kue Custom

Tugas Akhir Mata Kuliah **Sistem Informasi Manajemen (SIM)** — **Kelompok 3** (Dosen Pengampu: **Pak Nana**).

Aplikasi web berbentuk **SaaS (*Software as a Service*)** yang menggabungkan **Portal Pemesanan Mandiri Pelanggan** (pesan langsung, bayar dengan **QRIS Dinamis "Nominal Pas"**, dan lacak status pesanan) dengan **Back-Office Terintegrasi ERP, SCM, dan CRM** untuk studi kasus mitra **Cakevelys** (kue custom *homemade* milik Kak Namira), serta dirancang *multi-tenant* agar kelak dapat dipakai oleh UMKM kue custom lain.

> **Catatan Arsip Tugas Sebelumnya:** Folder `17 nov/`, file `17 nov.md`, dan `Kurnia Meydiana.md` adalah arsip tugas riset kelompok sebelumnya dan **dijaga utuh (jangan diubah atau dihapus)**.

---

## Cara Menjalankan Aplikasi di Laptop (Untuk Pemula)

Pastikan **Node.js** sudah terpasang di laptop, lalu buka terminal di folder repo ini:

1. Pasang paket dependensi (cukup 1 kali setelah `git clone` atau saat `package.json` berubah):
   ```powershell
   npm.cmd install
   ```
2. Jalankan server lokal untuk melihat tampilan website di browser:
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
| `docs/04-integrasi-erp-scm-crm.md` | Alur integrasi "Satu Data Pesanan sebagai Penghubung", rancangan tabel `business_id`, dan keamanan *Row Level Security* (RLS). |
| `docs/05-asumsi-dan-pertanyaan-lanjutan.md` | Asumsi sementara, status verifikasi, draf chat *follow-up* ke Kak Namira, dan panduan privasi Google Sheets. |
| `docs/06-skenario-uji-coba-manual.md` | 8 skenario uji coba manual (*UAT*) untuk seluruh alur inti + uji isolasi multi-bisnis SaaS memakai data fiktif. |
| `docs/07-pembagian-kerja-tim.md` | Pembagian kerja 4 orang, nama *branch* GitHub anti-bentrok, dan **Template Prompt Wajib 1 Konsep** untuk AI tiap anggota. |

---

## Aturan Keamanan & Privasi Wajib

1. **Dilarang keras** memasukkan data pribadi pelanggan asli Cakevelys ke dalam kode, contoh data demo, atau repositori GitHub. Seluruh data uji memakai data fiktif.
2. **Dilarang keras** menyimpan *password*, *API key* rahasia, atau `service_role key` database di kode sisi browser maupun GitHub (`.env` sudah masuk `.gitignore`).

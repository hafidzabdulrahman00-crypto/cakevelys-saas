# 01 — Ringkasan Wawancara dan Analisis Masalah

- **Mata Kuliah:** Sistem Informasi Manajemen (SIM) — Kelompok 3 (4 anggota)
- **Dosen Pengampu:** Pak Nana (dan asisten dosen)
- **Mitra Studi Kasus (Terverifikasi):** **Cakevelys** *(catatan: pada transkrip notulen awal tertulis "Cake Felice" karena salah tulis/dengar; kelompok mengonfirmasi nama resmi adalah **Cakevelys**)*
- **Narasumber:** Kak Namira (Owner)

> **Pemisahan Status Informasi:** Dokumen ini membedakan secara tegas **Fakta Wawancara** (dari notulen) dengan **Analisis/Hipotesis Awal** (yang angka frekuensi & kerugiannya masih perlu diukur).

---

## 1. Fakta dari Notulen Wawancara

### A. Profil Usaha dan Tim
- Usaha kue custom *homemade* (100% buatan rumahan) dengan kategori produk: **Cake**, **Cookies**, dan **Mentai Cake**.
- Dijalankan oleh **2 orang**:
  - **Admin:** mengelola DM Instagram, mengirim format pemesanan, input ke Google Sheets, mengingatkan jadwal secara manual.
  - **Owner (Kak Namira):** produksi sendiri, belanja bahan baku, pengecekan rutin pesanan (pagi & sore), menangani revisi/komplain.

### B. Pemesanan, Pencatatan, dan Pembayaran
- **Saluran pemesanan saat ini:** hanya lewat **DM Instagram** (tanpa WhatsApp) agar mudah diakses dan dipantau bersama oleh Owner dan Admin.
- **Alur saat ini:** Pelanggan DM IG → konsultasi desain → admin kirim format order → pelanggan bayar penuh → admin input manual ke Google Sheets → produksi.
- **Google Sheets mencatat:** detail order & request custom, tanggal, pengiriman, harga, riwayat pesanan, serta perhitungan **rata-rata dan total penjualan bulanan** dengan dropdown status (`belum diproses`, `sedang diproses`, `selesai`) & checklist coret.
- **Kendala pencatatan:** saat chat ramai, pesanan kadang terlewat (*miss*) dan belum masuk Sheets; diatasi dengan cek manual pagi & sore.
- **Aturan pembayaran & jadwal:** wajib **Full Payment di muka** (tanpa DP) dengan **batas waktu pembayaran**; tidak boleh *cancel* & tidak ada *refund*; perubahan tanggal (*reschedule*) maksimal **H-1**.

### C. Produksi, Kapasitas, dan Estimasi Waktu
- **Kapasitas:** maksimal **5–6 pesanan per hari** (produksi sendiri oleh Owner).
- **Jadwal:** umumnya H-1; menerima *same-day order* paling cepat **3 jam sebelum jam antar**.
- **Estimasi waktu pengerjaan:**
  - **Cake:** pembuatan ±3 jam + dekorasi 30 menit–3 jam (**±3,5–6 jam**).
  - **Cookies:** pembuatan ±30 menit + dekorasi 30 menit–1,5 jam (**±1–2 jam**).
  - **Mentai Cake:** pembuatan ±30 menit + dekorasi 30 menit–1,5 jam (**±1–2 jam**).

### D. Kesalahan Produksi, Keterlambatan, Stok, dan Harga
- **Kendala mutu & ekspektasi:** salah desain/ukuran/rasa/tanggal (*human error*) disebut paling merugikan (sumber utama kerugian saat harus buat ulang atau *refund* ±20%); karena 100% *homemade*, hasil tidak selalu 100% persis referensi. Keterlambatan pengiriman pernah terjadi (terakhir 1 minggu sebelum wawancara) saat pesanan rumit menumpuk atau perlu revisi.
- **Stok & pemasok:** manual/fleksibel (beli saat sisa sedikit mis. sisa 1), tidak ada catatan rutin bahan masuk/keluar (hanya simpan nota belanja), kedaluwarsa sangat jarang karena bahan segar & cepat berputar; beli *offline* dan *online* (estimasi kirim **3–4 hari**) serta punya **pemasok cadangan (*backup*)**.
- **Komponen harga:** Harga Dasar Kue (*Base Cake*), Biaya Desain (*Design Fee*), Ongkir (*Delivery Fee*), dan Tambahan (*Add-ons*: lilin/topper). Margin dihitung dari HPP + estimasi biaya operasional tak langsung (listrik, air).
- **Pelanggan:** riwayat tersimpan di Sheets tetapi belum dimanfaatkan untuk *loyalty program* atau promosi lanjutan.

---

## 2. Analisis Masalah Utama (Hipotesis Awal) dan Fokus Keputusan Tim

| Prioritas | Hipotesis Masalah | Kemungkinan Penyebab | Dampak ke Bisnis | Penanganan di MVP Kelompok 3 |
| :-: | :--- | :--- | :--- | :--- |
| **P1 (Fokus Utama)** | **1. Pesanan terlewat & input manual lambat** | Salin-tempel manual dari DM ke Google Sheets saat chat ramai; tidak ada sistem order mandiri yang langsung menyimpan & melacak status otomatis. | Kehilangan omzet, panik dekat hari-H, dan habis waktu cek manual pagi–sore. | **Portal Pesan Mandiri Pelanggan** + data order otomatis masuk ke database & *tracking* status sampai selesai. |
| **P1 (Fokus Utama)** | **2. Pembayaran & status pesanan kurang transparan** | Pelanggan perlu mengetik nominal manual & bertanya status pesanan di DM; admin harus melacak manual mana yang sudah lunas/belum. | Beban chat berulang, salah nominal transfer, dan risiko order belum lunas tercampur jadwal. | **QRIS Dinamis "Nominal Pas" (Opsi 2)** + unggah bukti bayar di web + verifikasi 1 klik Admin + **Halaman Lacak Pesanan (*Order Tracking*)**. |
| **P1 (Fokus Utama)** | **3. Keterlambatan saat kuota harian penuh** | Pelanggan tidak melihat kepadatan jadwal, dan penjadwalan belum menghitung slot (5–6/hari) & estimasi jam kerja produk (*Cake* vs *Cookies/Mentai*). | Melewati jam kirim yang diminta & efek domino keterlambatan. | **Kuota slot harian otomatis terbaca** saat pelanggan pilih tanggal + peringatan kapasitas & *same-day* di sisi Admin/Owner. |
| **P2 (Pendukung Terintegrasi)** | **4. Stok bahan & pemasok belum tercatat rapi** | Hanya simpan nota belanja tanpa daftar stok & pengingat waktu kirim pemasok online (3–4 hari). | Risiko telat beli bahan online & sulit memantau pengeluaran bahan dibanding penjualan bulanan. | **Modul SCM Sederhana** (daftar stok terbaca, penanda menipis `<= 1`, pemasok utama/cadangan, pembelian & nota masuk pengeluaran ERP — *tanpa potong resep otomatis*). |
| **Catatan Scope** | **5. Kesalahan dekorasi/*human error* saat produksi & loyalitas lanjutan** | Sifat pengerjaan *handmade* & belum ada program loyalitas. | Risiko revisi/komplain (*buat ulang / refund ±20%*). | **Keputusan MVP Kelompok 3:** Tidak membangun modul QC dapur/loyalitas yang rumit dulu; formulir order terstruktur oleh pelanggan otomatis mengurangi salah salin-tempel, sementara komplain salah produksi tetap dicatat ringkas di CRM. |

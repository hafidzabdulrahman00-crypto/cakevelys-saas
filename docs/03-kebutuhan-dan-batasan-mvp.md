# 03 — Daftar Kebutuhan dan Batasan MVP

Dokumen ini mendefinisikan ruang lingkup **MVP (*Minimum Viable Product*)** yang telah disesuaikan dengan keputusan Kelompok 3: **Website Pemesanan & Pembayaran Langsung Pelanggan (QRIS Dinamis Opsi 2) + Tracking Otomatis sampai Selesai + Back-Office ERP–SCM–CRM Multi-Bisnis (SaaS)**.

---

## 1. Fitur yang MASUK MVP (Tahap 1–6)

### A. Fondasi SaaS Multi-Bisnis & Dashboard (Anggota 1)
- **Pengaturan Toko SaaS (*Multi-Tenant*):** profil toko, katalog produk & harga dasar, kuota slot harian (default 5–6 pesanan/hari), batas jam kerja harian, teks ketentuan (*no-cancel*, *reschedule* H-1, *100% homemade*), unggah/input string **QRIS Statis** toko (dengan uji coba langsung konversi QRIS Dinamis Opsi 2), serta pemilih toko simulasi & peran (**Owner / Admin**).
- **Dashboard & Pengingat Otomatis:** ringkasan pesanan hari ini, menunggu verifikasi bayar, slot harian terpakai, peringatan pesanan *Same-Day* & H-1, dan peringatan **Stok Menipis** (dari SCM).

### B. Portal Pemesanan Mandiri, QRIS Dinamis Opsi 2 & Tracking Pelanggan (Anggota 2)
- **Form Pemesanan Mandiri Pelanggan:** pilih produk (*Cake*, *Cookies*, *Mentai Cake*), rasa, ukuran, tulisan, *add-ons* (lilin/topper), unggah foto referensi, pilih tanggal & jam kirim dengan **indikator kuota slot harian langsung terbaca**, rincian 4 komponen harga otomatis (*Base Cake*, *Design Fee*, *Delivery Fee*, *Add-ons*), dan persetujuan ketentuan usaha.
- **Pembayaran Langsung dengan QRIS Dinamis "Nominal Pas" (Opsi 2):** sistem otomatis mengonversi QRIS statis toko menjadi QRIS dinamis dengan **nominal rupiah terkunci pas** (standar EMVCo CRC-16, Rp0 biaya *payment gateway*), menampilkan batas waktu pembayaran, dan menyediakan unggah bukti bayar langsung di halaman order.
- **Halaman Lacak Pesanan (*Order Tracking*):** pelanggan memasukkan kode order (mis. `CV-2026-001`) untuk melihat status progres secara langsung dari awal hingga `Selesai`.

### C. Manajemen Pesanan Masuk, Verifikasi Bayar, Tracking & CRM (Anggota 3)
- **Antrean Pesanan Masuk Otomatis:** menampilkan semua pesanan dari portal pelanggan, detail custom + foto referensi, bukti bayar pelanggan, dan tombol **Verifikasi Lunas (1 klik)** atau tandai `Kedaluwarsa` jika melewati batas bayar.
- **Update Status Tracking & Jadwal Ringkas:** mengubah status pesanan (`Belum Diproses` → `Sedang Diproses` → `Siap Kirim` → `Selesai`), penanda *Same-Day* (peringatan jika < 3 jam), ringkasan beban per tanggal (jumlah order + estimasi jam kerja), dan fitur **Reschedule maks. H-1** *(tanpa tombol cancel+refund)*.
- **CRM Pelanggan & Komplain Ringkas:** daftar pelanggan & riwayat pesanan otomatis tersimpan dari setiap order, ditambah pencatatan komplain kesalahan produksi (opsi *Buat Ulang* atau *Refund ±20%*) yang terpisah dari pembatalan.

### D. Pemasok, Pembelian Bahan, Stok Terbaca & Laporan Keuangan Otomatis (Anggota 4)
- **Master Pemasok (*Supplier*):** nama, kanal (*Offline / Online*), estimasi kirim (mis. 3–4 hari), status **Utama / Cadangan (*Backup*)**.
- **Pembelian Bahan & Nota:** catat belanja, nomor/info nota, ubah status `Dipesan` → `Diterima` (otomatis menambah stok di SCM & tercatat sebagai pengeluaran di ERP).
- **Daftar Stok Bahan Terbaca:** jumlah stok per item, penanda **"Stok Menipis"** (default `<= 1`), tombol penyesuaian stok manual *(tanpa pengurangan otomatis berbasis resep)*.
- **Laporan Penjualan & Keuangan Otomatis:** menghitung otomatis **Total & Rata-rata Penjualan Bulanan** dari setiap order `Selesai` (menggantikan Google Sheets), total pengeluaran bahan (SCM), potongan kompensasi komplain (CRM), dan catatan estimasi biaya operasional bulanan (listrik/air).

---

## 2. Fitur yang Sengaja DITUNDA (Di Luar MVP)

| Fitur Ditunda | Alasan Singkat |
| :--- | :--- |
| **Integrasi otomatis DM / API Instagram** | Portal pemesanan web mandiri sudah menjadi pintu masuk terstruktur agar pesanan tidak terlewat tanpa kerumitan verifikasi API Meta. |
| ***Payment Gateway* otomatis berbiaya (Midtrans/Xendit Live)** | Menimbulkan biaya potongan transaksi & butuh verifikasi legalitas usaha; QRIS Dinamis Opsi 2 + verifikasi 1 klik Admin memberi pengalaman bayar pas tanpa biaya. |
| **Modul QC Dapur / Pemeriksaan Human Error Rumit** | Sesuai keputusan fokus Kelompok 3 untuk memprioritaskan alur order–bayar–tracking otomatis sampai selesai; form terstruktur dari pelanggan sudah menekan salah salin-tempel. |
| **Pengurangan stok otomatis berbasis resep (BOM)** | Dilarang sebelum resep, satuan, dan takaran tiap variasi kue custom terkonfirmasi agar angka stok tidak keliru. |
| **Promosi otomatis, *loyalty program*, fitur AI, & akuntansi penuh** | Di luar prioritas utama MVP; fondasi data pelanggan & keuangan sudah tersimpan rapi untuk pengembangan tahap lanjut. |

---

## 3. Kebutuhan Non-Fungsional & Keamanan SaaS

1. **Isolasi Data Multi-Bisnis (*Multi-Tenant* di Cloudflare Workers + D1):**
   - Setiap data bisnis membawa kolom `business_id` di database **Cloudflare D1** (`cakevelys-saas-db`).
   - Browser tidak pernah mengakses database D1 secara langsung — seluruh baca/tulis melewati server API di **Cloudflare Worker (`worker/index.js`)** yang menyaring seluruh query SQL dengan *parameterized binding* `WHERE business_id = ?` (dan saat mode produksi/login resmi aktif, `business_id` diambil dari sesi login terverifikasi di server).
2. **Keamanan Kunci & Privasi:** tidak ada *API key* rahasia, *password*, atau `service_role key` di browser/GitHub; seluruh data uji dan demo wajib fiktif.
3. **Ramah HP & Laptop:** tampilan responsif untuk pelanggan yang memesan lewat HP, Owner di dapur lewat HP, dan Admin lewat laptop.

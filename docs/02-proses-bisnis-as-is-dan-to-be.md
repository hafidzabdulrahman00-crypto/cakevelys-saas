# 02 — Proses Bisnis Saat Ini (*As-Is*) dan Usulan Proses (*To-Be*)

- **Proses *As-Is*** = alur kerja **Cakevelys** saat ini berdasarkan notulen wawancara.
- **Proses *To-Be*** = usulan alur kerja terotomasi berbasis **Portal Pemesanan Mandiri Pelanggan + QRIS Dinamis Opsi 2 + Tracking Otomatis + Back-Office ERP–SCM–CRM**.

---

## 1. Proses Saat Ini (*As-Is*)

```text
[Pelanggan DM Instagram] (tanpa WA agar Owner & Admin akses bersama)
          |
          v
[Konsultasi Desain & Admin kirim format order manual]
          |
          v
[Pelanggan transfer Full Payment (batas waktu) & kirim bukti di DM]
          |
          v
[Admin salin manual ke Google Sheets]       <-- [!] Rawan terlewat (miss) saat chat ramai
  (Cek manual pagi & sore oleh Owner)       <-- [!] Beban 5-6 order & jam kerja tidak terbaca
          |
          v
[Owner produksi H-1 / Same-Day min 3 jam]   <-- [!] Stok bahan hanya cek manual & simpan nota
          |
          v
[Foto konfirmasi -> Kirim -> Tandai selesai manual di Sheets]
```

---

## 2. Usulan Proses Utama (*To-Be*) — Order Mandiri sampai Selesai Terlacak Otomatis

```text
=== SISI PELANGGAN (PORTAL WEB MANDIRI) ===
[1. Pelanggan buka website toko (Cakevelys / tenant SaaS lain)]
          |
          v
[2. Isi Form Pesanan Custom Terstruktur]
    - Pilih produk (Cake / Cookies / Mentai Cake), rasa, ukuran, tulisan, add-ons
    - Upload foto referensi
    - Pilih tanggal & jam kirim --> KUOTA SLOT HARIAN (5-6/hari) LANGSUNG TERBACA!
    - Lihat rincian harga otomatis (Base + Design + Delivery + Add-ons)
    - Baca & setujui ketentuan (no-cancel/no-refund, reschedule maks H-1, 100% homemade)
          |
          v
[3. Submit Order -> Data Otomatis Tersimpan Aman & Rapi!]
    |-- Profil pelanggan otomatis tersimpan/terhubung (CRM)
    |-- Pesanan mendapat Kode Order unik (mis. CV-2026-001) & Batas Waktu Bayar
    +-- Halaman langsung menampilkan QRIS DINAMIS "NOMINAL PAS" (Opsi 2, Rp0 fee gateway)
          |
          v
[4. Pelanggan Scan QRIS (nominal otomatis terisi pas!) & Unggah Bukti Bayar di Web]
    (Status: MENUNGGU VERIFIKASI BAYAR; pelanggan bisa pantau kapan saja via Kode Order)
          |
=== SISI ADMIN / OWNER (BACK-OFFICE ERP–SCM–CRM) ===
          v
[5. Admin Cek Mutasi/Notif Masuk -> Klik 1 Tombol "VERIFIKASI LUNAS"]
    - Pesanan masuk antrean produksi aktif & kuota tanggal terkunci penuh
    - Pengingat otomatis di Dashboard (jadwal H-1, Same-Day, hari padat)
          |
          v
[6. Owner/Admin Perbarui Progres Tracking: Diproses -> Siap Kirim -> SELESAI]
    |-- Pelanggan langsung melihat status terbaru di Halaman Lacak Pesanan!
    |-- Saat SELESAI -> Total & Rata-rata Penjualan Bulanan otomatis terhitung (ERP)
    +-- Riwayat belanja pelanggan otomatis terbarui (CRM)
```

---

## 3. Pemisahan Tegas Kebijakan Pembatalan vs Komplain Kesalahan Produksi

1. **Perubahan Jadwal & Pembatalan oleh Pelanggan (Kebijakan Usaha):**
   ```text
   Minta BATAL / REFUND  --> Ditolak sesuai ketentuan toko (tidak ada tombol cancel+refund)
                             [Pesanan belum bayar lewat batas waktu -> status "Kedaluwarsa"]
   Minta UBAH TANGGAL    --> Cek syarat <= H-1 & cek kuota slot tanggal baru
                             --> Simpan perubahan & catat riwayat reschedule
   ```
2. **Komplain Kesalahan Produksi (Alur Terpisah — Ringkas di CRM ↔ ERP):**
   ```text
   Ada komplain murni kesalahan produksi (mis. salah rasa/detail)
          |
          v
   [Catat di CRM terhubung ke ID Pesanan terkait]
          |-- Opsi A: Buat Ulang / Ganti Produk (tanda revisi di jadwal)
          +-- Opsi B: Refund ±20% harga produk (otomatis tercatat di rekap keuangan ERP)
   ```

---

## 4. Alur Pendukung Bahan Baku & Pemasok (*To-Be* Sederhana — SCM)

```text
[Owner pantau Dashboard: pesanan masuk & penanda "Stok Menipis" (<= 1)]
          |
          v
[Lihat Pemasok Utama (offline / online estimasi kirim 3-4 hari) & Pemasok Cadangan]
          |
          v
[Catat Pembelian Bahan + Nota Belanja (Status: Dipesan -> Diterima)]
    |-- Jumlah stok bahan otomatis bertambah (SCM)
    +-- Total belanja bahan otomatis masuk Pengeluaran Bahan di Laporan Keuangan (ERP)

[Penyesuaian Stok Manual]: Owner memperbarui sisa stok dapur secara manual saat cek stok
(TIDAK menggunakan pengurangan bahan mentah otomatis berbasis resep sebelum resep tervalidasi)
```

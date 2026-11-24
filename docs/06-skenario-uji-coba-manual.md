# 06 — Skenario Uji Coba Manual (*User Acceptance Testing*)

Seluruh skenario di bawah ini wajib dijalankan menggunakan **data fiktif/simulasi** (bukan data pribadi pelanggan asli Cakevelys) sebelum presentasi ke **Pak Nana**.

- **Toko Uji 1:** `Cakevelys (Demo Simulasi)`
- **Toko Uji 2 (Uji Multi-Tenant SaaS):** `Dapur Melati (Demo Simulasi B)`
- **Pelanggan Uji:** `Rina Contoh (@rina.contoh)` dan `Budi Simulasi (@budi.simulasi)`

| Kode | Alur Utama yang Diuji | Modul | Hasil yang Diharapkan |
| :-: | :--- | :---: | :--- |
| **UAT-01** | **Pelanggan pesan mandiri di website** (pilih Cake + Add-ons, cek kuota slot tanggal, setujui *notes/disclaimer*) | Portal → CRM & ERP | Order tersimpan otomatis dengan kode unik (`CV-...`), profil pelanggan muncul di CRM, slot tanggal berkurang, status `Menunggu Pembayaran`. |
| **UAT-02** | **Bayar langsung dengan QRIS Dinamis "Nominal Pas" (Opsi 2) & unggah bukti bayar** | Portal → ERP | Kode QRIS dinamis menampilkan nominal tagihan pas (`Rp240.000`), bukti bayar tersimpan, status berubah menjadi `Menunggu Verifikasi`. |
| **UAT-03** | **Verifikasi pembayaran manual 1 klik oleh Admin** | ERP | Status berubah `Lunas`, pesanan masuk antrean produksi aktif, dan halaman Lacak Pesanan pelanggan otomatis menampilkan `Lunas / Antrean Produksi`. |
| **UAT-04** | **Peringatan kapasitas harian, *Same-Day*, & *Reschedule* H-1** | ERP | Hari dengan 5–6 order atau jam kerja tinggi memicu peringatan; *same-day* < 3 jam ditandai; *reschedule* H-1 tersimpan rapi; **tidak ada** tombol *cancel+refund* untuk pembatalan pelanggan. |
| **UAT-05** | **Update status tracking sampai *Selesai* & penutupan order** | ERP → CRM & Portal | Pelanggan melihat progres hingga `Selesai` di halaman Lacak Pesanan; **Total & Rata-rata Penjualan Bulanan** bertambah otomatis; riwayat pelanggan di CRM terbarui otomatis. |
| **UAT-06** | **Catat pemasok, pembelian bahan, penerimaan & stok terbaca** | SCM → ERP | Bahan stok `<= 1` memicu peringatan "Stok Menipis" + info pemasok online (3–4 hari) & cadangan; saat pembelian diubah `Diterima`, stok bertambah otomatis & nominal nota masuk Pengeluaran Bahan ERP. |
| **UAT-07** | **Catat komplain kesalahan produksi (terpisah dari batal)** | CRM → ERP | Komplain menempel ke ID pesanan; pilihan `Refund ±20%` menghitung patokan 20% & tercatat di keuangan ERP; pilihan `Buat Ulang` menandai revisi di jadwal. |
| **UAT-08** | **Isolasi data multi-bisnis SaaS (*Multi-Tenant*) di Cloudflare D1** | SaaS | Pindah dari `Cakevelys (Demo)` ke `Dapur Melati (Demo B)` hanya menampilkan pesanan, pelanggan, stok, dan keuangan milik toko masing-masing (terjamin oleh filter server-side `WHERE business_id = ?` di Cloudflare Worker + D1). |

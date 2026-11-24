# 05 — Daftar Asumsi Sementara, Status Verifikasi, dan Panduan *Follow-Up*

Dokumen ini memisahkan **apa yang sudah terverifikasi**, **asumsi sementara**, dan **panduan tindak lanjut** ke **Kak Namira (Cakevelys)** serta asistensi ke **Pak Nana / asisten dosen**.

---

## 1. Status Verifikasi Internal Kelompok 3

1. **Nama Resmi Mitra (`Cakevelys` — TERVERIFIKASI):** Sudah dikonfirmasi oleh kelompok (bukan "Cake Felice").
2. **Pilihan Teknologi & Infrastruktur All-in-One Cloudflare (TERVERIFIKASI):** Kelompok menetapkan **React + Vite + GitHub + Cloudflare Workers (Static Assets & API) + Cloudflare D1 Database** (dan opsional Cloudflare R2 untuk unggahan foto di tahap lanjut) agar seluruh hosting & data terpusat di 1 akun Cloudflare.
3. **Konsep Utama MVP (TERVERIFIKASI):** Website **Pemesanan & Pembayaran Langsung Pelanggan** dengan **QRIS Dinamis "Nominal Pas" (Opsi 2 — konversi QRIS Statis EMVCo CRC16 + verifikasi 1 klik Admin)**, **Order Tracking otomatis sampai selesai**, **kuota slot harian & stok bahan terbaca**, serta fokus pada sistem order otomatis (tanpa modul QC dapur rumit).
4. **Repo GitHub Kelompok (TERVERIFIKASI):** `https://github.com/hafidzabdulrahman00-crypto/cakevelys-saas`.

---

## 2. Daftar Asumsi Sementara (Akan Diperbarui Setelah *Follow-Up*)

| No | Asumsi Sementara | Dampaknya ke Sistem |
| :-: | :--- | :--- |
| A1 | Pelanggan yang sebelumnya memesan lewat DM IG bersedia membuka tautan website **Cakevelys** (mis. dari bio Instagram atau balasan DM) untuk mengisi detail order & membayar QRIS Dinamis. | Menjadi dasar desain Portal Pemesanan Mandiri yang sederhana & ramah layar HP. |
| A2 | **Cakevelys** memiliki (atau bisa membuat) **QRIS Statis** merchant agar sistem bisa mengonversinya menjadi QRIS Dinamis "Nominal Pas" tanpa biaya *payment gateway*. | Pengaturan Toko menyediakan input string QRIS Statis + mode QRIS demo fiktif untuk uji coba. |
| A3 | Kuota slot harian default adalah **5 pesanan/hari** (dari rentang 5–6/hari) dengan batas jam kerja perkiraan **9 jam/hari**. | Dapat diubah sendiri oleh Owner di Pengaturan Toko SaaS. |
| A4 | Resep & takaran gram bahan tiap produk custom **belum** terstandar. | Stok bahan baku tidak dipotong otomatis per resep; tetap terbaca rapi lewat pembelian masuk & penyesuaian manual. |
| A5 | Batas waktu pembayaran default adalah **6 jam** setelah pesanan dibuat (akan disesuaikan dengan jawaban Kak Namira). | Ditampilkan pada halaman pembayaran pelanggan & pengingat Dashboard. |

---

## 3. Draf Pesan Chat *Follow-Up* ke Kak Namira (Siap Kirim)

> Halo Kak Namira, terima kasih banyak atas waktu wawancara kemarin dengan Kelompok 3 SIM 🙏  
> Sesuai janji kemarin saat terpotong jam kuliah, izin kami konfirmasi beberapa hal singkat via chat agar rancangan website **Cakevelys** benar-benar pas dengan kebutuhan Kakak:
>
> 1. **Fitur paling diharapkan:** Rencananya kami merancang website agar pelanggan bisa langsung isi form pesanan, lihat tanggal yang masih kosong, bayar lewat QRIS dengan nominal otomatis pas, lalu melacak status pesanannya sampai selesai — sementara Kakak & Admin langsung melihat pesanan, penjualan bulanan, dan stok bahan di satu dashboard. Menurut Kakak, apakah alur ini membantu, dan **2–3 hal apa** yang paling Kakak harapkan ada?
> 2. **Gambaran frekuensi (perkiraan saja):** Dalam sebulan terakhir, kira-kira berapa kali sempat terjadi pesanan hampir/sempat terlewat dan keterlambatan kirim?
> 3. **Aturan singkat:** Batas waktu pembayaran biasanya berapa jam ya Kak? Dan untuk *same-day* (min. 3 jam), apakah biasanya khusus *cookies/mentai* atau bisa untuk *cake* juga?
> 4. **QRIS & Perangkat:** Apakah Cakevelys sudah memakai QRIS saat ini? Lalu sehari-hari Kakak & Admin lebih sering mengecek pesanan lewat **HP atau laptop**?
> 5. **Contoh Google Sheets:** Jika berkenan, kami juga izin meminta contoh *template*/struktur Google Sheets penjualan Cakevelys (nama/kontak pelanggan boleh dihapus dulu ya Kak agar privasi tetap aman).
>
> Terima kasih banyak sebelumnya Kak, boleh dibalas santai saat senggang ya 😊

---

## 4. Aturan Privasi Wajib untuk Contoh Google Sheets

Jika Kak Namira mengirimkan contoh Google Sheets asli:
- **DILARANG** mengunggah file yang berisi nama asli, akun IG, nomor HP, alamat, atau bukti transfer pelanggan Cakevelys ke folder proyek, GitHub, ataupun demo aplikasi.
- Ambil hanya **struktur kolom**, **kategori produk**, dan **cara hitung total/rata-rata penjualan**.

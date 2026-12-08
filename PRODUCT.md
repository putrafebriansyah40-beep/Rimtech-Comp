# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

1. **Pelanggan Servis Laptop (Publik, tanpa akun):** Mahasiswa, pekerja, dan pemilik laptop yang membutuhkan kepastian hari buka toko, slot pengantaran teratur, kejelasan komitmen biaya DP, serta pemantauan progres perbaikan secara mandiri tanpa harus bolak-balik bertanya lewat chat.
2. **Pemilik & Teknisi Tunggal RimTech Comp (Admin terautentikasi):** Pengelola tunggal bengkel laptop yang membutuhkan kendali kapasitas kerja harian agar unit tidak menumpuk, persetujuan/penolakan jadwal masuk, pencatatan log progres teknis, kalkulasi sisa pelunasan otomatis, dan rekapitulasi kas toko yang terstruktur.

## Product Purpose

Sistem Informasi Booking Service Laptop berbasis web (`RimTech Comp`) menggantikan alur operasional manual (*datang spekulatif ke ruko, nota kertas, tanpa DP, pertanyaan status berulang*) menjadi alur digital end-to-end: reservasi kuota slot harian atomik (30 hari ke depan), pembayaran uang muka DP QRIS dinamis (`Rp 50.000` default terkonfigurasi), pelacakan progres 5-tahap secara mandiri via Kode Booking (`RMC-YYYYMMDD-XXX`) atau nomor WhatsApp, serta notifikasi otomatis WhatsApp Gateway.

## Positioning

Dirancang khusus untuk operasional **teknisi tunggal** (*single-technician repair shop*): pembatasan kuota harian atomik mencegah beban kerja melebihi kapasitas (`current_booked < max_capacity`), setiap booking mengikat komitmen DP QRIS dinamis sebelum antrean disetujui, dan pelanggan memperoleh transparansi progres serta sisa pelunasan secara mandiri tanpa membuat akun.

## Operating Context

- **Konteks Akademis & Mitra:** Proyek Sistem Informasi Semester 5 (D4 Rekayasa Perangkat Lunak, Politeknik Negeri Padang) untuk mitra RimTech Comp.
- **Lingkungan Teknis:** Next.js `16.4.6` App Router, React `19.3.0`, TypeScript strict, MySQL 8.x + Prisma `6.19.3`, NextAuth v5 (JWT + Bcrypt), Midtrans Core API QRIS, dan Fonnte WhatsApp Gateway.
- **Zona Waktu & Lokalisasi:** Bahasa Indonesia, mata uang Rupiah (`Rp`), zona waktu Waktu Indonesia Barat (`Asia/Jakarta` / WIB).

## Capabilities and Constraints

- **Terimplementasi penuh (`FR-01`–`FR-23`):** Kalender kuota 30 hari, validasi Zod, reservasi slot atomik, checkout DP QRIS + hitung mundur 15 menit + webhook SHA-512 + pembatalan otomatis kedaluwarsa, pelacakan mandiri, dashboard admin, manajemen antrean/konfirmasi/penolakan, manajemen kuota & hari libur, pembaruan status servis & pelunasan offline (`CASH`/`TRANSFER`), rekapitulasi kas, log notifikasi WA + kirim ulang, serta pengelolaan profil & kata sandi admin (`/admin/profil`).
- **Alamat Toko Terkonfigurasi:** `Jl. Raya Cupak Tangah No.54, RT.002/RW.01, Cupak Tangah, Kec. Pauh, Kota Padang, Sumatera Barat 25167 (dekat Pecel Lele Bang Toyyib & Friska Cell 25162)` beserta tautan pencarian Google Maps pada `src/lib/constants.ts`.
- **Kontak WhatsApp Resmi Terkonfigurasi:** `6281536244315` (`STORE.whatsapp` di `src/lib/constants.ts`) digunakan pada beranda, footer, halaman sukses (`Hubungi Teknisi via WA`), dan pesan notifikasi pengembalian DP.
- **Mode Pengembangan vs Produksi:** Simulasi 1-klik diblokir mutlak pada `NODE_ENV=production` dan `MIDTRANS_IS_PRODUCTION=true`; lingkungan lokal saat ini menggunakan Midtrans Sandbox dan Fonnte device `081536244315`.

## Brand Commitments

- **Nama Resmi:** `RimTech Comp` (*Laptop Repair & Service*).
- **Nada Bahasa:** Jelas, jujur, bebas tebak-tebakan jadwal, ramah, berbahasa Indonesia baku-profesional.
- **Privasi Publik:** Data pemilik pada halaman publik (`maskName`, `maskPhone`) disamarkan untuk mencegah paparan PII berlebih.

## Evidence on Hand

- Spesifikasi kebutuhan formal: `../Dokumen/Kebutuhan_Fungsional_dan_Non_Fungsional_RimTech_Comp.md` (`FR-01`–`FR-23`, `NFR-01`–`NFR-19`).
- Basis data & skema Prisma aktif: `prisma/schema.prisma`, `prisma/seed.ts`.
- Pengujian keamanan pembayaran: `tests/payment-security.test.ts`.
- **Belum tersedia / tidak boleh dikarang:** Testimoni pelanggan riil, metrik jumlah laptop terselesaikan historis, atau tautan ulasan eksternal belum dimiliki mitra dan dilarang difabrikasi.

## Product Principles

1. **Kepastian Lebih Utama dari Hype:** Setiap tampilan menonjolkan status nyata (sisa slot, batas bayar 15 menit, status servis aktif) tanpa klaim atau angka statistik rekaan.
2. **Transparansi Dua Arah:** Pelanggan melihat potongan DP dan catatan teknisi dengan jelas; teknisi melihat beban kerja harian dan kas masuk tanpa celah.
3. **Tanpa Hambatan Akun bagi Pelanggan:** Pelanggan cukup memakai Kode Booking atau nomor WhatsApp untuk memesan, membayar, dan melacak unit.
4. **Keamanan & Atomisitas sebagai Standar Baku:** Kuota tidak pernah *overbooked*, harga DP selalu dikendalikan server, dan webhook wajib terverifikasi kriptografis.

## Accessibility & Inclusion

- Target kontras teks minimal 4.5:1 (`WCAG 2.1 AA`), fokus keyboard (`:focus-visible`) konsisten, serta penghormatan terhadap preferensi `prefers-reduced-motion` tanpa memutus umpan balik status.
- Desain responsif untuk ponsel (`>= 360px`) hingga desktop lebar dengan target sentuh nyaman (`>= 40px` pada kontrol utama).

*(Catatan penyusunan: Konteks produk ini dirangkum langsung dari dokumen SRS resmi dan implementasi basis kode atas delegasi penuh pengguna untuk mengoptimalkan proyek.)*

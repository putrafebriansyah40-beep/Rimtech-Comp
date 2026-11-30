# Scroll-Craft Brief — RimTech Comp

`Self-authored under explicit creative delegation` (pengguna mendelegasikan pengoptimalan penuh proyek sesuai skill yang ditambahkan).

## Preflight Disclosure (Environment Tools)
Berdasarkan hasil eksekusi `node .agents/skills/scroll-craft/scripts/doctor.mjs`:
- `node`: v24.21.0 (`ok`)
- `Chrome`: terdeteksi (`ok`)
- `ffmpeg` & `playwright-core`: belum terpasang (`FAIL`/`warn`)
- `KIE_AI_API_KEY`: tidak diset (`warn`)

Karena aset video/scrubbing tidak dibuat dan `ffmpeg`/`kie.ai` tidak tersedia, penerapan Scroll-Craft diadaptasi secara sadar memakai **editorial interactive grammar (DOM + CSS variables `--sc-p` + `IntersectionObserver`)** yang ringan, responsif di mobile, dan tanpa membebani bundel produksi.

## 8 Brief Decisions
1. **Vibe (3–5 kata):** Presisi teknis, terpercaya, tanpa antre.
2. **Alur Perjalanan Pengunjung (Sequence):**
   - *Recognition & Turn (Hero):* Pengunjung langsung melihat masalah (tanpa antre/tebak jadwal) dan bukti tiket nyata interaktif di sebelah kanan.
   - *Mechanism (Alur 4 Langkah):* Jalur reservasi terhubung (*scroll-lit progression rail*) dari booking sampai unit diambil.
   - *Substance (Daftar Layanan Spesialis):* Spesifikasi penanganan hardware/software dalam grid editorial rapat yang langsung memetakan jenis layanan ke aksi booking.
   - *Clarity & Commitment (FAQ + Mitra Toko):* Akordeon jawaban keberatan umum berdampingan dengan kartu komitmen toko (`Booking Sekarang`).
3. **Energy Curve:** Tegas & langsung di Hero ➔ Tenang-terstruktur pada Alur & Katalog Layanan ➔ Fokus keputusan pada bagian FAQ + Kartu Mitra.
4. **Emotional Peak & Remembered Moment:** Pengunjung melihat **Contoh Tiket Servis hidup** (`HeroTicketCard`) dengan status progres dan potongan DP yang langsung terbaca seperti nota digital sungguhan, serta garis progres alur servis yang menyala mengikuti scroll (**Signature Move**: *Live Ticket + Scroll-Lit Service Progression Rail*).
5. **Satu Hal Khas (*Signature Move*):** Garis konektor progres 4-langkah yang terisi proporsional mengikuti posisi scroll (`--sc-p` / scroll visibility) bersama pratinjau tiket servis berinteraksi pointer halus.
6. **Aesthetic Family:** Editorial-Utility / Precision SaaS Light (`#f8fafc` canvas, `#0284c7` sky accent, `#0f172a` dark contrast card).
7. **Struktur:** Distinct scenes dengan variasi komposisi (*asymmetric 2-col hero* ➔ *horizontal connected progression rail* ➔ *hairline 2-col catalog matrix* ➔ *split accordion + sticky dark commitment card*).
8. **Aset:** Murni antarmuka kode, ikon `lucide-react`, dan komponen interaktif React tanpa gambar generatif/AI atau angka metrik fiktif.

## Tell-Someone Sentence
"Ini situs servis laptop di mana kamu bisa lihat kuota harian toko, langsung bayar DP QRIS, dan lihat proses perbaikannya selangkah demi selangkah tanpa harus nanya-nanya lewat chat."

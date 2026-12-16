import React from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Wrench,
  Clock,
  MapPin,
  ChevronRight,
  HardDrive,
  Cpu,
  Monitor,
  BatteryCharging,
  Flame,
  ArrowRight,
  Phone,
  Calendar,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { HeroTicketCard } from "@/components/hero-ticket-card";
import { FaqAccordion } from "@/components/faq-accordion";
import { ScrollChoreography } from "@/components/scroll-choreography";
import { STORE } from "@/lib/constants";
import { config } from "@/lib/config";
import { getPublicAvailability, type SlotAvailability } from "@/lib/services/slot";
import { formatDateID } from "@/lib/dates";
import { formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let upcomingOpenSlots: SlotAvailability[] = [];
  try {
    const allSlots = await getPublicAvailability();
    upcomingOpenSlots = allSlots.filter((s) => s.isOpen && s.remaining > 0).slice(0, 2);
  } catch {
    upcomingOpenSlots = [];
  }

  const quickIssues = [
    { label: "Mati Total / IC Power", preset: "Laptop mati total / tidak ada tanda kehidupan saat dicolok charger" },
    { label: "Layar Bergaris / Blank", preset: "Layar laptop bergaris / blank / pecah dan perlu cek LCD" },
    { label: "Lemot & Upgrade SSD/RAM", preset: "Laptop terasa lambat, ingin upgrade SSD / RAM sekaligus cek kesehatan sistem" },
    { label: "Overheat & Kipas Bising", preset: "Laptop cepat panas, kipas berisik, butuh pembersihan & ganti thermal paste" },
    { label: "Engsel / Baterai Drop", preset: "Engsel casing retak / baterai cepat habis (drop) perlu penggantian" },
  ];

  const featuredServices = [
    {
      icon: Cpu,
      title: "Mati Total & Motherboard",
      desc: "Diagnosa short circuit jalur daya, perbaikan IC power, reballing chip, dan pemulihan BIOS dengan alat ukur laboratorium.",
      badge: "Spesialisasi Utama",
      preset: "Laptop mati total / indikasi kerusakan motherboard dan IC power",
      dark: true,
    },
    {
      icon: Monitor,
      title: "Ganti Layar LCD & LED",
      desc: "Penanganan layar bergaris, blank putih/hitam, flickering, dead pixel, hingga panel pecah dengan pilihan panel presisi.",
      badge: "Stok Terpilih",
      preset: "Layar laptop bermasalah (bergaris/blank/pecah), butuh penggantian LCD",
      dark: false,
    },
  ];

  const compactServices = [
    {
      icon: Wrench,
      title: "Engsel & Rekondisi Casing",
      desc: "Perbaikan engsel patah, dudukan baut dol, dan casing retak agar kokoh kembali.",
      badge: "Presisi",
      preset: "Engsel laptop patah / casing retak perlu rekondisi",
    },
    {
      icon: HardDrive,
      title: "Upgrade SSD & RAM Kilat",
      desc: "Percepat booting & multitasking tanpa menghapus data penting Anda.",
      badge: "Cepat",
      preset: "Ingin upgrade SSD / RAM agar performa laptop lebih kencang",
    },
    {
      icon: Flame,
      title: "Overheating & Thermal Paste",
      desc: "Bersihkan debu heatsink kipas dan repaste thermal compound berkualitas.",
      badge: "Perawatan",
      preset: "Laptop overheat dan kipas berisik, perlu cleaning & repaste thermal",
    },
    {
      icon: BatteryCharging,
      title: "Baterai & Port Charger",
      desc: "Penggantian baterai drop/kembung dan perbaikan port DC-in yang longgar.",
      badge: "Bergaransi",
      preset: "Baterai cepat drop / port charger longgar tidak mengisi daya",
    },
  ];

  const workflow = [
    {
      step: "01",
      title: "Booking Online 24/7",
      desc: "Pilih tanggal buka toko dan jam pengantaran sesuai sisa kuota harian yang tersedia.",
    },
    {
      step: "02",
      title: "Bayar DP via QRIS",
      desc: `Scan QRIS dinamis (${formatRupiah(config.dpAmount)}) sebagai komitmen reservasi sekaligus pemotong biaya akhir.`,
    },
    {
      step: "03",
      title: "Antar Unit & Pantau Live",
      desc: "Serahkan laptop ke toko lalu pantau diagnosa dan proses perbaikan secara real-time di halaman Tracking.",
    },
    {
      step: "04",
      title: "Selesai & Pelunasan Toko",
      desc: "Terima notifikasi WhatsApp resmi saat unit siap, ambil laptop Anda, dan lunasi sisa biaya di toko.",
    },
  ];

  const faqs = [
    {
      q: "Mengapa harus reservasi booking online terlebih dahulu?",
      a: "RimTech Comp dikelola oleh teknisi tunggal profesional. Sistem booking dan kuota harian memastikan toko pasti buka saat Anda datang, unit Anda langsung tertangani tanpa menumpuk berhari-hari, dan Anda tidak kecewa mendapati toko tutup.",
    },
    {
      q: "Bagaimana cara kerja pembayaran uang muka (DP)?",
      a: `Uang muka sebesar ${formatRupiah(config.dpAmount)} dibayarkan via QRIS otomatis saat mengisi formulir. Nominal DP ini otomatis dipotong dari total biaya perbaikan akhir saat Anda mengambil unit. Jika booking ditolak oleh teknisi (misal sparepart diskontinu), DP dikembalikan 100%.`,
    },
    {
      q: "Apakah saya bisa memantau progres perbaikan laptop saya?",
      a: "Tentu saja! Anda akan menerima Kode Booking unik (misal: RMC-20261021-001). Cukup masukkan kode tersebut di halaman Lacak Status untuk melihat tahap diagnosa, perbaikan, hingga estimasi biaya secara transparan.",
    },
    {
      q: "Berapa lama estimasi pengerjaan laptop?",
      a: "Perawatan ringan & upgrade (SSD/RAM/Thermal) dapat selesai dalam 1-2 hari kerja. Kerusakan motherboard atau pemesanan sparepart khusus memerlukan waktu 3-7 hari kerja tergantung ketersediaan komponen.",
    },
  ];

  const mapsEmbedUrl =
    "https://maps.google.com/maps?q=Jl.%20Raya%20Cupak%20Tangah%20No.54%2C%20Cupak%20Tangah%2C%20Kec.%20Pauh%2C%20Kota%20Padang%2C%20Sumatera%20Barat%2025167&t=&z=16&ie=UTF8&iwloc=&output=embed";

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", backgroundColor: "var(--bg-page)" }}>
      <ScrollChoreography />
      <Navbar />

      {/* Band 1 — Hero Editorial on Warm Studio Stone + Quick Issue & Live Quota */}
      <section
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "4rem 0 5rem",
          background: "linear-gradient(180deg, var(--bg-page) 0%, #ffffff 100%)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div className="ambient-glow-orb ambient-glow-1" />
        <div className="ambient-glow-orb ambient-glow-2" />

        <div className="container" style={{ position: "relative", zIndex: 2 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 310px), 1fr))", gap: "2.5rem", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "1.35rem" }}>
              <h1
                style={{
                  fontSize: "clamp(2.125rem, 4.2vw, 3rem)",
                  fontWeight: 800,
                  color: "var(--text-primary)",
                  lineHeight: 1.12,
                  letterSpacing: "-0.03em",
                }}
              >
                Servis Laptop Tanpa Antre,{" "}
                <span style={{ color: "var(--primary)" }}>Tanpa Tebak-Tebakan Jadwal</span>
              </h1>

              <p style={{ fontSize: "1.0625rem", color: "var(--text-secondary)", lineHeight: 1.65, maxWidth: "560px" }}>
                Pilih jadwal pengantaran sesuai kuota harian bengkel di Cupak Tangah, bayar DP{" "}
                {formatRupiah(config.dpAmount)} via QRIS, lalu pantau perkembangan laptop Anda secara
                real-time hingga selesai.
              </p>

              {/* Guided Quick Problem Selector */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)" }}>
                  Pilih keluhan Anda untuk langsung booking:
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                  {quickIssues.map((q) => (
                    <Link
                      key={q.label}
                      href={`/booking?issue=${encodeURIComponent(q.preset)}`}
                      className="issue-pill"
                    >
                      <span>{q.label}</span>
                      <ArrowRight style={{ width: "0.75rem", height: "0.75rem", color: "var(--primary)" }} />
                    </Link>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap", paddingTop: "0.25rem" }}>
                <Link
                  href="/booking"
                  className="btn btn-primary btn-lg"
                  style={{ boxShadow: "0 8px 20px -4px rgba(2, 132, 199, 0.35)" }}
                >
                  <CalendarCheck style={{ width: "1.125rem", height: "1.125rem" }} />
                  <span>Booking Servis Sekarang</span>
                </Link>
                <Link href="/lacak" className="btn btn-outline btn-lg">
                  <span>Lacak Status Laptop</span>
                  <ChevronRight style={{ width: "1rem", height: "1rem", color: "var(--text-muted)" }} />
                </Link>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {/* Live Next Open Slot Strip */}
              {upcomingOpenSlots.length > 0 && (
                <div
                  style={{
                    maxWidth: "460px",
                    width: "100%",
                    margin: "0 auto",
                    backgroundColor: "var(--surface)",
                    border: "1px solid var(--border-strong)",
                    borderRadius: "var(--radius-xl)",
                    padding: "0.875rem 1.125rem",
                    boxShadow: "var(--shadow-sm)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.75rem" }}>
                    <span style={{ fontWeight: 700, color: "var(--text-primary)", display: "inline-flex", alignItems: "center", gap: "0.375rem" }}>
                      <Calendar style={{ width: "0.875rem", height: "0.875rem", color: "var(--success)" }} />
                      <span>Kuota Terdekat Tersedia (Live)</span>
                    </span>
                    <span style={{ fontSize: "0.6875rem", color: "var(--text-muted)" }}>{STORE.hours}</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: "0.5rem" }}>
                    {upcomingOpenSlots.map((slot) => (
                      <Link
                        key={slot.date}
                        href={`/booking?date=${slot.date}`}
                        style={{
                          padding: "0.5rem 0.75rem",
                          borderRadius: "var(--radius-md)",
                          backgroundColor: "var(--success-light)",
                          border: "1px solid var(--success-border)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "0.5rem",
                          fontSize: "0.75rem",
                        }}
                      >
                        <span style={{ fontWeight: 700, color: "#065f46" }}>
                          {formatDateID(slot.date, { weekday: "short", day: "numeric", month: "short" })}
                        </span>
                        <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--success)" }}>
                          Sisa {slot.remaining} slot
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <HeroTicketCard dpAmount={config.dpAmount} />
            </div>
          </div>
        </div>
      </section>

      {/* Band 2 — Katalog Layanan: Asymmetrical Bento Grid */}
      <section id="layanan" style={{ padding: "5rem 0", backgroundColor: "#ffffff" }}>
        <div className="container">
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "1rem", marginBottom: "2.5rem" }}>
            <div style={{ maxWidth: "640px", display: "flex", flexDirection: "column", gap: "0.625rem" }}>
              <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.25rem)", fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.025em" }}>
                Layanan Spesialis Perbaikan Laptop
              </h2>
              <p style={{ fontSize: "0.9375rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                Klik salah satu keluhan di bawah untuk langsung memulai reservasi dengan deskripsi masalah siap isi.
              </p>
            </div>
            <Link href="/booking" className="btn btn-outline btn-sm">
              <span>Lihat Jadwal Kosong</span>
              <ArrowRight style={{ width: "0.875rem", height: "0.875rem" }} />
            </Link>
          </div>

          <div className="bento-grid">
            {featuredServices.map((s) => {
              const Icon = s.icon;
              return (
                <Link
                  key={s.title}
                  href={`/booking?issue=${encodeURIComponent(s.preset)}`}
                  data-reveal
                  className="bento-featured bento-card scroll-reveal"
                  style={{
                    backgroundColor: s.dark ? "#0f172a" : "var(--accent-warm-light)",
                    borderColor: s.dark ? "#1e293b" : "var(--accent-warm-border)",
                    color: s.dark ? "#ffffff" : "var(--text-primary)",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
                      <div
                        style={{
                          width: "2.75rem",
                          height: "2.75rem",
                          borderRadius: "var(--radius-md)",
                          backgroundColor: s.dark ? "#1e293b" : "#ffffff",
                          color: s.dark ? "#38bdf8" : "var(--accent-warm)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          border: s.dark ? "1px solid #334155" : "1px solid var(--accent-warm-border)",
                        }}
                      >
                        <Icon style={{ width: "1.375rem", height: "1.375rem" }} />
                      </div>
                      <span
                        className="badge"
                        style={{
                          fontSize: "0.6875rem",
                          backgroundColor: s.dark ? "rgba(56, 189, 248, 0.14)" : "#ffffff",
                          color: s.dark ? "#38bdf8" : "var(--accent-warm)",
                          border: s.dark ? "1px solid rgba(56, 189, 248, 0.3)" : "1px solid var(--accent-warm-border)",
                        }}
                      >
                        {s.badge}
                      </span>
                    </div>
                    <h3 style={{ fontWeight: 800, fontSize: "1.25rem", marginBottom: "0.5rem" }}>
                      {s.title}
                    </h3>
                    <p style={{ fontSize: "0.875rem", color: s.dark ? "#cbd5e1" : "var(--text-secondary)", lineHeight: 1.65 }}>
                      {s.desc}
                    </p>
                  </div>
                  <div style={{ fontSize: "0.8125rem", fontWeight: 700, color: s.dark ? "#38bdf8" : "var(--accent-warm)", display: "inline-flex", alignItems: "center", gap: "0.375rem" }}>
                    <span>Booking Keluhan Ini</span>
                    <ArrowRight style={{ width: "0.875rem", height: "0.875rem" }} />
                  </div>
                </Link>
              );
            })}

            {compactServices.map((s) => {
              const Icon = s.icon;
              return (
                <Link
                  key={s.title}
                  href={`/booking?issue=${encodeURIComponent(s.preset)}`}
                  data-reveal
                  className="bento-compact bento-card scroll-reveal"
                  style={{ backgroundColor: "var(--bg-page)" }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                      <div
                        style={{
                          width: "2.35rem",
                          height: "2.35rem",
                          borderRadius: "var(--radius-md)",
                          backgroundColor: "#ffffff",
                          color: "var(--primary)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          border: "1px solid var(--border)",
                        }}
                      >
                        <Icon style={{ width: "1.15rem", height: "1.15rem" }} />
                      </div>
                      <span className="badge badge-slate" style={{ fontSize: "0.6875rem", backgroundColor: "#ffffff" }}>
                        {s.badge}
                      </span>
                    </div>
                    <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-primary)", marginBottom: "0.375rem" }}>
                      {s.title}
                    </h3>
                    <p style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                      {s.desc}
                    </p>
                  </div>
                  <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--primary)", display: "inline-flex", alignItems: "center", gap: "0.375rem" }}>
                    <span>Booking Layanan</span>
                    <ArrowRight style={{ width: "0.8125rem", height: "0.8125rem" }} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 3 — Alur Pelayanan: High-Contrast Dark Workshop Section */}
      <section
        id="alur-servis"
        style={{
          padding: "5.25rem 0",
          backgroundColor: "#0f172a",
          color: "#ffffff",
        }}
      >
        <div className="container">
          <div style={{ maxWidth: "660px", marginBottom: "3.25rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.25rem)", fontWeight: 800, color: "#ffffff", letterSpacing: "-0.025em" }}>
              4 Langkah Mudah Servis di RimTech Comp
            </h2>
            <p style={{ fontSize: "0.9375rem", color: "#cbd5e1", lineHeight: 1.6 }}>
              Alur reservasi terstruktur agar unit Anda langsung ditangani teknisi tanpa antrean menumpuk di bengkel.
            </p>
          </div>

          <div className="workflow-rail">
            <div className="workflow-rail-track" aria-hidden="true">
              <div className="workflow-rail-fill" />
            </div>
            {workflow.map((item, idx) => (
              <div
                key={item.step}
                data-reveal
                className="scroll-reveal"
                style={{
                  position: "relative",
                  zIndex: 2,
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                  transitionDelay: `${idx * 75}ms`,
                  backgroundColor: "#111c33",
                  border: "1px solid #1e293b",
                  borderRadius: "var(--radius-xl)",
                  padding: "1.5rem",
                }}
              >
                <div
                  style={{
                    width: "2.75rem",
                    height: "2.75rem",
                    borderRadius: "var(--radius-md)",
                    backgroundColor: "var(--primary)",
                    color: "#ffffff",
                    fontFamily: "var(--font-mono)",
                    fontWeight: 800,
                    fontSize: "0.9375rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {item.step}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <h3 style={{ fontWeight: 700, fontSize: "1.0625rem", color: "#ffffff" }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: "0.8125rem", color: "#cbd5e1", lineHeight: 1.65 }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 4 — FAQ & Lokasi Toko Nyata dengan Peta Interaktif */}
      <section id="faq" style={{ padding: "5.25rem 0", backgroundColor: "var(--bg-page)" }}>
        <div className="container">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 310px), 1fr))", gap: "2.5rem" }}>
            <div data-reveal className="scroll-reveal" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div>
                <h2 style={{ fontSize: "clamp(1.625rem, 2.8vw, 2rem)", fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.025em" }}>
                  Pertanyaan Sering Diajukan
                </h2>
              </div>

              <FaqAccordion items={faqs} />
            </div>

            <div data-reveal className="scroll-reveal" style={{ transitionDelay: "80ms" }}>
              <div
                style={{
                  backgroundColor: "#ffffff",
                  color: "var(--text-primary)",
                  borderRadius: "var(--radius-2xl)",
                  border: "1px solid var(--border-strong)",
                  padding: "1.75rem",
                  boxShadow: "0 20px 32px -12px rgba(15, 23, 42, 0.1)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "1.25rem",
                  position: "sticky",
                  top: "6rem",
                }}
              >
                <div>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--primary)", display: "block", marginBottom: "0.25rem" }}>
                    Lokasi Bengkel Resmi
                  </span>
                  <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--text-primary)" }}>{STORE.name}</h3>
                  <p style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", marginTop: "0.375rem", lineHeight: 1.6 }}>
                    Dikerjakan langsung oleh teknisi berpengalaman dengan keterbukaan biaya dan jaminan serah terima terjadwal.
                  </p>
                </div>

                {/* Embedded Interactive Google Maps */}
                <div style={{ borderRadius: "var(--radius-lg)", overflow: "hidden", border: "1px solid var(--border)", height: "190px", backgroundColor: "var(--surface-alt)" }}>
                  <iframe
                    title="Peta Lokasi RimTech Comp Cupak Tangah Padang"
                    src={mapsEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    style={{ width: "100%", height: "100%", border: 0 }}
                  />
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem", fontSize: "0.8125rem", color: "var(--text-secondary)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", padding: "1rem 0" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
                    <MapPin style={{ width: "1rem", height: "1rem", color: "var(--primary)", flexShrink: 0, marginTop: "0.125rem" }} />
                    <div>
                      <strong style={{ color: "var(--text-primary)", display: "block" }}>Alamat Toko:</strong>
                      <span style={{ display: "block" }}>{STORE.address}</span>
                      <a
                        href={STORE.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "var(--primary)", fontSize: "0.75rem", fontWeight: 600, display: "inline-block", marginTop: "0.25rem", textDecoration: "underline" }}
                      >
                        Buka di Google Maps
                      </a>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <Clock style={{ width: "1rem", height: "1rem", color: "var(--primary)", flexShrink: 0 }} />
                    <div>
                      <strong style={{ color: "var(--text-primary)", display: "block" }}>Jam Buka:</strong>
                      <span>{STORE.hours}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <Phone style={{ width: "1rem", height: "1rem", color: "var(--primary)", flexShrink: 0 }} />
                    <div>
                      <strong style={{ color: "var(--text-primary)", display: "block" }}>WhatsApp Resmi:</strong>
                      <a
                        href={`https://wa.me/${STORE.whatsapp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontFamily: "var(--font-mono)", color: "var(--primary)", fontWeight: 600 }}
                      >
                        +{STORE.whatsapp}
                      </a>
                    </div>
                  </div>
                </div>

                <Link href="/booking" className="btn btn-primary btn-block btn-lg">
                  Ajukan Jadwal Booking Sekarang
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

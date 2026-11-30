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
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { HeroTicketCard } from "@/components/hero-ticket-card";
import { FaqAccordion } from "@/components/faq-accordion";
import { ScrollChoreography } from "@/components/scroll-choreography";
import { STORE } from "@/lib/constants";
import { config } from "@/lib/config";
import { formatRupiah } from "@/lib/utils";

export default function HomePage() {
  const services = [
    {
      icon: Cpu,
      title: "Mati Total & Motherboard",
      desc: "Diagnosa short circuit, reballing chip, perbaikan IC power, & recovery bios.",
      badge: "Spesialisasi",
    },
    {
      icon: Monitor,
      title: "Ganti Layar LCD & LED",
      desc: "Mengatasi layar bergaris, blank putih/hitam, pecah, flickering, atau no-display.",
      badge: "Ready Stock",
    },
    {
      icon: Wrench,
      title: "Engsel & Rekondisi Casing",
      desc: "Perbaikan engsel patah, casing retak/pecah, baut dol, presisi kembali seperti baru.",
      badge: "Presisi",
    },
    {
      icon: HardDrive,
      title: "Upgrade SSD & RAM Kilat",
      desc: "Tingkatkan performa laptop jadul jadi 10x lebih kencang tanpa kehilangan data.",
      badge: "30 Menit",
    },
    {
      icon: Flame,
      title: "Overheating & Thermal Paste",
      desc: "Pembersihan debu fan pendingin, repaste thermal premium Arctic/Noctua, atasi kipas bising.",
      badge: "Perawatan",
    },
    {
      icon: BatteryCharging,
      title: "Baterai & Charger Adapter",
      desc: "Penggantian baterai drop/kembung original, servis port colokan DC-in yang longgar.",
      badge: "Garansi",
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
      desc: "Scan QRIS dinamis dari m-Banking / e-Wallet sebagai komitmen reservasi (pemotong biaya akhir).",
    },
    {
      step: "03",
      title: "Antar Unit & Pantau Live",
      desc: "Serahkan laptop ke toko. Pantau perkembangan pengerjaan secara mandiri di halaman Tracking.",
    },
    {
      step: "04",
      title: "Selesai & Pelunasan Toko",
      desc: "Terima notifikasi WhatsApp saat selesai, ambil laptop Anda, dan lunasi sisa biaya di toko.",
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

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", backgroundColor: "var(--bg-page)" }}>
      <ScrollChoreography />
      <Navbar />

      {/* Beat 1 — Hero: Editorial Split & Interactive Ticket Card */}
      <section
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "4.5rem 0 5.5rem",
          background: "linear-gradient(180deg, rgba(224, 242, 254, 0.45) 0%, #ffffff 65%, #f8fafc 100%)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div className="ambient-glow-orb ambient-glow-1" />
        <div className="ambient-glow-orb ambient-glow-2" />

        <div className="container" style={{ position: "relative", zIndex: 2 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: "3.5rem", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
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
                Pilih jadwal penyerahan laptop sesuai kuota harian toko, bayar DP mudah via QRIS, dan
                pantau perkembangan perbaikan secara real-time langsung dari smartphone Anda.
              </p>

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

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "1.5rem",
                  paddingTop: "1.5rem",
                  borderTop: "1px solid var(--border)",
                  marginTop: "0.75rem",
                }}
              >
                <div>
                  <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text-primary)", fontVariantNumeric: "tabular-nums" }}>100%</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 500 }}>Jadwal Terjadwal Pasti</div>
                </div>
                <div>
                  <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text-primary)" }}>QRIS</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 500 }}>Verifikasi Otomatis</div>
                </div>
                <div>
                  <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text-primary)" }}>Real-Time</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 500 }}>Tracking Status Servis</div>
                </div>
              </div>
            </div>

            <div>
              <HeroTicketCard dpAmount={config.dpAmount} />
            </div>
          </div>
        </div>
      </section>

      {/* Beat 2 — Alur Servis: Scroll-Lit Connected Progression Rail */}
      <section id="alur-servis" style={{ padding: "5.5rem 0", backgroundColor: "#ffffff" }}>
        <div className="container">
          <div style={{ maxWidth: "660px", marginBottom: "3.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.25rem)", fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.025em" }}>
              4 Langkah Mudah Servis di RimTech Comp
            </h2>
            <p style={{ fontSize: "0.9375rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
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
                }}
              >
                <div
                  style={{
                    width: "3rem",
                    height: "3rem",
                    borderRadius: "var(--radius-md)",
                    backgroundColor: "var(--primary)",
                    color: "#ffffff",
                    fontFamily: "var(--font-mono)",
                    fontWeight: 800,
                    fontSize: "1rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "4px solid #ffffff",
                    boxShadow: "0 4px 12px -2px rgba(2, 132, 199, 0.28)",
                  }}
                >
                  {item.step}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <h3 style={{ fontWeight: 700, fontSize: "1.0625rem", color: "var(--text-primary)" }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", lineHeight: 1.65 }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Beat 3 — Katalog Layanan: Architectural Hairline Spec Grid */}
      <section
        id="layanan"
        style={{
          padding: "5.5rem 0",
          backgroundColor: "var(--bg-page)",
          borderTop: "1px solid var(--border)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div className="container">
          <div style={{ maxWidth: "660px", marginBottom: "3rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.25rem)", fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.025em" }}>
              Layanan Spesialis Perbaikan Laptop
            </h2>
            <p style={{ fontSize: "0.9375rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
              Mulai dari keluhan hardware ringan hingga kerusakan motherboard berat ditangani dengan peralatan diagnosa standar laboratorium.
            </p>
          </div>

          <div className="spec-grid">
            {services.map((s, idx) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.title}
                  data-reveal
                  className="spec-item scroll-reveal"
                  style={{ transitionDelay: `${(idx % 2) * 70}ms` }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                      <div
                        style={{
                          width: "2.5rem",
                          height: "2.5rem",
                          borderRadius: "var(--radius-md)",
                          backgroundColor: "var(--primary-light)",
                          color: "var(--primary)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Icon style={{ width: "1.25rem", height: "1.25rem" }} />
                      </div>
                      <span className="badge badge-slate" style={{ fontSize: "0.6875rem" }}>
                        {s.badge}
                      </span>
                    </div>
                    <h3 style={{ fontWeight: 700, fontSize: "1.0625rem", color: "var(--text-primary)", marginBottom: "0.5rem" }}>
                      {s.title}
                    </h3>
                    <p style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", lineHeight: 1.65 }}>
                      {s.desc}
                    </p>
                  </div>
                  <div>
                    <Link
                      href="/booking"
                      style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--primary)", display: "inline-flex", alignItems: "center", gap: "0.375rem" }}
                    >
                      <span>Booking Layanan Ini</span>
                      <ArrowRight style={{ width: "0.875rem", height: "0.875rem" }} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Beat 4 — FAQ & Sticky Store Commitment Card */}
      <section id="faq" style={{ padding: "5.5rem 0", backgroundColor: "#ffffff" }}>
        <div className="container">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: "3.5rem" }}>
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
                  backgroundColor: "#0f172a",
                  color: "#ffffff",
                  borderRadius: "var(--radius-2xl)",
                  border: "1px solid #1e293b",
                  padding: "2rem",
                  boxShadow: "0 20px 32px -12px rgba(15, 23, 42, 0.25)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "1.5rem",
                  position: "sticky",
                  top: "6rem",
                }}
              >
                <div>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#38bdf8", display: "block", marginBottom: "0.375rem" }}>
                    Tentang Mitra Toko
                  </span>
                  <h3 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#ffffff" }}>{STORE.name}</h3>
                  <p style={{ fontSize: "0.8125rem", color: "#94a3b8", marginTop: "0.5rem", lineHeight: 1.65 }}>
                    Unit usaha perbaikan laptop yang mengedepankan keterbukaan biaya, kualitas sparepart
                    terpilih, dan jaminan pengerjaan langsung oleh teknisi berpengalaman.
                  </p>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "1rem", fontSize: "0.8125rem", color: "#cbd5e1", borderTop: "1px solid #1e293b", borderBottom: "1px solid #1e293b", padding: "1.25rem 0" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
                    <MapPin style={{ width: "1rem", height: "1rem", color: "#38bdf8", flexShrink: 0, marginTop: "0.125rem" }} />
                    <div>
                      <strong style={{ color: "#ffffff", display: "block" }}>Alamat Toko:</strong>
                      <span style={{ display: "block" }}>{STORE.address}</span>
                      <a
                        href={STORE.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#38bdf8", fontSize: "0.75rem", fontWeight: 600, display: "inline-block", marginTop: "0.25rem", textDecoration: "underline" }}
                      >
                        Buka di Google Maps
                      </a>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <Clock style={{ width: "1rem", height: "1rem", color: "#38bdf8", flexShrink: 0 }} />
                    <div>
                      <strong style={{ color: "#ffffff", display: "block" }}>Jam Buka:</strong>
                      <span>{STORE.hours}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <Phone style={{ width: "1rem", height: "1rem", color: "#38bdf8", flexShrink: 0 }} />
                    <div>
                      <strong style={{ color: "#ffffff", display: "block" }}>WhatsApp Resmi:</strong>
                      <span style={{ fontFamily: "var(--font-mono)" }}>+{STORE.whatsapp}</span>
                    </div>
                  </div>
                </div>

                <Link
                  href="/booking"
                  className="btn btn-primary btn-block btn-lg"
                  style={{ boxShadow: "0 6px 18px -4px rgba(2, 132, 199, 0.45)" }}
                >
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

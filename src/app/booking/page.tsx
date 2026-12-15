import React from "react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { BookingForm } from "@/components/booking-form";
import { config } from "@/lib/config";
import { CalendarCheck } from "lucide-react";

export const metadata = {
  title: "Formulir Booking Servis Laptop - RimTech Comp",
  description: "Pilih tanggal buka toko, jam pengantaran, dan bayar DP via QRIS dinamis otomatis.",
};

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ issue?: string; date?: string }>;
}) {
  const { issue, date } = await searchParams;
  const initialIssue = typeof issue === "string" ? issue.slice(0, 500) : "";
  const initialDate =
    typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "";

  return (
    <div className="flex flex-col min-h-screen" style={{ backgroundColor: "var(--bg-page)" }}>
      <Navbar />

      <main className="flex-1 py-10 lg:py-16">
        <div className="container" style={{ maxWidth: "1080px" }}>
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-semibold">
                <CalendarCheck className="w-3.5 h-3.5" />
                <span>Reservasi Servis Terjadwal</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Formulir Reservasi Servis Laptop
              </h1>
              <p className="text-sm text-slate-600 max-w-xl mx-auto">
                Ikuti 3 langkah singkat untuk memilih jadwal penyerahan unit. Kuota harian dibatasi agar
                laptop Anda lekas tertangani teknisi.
              </p>
            </div>

            <BookingForm
              dpAmount={config.dpAmount}
              initialIssue={initialIssue}
              initialDate={initialDate}
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

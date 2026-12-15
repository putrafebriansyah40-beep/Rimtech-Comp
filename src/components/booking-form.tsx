"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Loader2,
  User,
  Phone,
  Laptop,
  Receipt,
} from "lucide-react";
import { toast } from "sonner";
import { LAPTOP_BRANDS, DROP_OFF_TIMES } from "@/lib/constants";
import { formatRupiah } from "@/lib/utils";
import { formatDateID } from "@/lib/dates";

type SlotInfo = {
  date: string;
  maxCapacity: number;
  booked: number;
  remaining: number;
  isOpen: boolean;
  notes: string | null;
};

type WizardStep = 1 | 2 | 3;

const ISSUE_PRESETS = [
  "Laptop mati total / tidak menyala",
  "Layar bergaris / blank / pecah",
  "Upgrade SSD / RAM & cek sistem",
  "Overheat & kipas berisik (butuh cleaning/repaste)",
  "Engsel casing retak / patah",
  "Baterai drop / port charger bermasalah",
];

export function BookingForm({
  dpAmount,
  initialIssue = "",
  initialDate = "",
}: {
  dpAmount: number;
  initialIssue?: string;
  initialDate?: string;
}) {
  const router = useRouter();
  const [step, setStep] = useState<WizardStep>(1);
  const [slots, setSlots] = useState<SlotInfo[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    fullName: "",
    whatsappNumber: "",
    email: "",
    laptopBrand: "Asus",
    laptopModel: "",
    issueDescription: initialIssue,
    dropOffDate: initialDate,
    dropOffTime: "10:00" as (typeof DROP_OFF_TIMES)[number],
  });

  useEffect(() => {
    async function fetchSlots() {
      try {
        const res = await fetch("/api/slots");
        const json = await res.json();
        if (json.slots) {
          setSlots(json.slots);
          const preferred = initialDate
            ? json.slots.find(
                (s: SlotInfo) => s.date === initialDate && s.isOpen && s.remaining > 0,
              )
            : null;
          const firstOpen =
            preferred ?? json.slots.find((s: SlotInfo) => s.isOpen && s.remaining > 0);
          if (firstOpen) {
            setFormData((prev) => ({ ...prev, dropOffDate: firstOpen.date }));
          }
        }
      } catch (err) {
        console.error("Gagal memuat slot", err);
        toast.error("Gagal memuat ketersediaan tanggal");
      } finally {
        setLoadingSlots(false);
      }
    }
    fetchSlots();
  }, [initialDate]);

  const selectedSlot = slots.find((s) => s.date === formData.dropOffDate);

  function goToStep2() {
    if (!formData.dropOffDate) {
      setFieldErrors((p) => ({ ...p, dropOffDate: "Silakan pilih tanggal pengantaran unit" }));
      toast.error("Silakan pilih tanggal pengantaran unit");
      return;
    }
    if (selectedSlot && (!selectedSlot.isOpen || selectedSlot.remaining <= 0)) {
      toast.error("Tanggal yang dipilih tidak tersedia atau kuota sudah penuh.");
      return;
    }
    setStep(2);
  }

  function goToStep3() {
    const errs: Record<string, string> = {};
    if (formData.laptopModel.trim().length < 2) {
      errs.laptopModel = "Tipe atau seri model laptop wajib diisi (min. 2 karakter)";
    }
    if (formData.issueDescription.trim().length < 10) {
      errs.issueDescription = "Jelaskan keluhan minimal 10 karakter";
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors((prev) => ({ ...prev, ...errs }));
      toast.error("Lengkapi data laptop dan keluhan terlebih dahulu.");
      return;
    }
    setStep(3);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});

    if (!formData.dropOffDate) {
      setStep(1);
      toast.error("Silakan pilih tanggal pengantaran unit");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
          if (data.fieldErrors.dropOffDate || data.fieldErrors.dropOffTime) setStep(1);
          else if (data.fieldErrors.laptopModel || data.fieldErrors.issueDescription) setStep(2);
          else setStep(3);
          toast.error(data.error || "Terdapat kesalahan pengisian data.");
        } else {
          toast.error(data.error || "Gagal membuat booking.");
        }
        setSubmitting(false);
        return;
      }

      toast.success("Booking berhasil diajukan! Mengalihkan ke pembayaran DP...");
      router.push(`/booking/${data.bookingCode}/bayar`);
    } catch (err) {
      console.error(err);
      toast.error("Terjadi kendala jaringan. Silakan coba lagi.");
      setSubmitting(false);
    }
  }

  const wizardSteps: { id: WizardStep; title: string; subtitle: string }[] = [
    { id: 1, title: "Jadwal Antar", subtitle: "Tanggal & Jam" },
    { id: 2, title: "Unit & Keluhan", subtitle: "Tipe & Masalah" },
    { id: 3, title: "Data & DP QRIS", subtitle: "Identitas & Bayar" },
  ];

  return (
    <div className="space-y-6">
      {/* Guided 3-Step Indicator Bar */}
      <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/80 shadow-xs grid grid-cols-3 gap-2">
        {wizardSteps.map((s) => {
          const isCurrent = step === s.id;
          const isCompleted = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                if (s.id < step) setStep(s.id);
                else if (s.id === 2 && step === 1) goToStep2();
                else if (s.id === 3 && step === 2) goToStep3();
              }}
              className={`p-2.5 sm:p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                isCurrent
                  ? "border-sky-500 bg-sky-50/90 text-sky-950"
                  : isCompleted
                    ? "border-emerald-200 bg-emerald-50/60 text-emerald-900"
                    : "border-slate-100 bg-slate-50 text-slate-500"
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg font-mono font-bold text-xs flex items-center justify-center shrink-0 ${
                  isCurrent
                    ? "bg-sky-600 text-white"
                    : isCompleted
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 text-slate-600"
                }`}
              >
                {isCompleted ? "✓" : s.id}
              </span>
              <span className="min-w-0">
                <strong className="block text-xs font-bold leading-tight">{s.title}</strong>
                <span className="hidden sm:block text-[11px] text-slate-500">{s.subtitle}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Wizard Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6">
          {/* STEP 1: Jadwal Pengantaran */}
          {step === 1 && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
              <div className="pb-4 border-b border-slate-100">
                <h2 className="font-bold text-slate-900 text-lg">1. Pilih Tanggal & Jam Pengantaran</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Kuota harian memastikan unit langsung masuk meja kerja teknisi tanpa menumpuk.
                </p>
              </div>

              {loadingSlots ? (
                <div className="py-8 flex items-center justify-center gap-2 text-slate-400 text-sm">
                  <Loader2 className="w-5 h-5 animate-spin text-sky-500" />
                  <span>Memeriksa ketersediaan kalender...</span>
                </div>
              ) : (
                <div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5 max-h-72 overflow-y-auto p-1">
                    {slots.map((s) => {
                      const isSelected = formData.dropOffDate === s.date;
                      const isAvailable = s.isOpen && s.remaining > 0;
                      return (
                        <button
                          key={s.date}
                          type="button"
                          disabled={!isAvailable}
                          onClick={() => {
                            setFormData({ ...formData, dropOffDate: s.date });
                            setFieldErrors((prev) => ({ ...prev, dropOffDate: "" }));
                          }}
                          className={`p-3 rounded-xl border text-left transition-all relative flex flex-col justify-between h-24 ${
                            isSelected
                              ? "border-sky-500 bg-sky-50/80 ring-2 ring-sky-500/20 shadow-xs"
                              : isAvailable
                                ? "border-slate-200 hover:border-sky-300 hover:bg-slate-50/80 bg-white"
                                : "border-slate-100 bg-slate-50/70 opacity-50 cursor-not-allowed"
                          }`}
                        >
                          <div>
                            <div className="text-[11px] font-medium text-slate-500 uppercase">
                              {new Intl.DateTimeFormat("id-ID", {
                                weekday: "short",
                                timeZone: "UTC",
                              }).format(new Date(`${s.date}T00:00:00Z`))}
                            </div>
                            <div className="text-sm font-bold text-slate-900">
                              {new Intl.DateTimeFormat("id-ID", {
                                day: "numeric",
                                month: "short",
                                timeZone: "UTC",
                              }).format(new Date(`${s.date}T00:00:00Z`))}
                            </div>
                          </div>
                          <div className="text-[10px] font-medium">
                            {!s.isOpen ? (
                              <span className="text-rose-600 font-semibold">Toko Libur</span>
                            ) : s.remaining <= 0 ? (
                              <span className="text-amber-700 font-semibold">Penuh</span>
                            ) : (
                              <span className="text-emerald-700">Sisa {s.remaining} slot</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {fieldErrors.dropOffDate && (
                    <p className="text-xs text-rose-600 mt-2 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {fieldErrors.dropOffDate}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Pilih Jam Pengantaran ke Toko
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {DROP_OFF_TIMES.map((time) => {
                    const isSelected = formData.dropOffTime === time;
                    return (
                      <button
                        key={time}
                        type="button"
                        onClick={() => setFormData({ ...formData, dropOffTime: time })}
                        className={`py-2 px-3 text-xs font-semibold rounded-lg border text-center transition-all ${
                          isSelected
                            ? "border-sky-600 bg-sky-600 text-white shadow-xs"
                            : "border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-slate-50"
                        }`}
                      >
                        {time} WIB
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={goToStep2}
                  className="btn btn-primary btn-md"
                >
                  <span>Lanjut: Info Laptop & Keluhan</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Informasi Laptop & Keluhan */}
          {step === 2 && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
              <div className="pb-4 border-b border-slate-100">
                <h2 className="font-bold text-slate-900 text-lg">2. Informasi Laptop & Keluhan</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Pilih cepat keluhan umum atau tulis detail kendala agar teknisi siap memeriksa.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Merek Laptop <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.laptopBrand}
                    onChange={(e) => setFormData({ ...formData, laptopBrand: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    {LAPTOP_BRANDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Tipe / Seri Model Laptop <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Asus ROG Strix G15 / Lenovo Slim 3"
                    value={formData.laptopModel}
                    onChange={(e) => {
                      setFormData({ ...formData, laptopModel: e.target.value });
                      setFieldErrors((prev) => ({ ...prev, laptopModel: "" }));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 placeholder:text-slate-400"
                  />
                  {fieldErrors.laptopModel && (
                    <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {fieldErrors.laptopModel}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-600">
                  Pilih Cepat Keluhan Umum (Opsional):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ISSUE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setFormData({ ...formData, issueDescription: preset });
                        setFieldErrors((prev) => ({ ...prev, issueDescription: "" }));
                      }}
                      className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                        formData.issueDescription === preset
                          ? "border-sky-600 bg-sky-50 text-sky-900 font-semibold"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-300"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Deskripsi Keluhan Kerusakan <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="Contoh: Laptop tiba-tiba mati setelah kena air, lampu indikator charger berkedip, tidak mau menyala sama sekali..."
                  value={formData.issueDescription}
                  onChange={(e) => {
                    setFormData({ ...formData, issueDescription: e.target.value });
                    setFieldErrors((prev) => ({ ...prev, issueDescription: "" }));
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 placeholder:text-slate-400"
                />
                {fieldErrors.issueDescription && (
                  <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {fieldErrors.issueDescription}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn btn-outline btn-md"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Kembali</span>
                </button>
                <button
                  type="button"
                  onClick={goToStep3}
                  className="btn btn-primary btn-md"
                >
                  <span>Lanjut: Identitas & Bayar DP</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Identitas Pelanggan & Bayar DP QRIS */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
                <div className="pb-4 border-b border-slate-100">
                  <h2 className="font-bold text-slate-900 text-lg">3. Identitas Pelanggan</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Nomor WhatsApp dipakai untuk mengirim konfirmasi booking dan pemberitahuan laptop selesai.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Nama Lengkap <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        placeholder="Nama Anda"
                        value={formData.fullName}
                        onChange={(e) => {
                          setFormData({ ...formData, fullName: e.target.value });
                          setFieldErrors((prev) => ({ ...prev, fullName: "" }));
                        }}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                        required
                      />
                    </div>
                    {fieldErrors.fullName && (
                      <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Nomor WhatsApp Aktif <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="tel"
                        placeholder="081234567890"
                        value={formData.whatsappNumber}
                        onChange={(e) => {
                          setFormData({ ...formData, whatsappNumber: e.target.value });
                          setFieldErrors((prev) => ({ ...prev, whatsappNumber: "" }));
                        }}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono"
                        required
                      />
                    </div>
                    {fieldErrors.whatsappNumber && (
                      <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {fieldErrors.whatsappNumber}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Email <span className="text-slate-400 font-normal">(Opsional)</span>
                  </label>
                  <input
                    type="email"
                    placeholder="nama@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-lg space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-700/80">
                  <div>
                    <h4 className="text-xl font-bold text-white">Pembayaran Uang Muka (DP) QRIS</h4>
                    <p className="text-xs text-slate-300 mt-1">
                      Sebagai tanda jadi dan pemotongan otomatis dari total biaya perbaikan akhir di toko.
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <span className="text-xs text-slate-400 block">Nominal DP</span>
                    <span className="text-3xl font-extrabold text-white tracking-tight font-mono">
                      {formatRupiah(dpAmount)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-slate-300">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Kode QRIS dinamis langsung muncul setelah Anda menekan tombol di bawah.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Mendukung BCA Mobile, Livin Mandiri, BRImo, GoPay, OVO, Dana, dan ShopeePay.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Jika booking ditolak teknisi, DP dikembalikan 100%.</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setStep(2)}
                    className="btn btn-outline btn-md w-full sm:w-auto"
                    style={{ backgroundColor: "#1e293b", borderColor: "#334155", color: "#e2e8f0" }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Kembali</span>
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 hover:from-sky-400 hover:to-cyan-300 text-slate-950 font-bold text-base shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Memproses Booking & Invoice QRIS...</span>
                      </>
                    ) : (
                      <>
                        <span>Lanjut ke Pembayaran DP QRIS</span>
                        <ChevronRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Right Sticky Live Summary Card */}
        <aside className="lg:col-span-4 lg:sticky top-24">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Receipt className="w-4 h-4 text-sky-600" />
                <span>Ringkasan Reservasi</span>
              </span>
              <span className="badge badge-blue">Langkah {step}/3</span>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[11px]">Tanggal Penyerahan</span>
                  <strong className="text-slate-900 block">
                    {formData.dropOffDate ? formatDateID(formData.dropOffDate) : "Belum dipilih"}
                  </strong>
                  {selectedSlot && (
                    <span className="text-[11px] text-emerald-700">
                      Tersisa {selectedSlot.remaining} dari {selectedSlot.maxCapacity} kuota
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[11px]">Jam Pengantaran</span>
                  <strong className="text-slate-900 font-mono">{formData.dropOffTime} WIB</strong>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Laptop className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <span className="text-slate-400 block text-[11px]">Unit & Keluhan</span>
                  <strong className="text-slate-900 block">
                    {formData.laptopBrand} {formData.laptopModel.trim() || "(isi model di langkah 2)"}
                  </strong>
                  {formData.issueDescription.trim() && (
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                      {formData.issueDescription}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-slate-500 font-medium">DP QRIS Reservasi</span>
              <strong className="text-base font-mono font-extrabold text-sky-700">
                {formatRupiah(dpAmount)}
              </strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import {
  Wrench,
  CheckCircle2,
  Loader2,
  CreditCard,
  PackageCheck,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import {
  updateProgressAction,
  markUnrepairableAction,
  settleOfflineAction,
} from "@/lib/actions/admin";
import { ADMIN_PROGRESS_OPTIONS, SERVICE_STATUS } from "@/lib/constants";
import { formatRupiah } from "@/lib/utils";
import type { ServiceStatus } from "@prisma/client";

export function ProgressUpdater({
  bookingId,
  currentStatus,
  dpPaid,
  finalCost,
  remainingCost,
  isFinished,
  unrepairableReason = null,
}: {
  bookingId: number;
  currentStatus: ServiceStatus;
  dpPaid: number;
  finalCost: number | null;
  remainingCost: number | null;
  isFinished: boolean;
  unrepairableReason?: string | null;
}) {
  const [status, setStatus] = useState<ServiceStatus>(
    currentStatus === "MENUNGGU_PENYERAHAN" ? "SEDANG_DIDIAGNOSA" : currentStatus
  );
  const [notes, setNotes] = useState("");
  const [totalCostInput, setTotalCostInput] = useState<string>(String(finalCost ?? dpPaid));
  const [loading, setLoading] = useState(false);

  // Modal Tidak Bisa Diperbaiki / Sparepart Kosong
  const [unrepairableModalOpen, setUnrepairableModalOpen] = useState(false);
  const [unrepairableInput, setUnrepairableInput] = useState("");
  const [diagnosticFeeInput, setDiagnosticFeeInput] = useState<string>("0");
  const [unrepairableLoading, setUnrepairableLoading] = useState(false);

  // Modal Pelunasan Offline
  const [settleModalOpen, setSettleModalOpen] = useState(false);
  const [settleMethod, setSettleMethod] = useState<"CASH" | "TRANSFER">("CASH");
  const [settleLoading, setSettleLoading] = useState(false);

  const isUnrepairable = Boolean(unrepairableReason);
  const refundAtPickup = finalCost !== null ? Math.max(dpPaid - finalCost, 0) : 0;
  const numericTotalCost = Number(totalCostInput) || 0;
  const numericDiagnosticFee = Math.max(0, Number(diagnosticFeeInput) || 0);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await updateProgressAction({
      bookingId,
      status: status as "SEDANG_DIDIAGNOSA" | "SEDANG_DIPERBAIKI" | "MENUNGGU_SPAREPART" | "SELESAI",
      notes: notes.trim() || undefined,
      finalCost: status === "SELESAI" ? numericTotalCost : undefined,
    });
    setLoading(false);

    if (res.success) {
      toast.success("Status progres perbaikan berhasil diperbarui!");
      setNotes("");
    } else {
      toast.error(res.error || "Gagal memperbarui status");
    }
  }

  async function handleUnrepairableSubmit(e: React.FormEvent) {
    e.preventDefault();
    setUnrepairableLoading(true);
    const res = await markUnrepairableAction({
      bookingId,
      reason: unrepairableInput,
      diagnosticFee: numericDiagnosticFee,
    });
    setUnrepairableLoading(false);

    if (res.success) {
      toast.success("Unit ditandai tidak dapat diperbaiki & siap diambil pelanggan.");
      setUnrepairableModalOpen(false);
      setUnrepairableInput("");
    } else {
      toast.error(res.error || "Gagal menyimpan pembatalan servis");
    }
  }

  async function handleSettle(e: React.FormEvent) {
    e.preventDefault();
    setSettleLoading(true);

    const res = await settleOfflineAction({
      bookingId,
      method: settleMethod,
    });
    setSettleLoading(false);

    if (res.success) {
      toast.success(
        isUnrepairable
          ? "Serah terima pengembalian unit berhasil dicatat!"
          : "Pelunasan berhasil dicatat! Unit resmi diserahkan ke pelanggan."
      );
      setSettleModalOpen(false);
    } else {
      toast.error(res.error || "Gagal mencatat pelunasan");
    }
  }

  if (isFinished) {
    return (
      <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <PackageCheck className="w-6 h-6 text-emerald-600 shrink-0" />
          <div className="text-xs">
            <strong className="block font-bold">
              {isUnrepairable
                ? "Unit Telah Dikembalikan ke Pelanggan"
                : "Servis Selesai & Unit Telah Diambil"}
            </strong>
            <span>
              {isUnrepairable
                ? `Alasan: ${unrepairableReason}`
                : "Seluruh kewajiban pembayaran telah lunas dan unit diserahkan ke pelanggan."}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Form Update Progres */}
      <form onSubmit={handleUpdate} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-xs uppercase tracking-wider">
            <Wrench className="w-4 h-4 text-sky-600" />
            <span>Perbarui Status Pengerjaan Laptop</span>
          </div>
          <span className="text-[11px] text-slate-500">
            Status saat ini: <strong>{SERVICE_STATUS[currentStatus]?.label || currentStatus}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Pilih Status Progres Baru
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ServiceStatus)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {ADMIN_PROGRESS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {SERVICE_STATUS[opt]?.label || opt}
                </option>
              ))}
            </select>
          </div>

          {status === "SELESAI" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Total Biaya Akhir Perbaikan (Rp) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min={dpPaid}
                step={5000}
                required
                value={totalCostInput}
                onChange={(e) => setTotalCostInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                DP Rp {dpPaid.toLocaleString("id-ID")} akan dipotong otomatis. Sisa pelunasan di toko:{" "}
                <strong>Rp {Math.max(0, numericTotalCost - dpPaid).toLocaleString("id-ID")}</strong>
              </span>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Catatan Teknis Progres (Dapat dilihat pelanggan di halaman tracking)
          </label>
          <textarea
            rows={2}
            placeholder="Contoh: Komponen IC power diganti baru, sedang tahap stress-test stabilitas 2 jam..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {currentStatus !== "SELESAI" ? (
            <button
              type="button"
              onClick={() => setUnrepairableModalOpen(true)}
              className="px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold text-xs transition-all flex items-center gap-1.5"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Sparepart Kosong / Tidak Bisa Diperbaiki</span>
            </button>
          ) : (
            <span />
          )}

          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs shadow-xs transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Simpan Perubahan Status</span>
          </button>
        </div>
      </form>

      {/* Button Catat Pelunasan Offline / Pengembalian Unit (Hanya jika status SELESAI) */}
      {currentStatus === "SELESAI" && (
        <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="font-bold text-amber-950 text-sm">
              {isUnrepairable
                ? "Unit Tidak Dapat Diperbaiki — Siap Diambil"
                : "Servis Sudah Selesai Diperbaiki"}
            </h4>
            <p className="text-xs text-amber-800 mt-0.5">
              {isUnrepairable && refundAtPickup > 0 ? (
                <>
                  Alasan: <strong>{unrepairableReason}</strong>. Kembalikan kelebihan DP sebesar{" "}
                  <strong>{formatRupiah(refundAtPickup)}</strong> saat pelanggan mengambil unit.
                </>
              ) : (
                <>
                  Sisa pelunasan pelanggan di toko:{" "}
                  <strong>{formatRupiah(remainingCost || 0)}</strong>. Klik tombol berikut setelah
                  pelanggan datang mengambil unit.
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSettleModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5 shrink-0"
          >
            <CreditCard className="w-4 h-4" />
            <span>
              {isUnrepairable ? "Catat Serah Terima Unit" : "Catat Pelunasan & Serah Terima"}
            </span>
          </button>
        </div>
      )}

      {/* Modal Sparepart Kosong / Tidak Bisa Diperbaiki */}
      {unrepairableModalOpen && (
        <Modal
          maxWidth="30rem"
          onBackdropClick={() => !unrepairableLoading && setUnrepairableModalOpen(false)}
        >
          <div className="flex items-center gap-3 text-amber-600">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Unit Tidak Dapat Diperbaiki
              </h3>
              <span className="text-xs text-slate-500">
                Ubah unit ke tahap Siap Diambil & kirim notifikasi WA ke pelanggan
              </span>
            </div>
          </div>

          <form onSubmit={handleUnrepairableSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Alasan Kendala / Sparepart Kosong <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                required
                minLength={5}
                value={unrepairableInput}
                onChange={(e) => setUnrepairableInput(e.target.value)}
                placeholder="Contoh: Komponen IC power / layar LCD seri laptop ini diskontinu di distributor resmi."
                className="w-full p-3 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Kebijakan Biaya Cek / Diagnosa (Rp)
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => setDiagnosticFeeInput("0")}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                    numericDiagnosticFee === 0 && diagnosticFeeInput !== ""
                      ? "border-amber-600 bg-amber-50 text-amber-900"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Rp 0 (Kembalikan DP Penuh)
                </button>
                {dpPaid > 0 && (
                  <button
                    type="button"
                    onClick={() => setDiagnosticFeeInput(String(dpPaid))}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                      numericDiagnosticFee === dpPaid
                        ? "border-amber-600 bg-amber-50 text-amber-900"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {formatRupiah(dpPaid)} (Biaya Cek = DP)
                  </button>
                )}
              </div>
              <input
                type="number"
                min={0}
                step={5000}
                required
                value={diagnosticFeeInput}
                onChange={(e) => setDiagnosticFeeInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <span className="text-[11px] text-slate-500 mt-1.5 block">
                {numericDiagnosticFee < dpPaid ? (
                  <>
                    Kelebihan DP dikembalikan ke pelanggan di toko:{" "}
                    <strong className="text-amber-700">
                      {formatRupiah(dpPaid - numericDiagnosticFee)}
                    </strong>
                  </>
                ) : numericDiagnosticFee === dpPaid ? (
                  "Pas dengan DP yang telah dibayar (sisa pelunasan Rp 0)."
                ) : (
                  <>
                    Sisa biaya pengecekan yang ditagihkan di toko:{" "}
                    <strong>{formatRupiah(numericDiagnosticFee - dpPaid)}</strong>
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={unrepairableLoading}
                onClick={() => setUnrepairableModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={unrepairableLoading}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-all shadow-xs flex items-center gap-1.5 disabled:opacity-50"
              >
                {unrepairableLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Simpan & Notifikasi Siap Diambil</span>
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal Pelunasan Offline */}
      {settleModalOpen && (
        <Modal maxWidth="28rem" onBackdropClick={() => !settleLoading && setSettleModalOpen(false)}>
          <div className="flex items-center gap-3 text-emerald-600">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {isUnrepairable ? "Serah Terima Pengembalian Unit" : "Pelunasan & Serah Terima Unit"}
              </h3>
              <span className="text-xs text-slate-500">Penyelesaian akhir di toko</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">
                {isUnrepairable ? "Biaya Cek / Diagnosa:" : "Total Biaya Akhir:"}
              </span>
              <span className="font-mono font-bold text-slate-900">{formatRupiah(finalCost ?? 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">DP Terbayar (QRIS):</span>
              <span className="font-mono text-emerald-700">-{formatRupiah(dpPaid)}</span>
            </div>
            <div className="flex justify-between pt-1 border-t border-slate-200 font-bold">
              <span className="text-slate-900">
                {refundAtPickup > 0 ? "Kelebihan DP Dikembalikan:" : "Sisa Pelunasan di Toko:"}
              </span>
              <span className="font-mono text-amber-600 text-sm">
                {formatRupiah(refundAtPickup > 0 ? refundAtPickup : remainingCost || 0)}
              </span>
            </div>
          </div>

          <form onSubmit={handleSettle} className="space-y-4">
            {(remainingCost || 0) > 0 && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Metode Pembayaran Pelunasan
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSettleMethod("CASH")}
                    className={`p-3 rounded-xl border text-center text-xs font-bold transition-all ${
                      settleMethod === "CASH"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20"
                        : "border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    💵 Tunai (Cash)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSettleMethod("TRANSFER")}
                    className={`p-3 rounded-xl border text-center text-xs font-bold transition-all ${
                      settleMethod === "TRANSFER"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20"
                        : "border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    💳 Transfer Bank
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={settleLoading}
                onClick={() => setSettleModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={settleLoading}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all shadow-xs flex items-center gap-1.5 disabled:opacity-50"
              >
                {settleLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>
                  {isUnrepairable ? "Konfirmasi Unit Dikembalikan" : "Konfirmasi Lunas & Diambil"}
                </span>
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

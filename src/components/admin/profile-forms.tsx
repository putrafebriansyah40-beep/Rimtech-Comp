"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { User, Lock, Save, Loader2, ShieldCheck } from "lucide-react";
import { updateProfileAction, changePasswordAction } from "@/lib/actions/admin";

interface ProfileFormsProps {
  initialProfile: {
    username: string;
    name: string;
    role: string;
    phoneNumber: string;
    joinedAt: string;
  };
}

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500";
const readonlyCls =
  "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-600";

export function ProfileForms({ initialProfile }: ProfileFormsProps) {
  const router = useRouter();

  const [name, setName] = useState(initialProfile.name);
  const [phoneNumber, setPhoneNumber] = useState(initialProfile.phoneNumber);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await updateProfileAction({ name, phoneNumber });
      if (!res.success) {
        toast.error(res.error || "Gagal menyimpan profil");
        return;
      }
      toast.success("Informasi profil teknisi berhasil diperbarui.");
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan saat menyimpan profil");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      const res = await changePasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      if (!res.success) {
        toast.error(res.error || "Gagal mengubah password");
        return;
      }
      toast.success("Password akun berhasil diubah. Gunakan password baru untuk login berikutnya.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      toast.error("Terjadi kesalahan saat mengubah password");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      <form
        onSubmit={handleProfileSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 text-base">Informasi Akun Teknisi</h2>
            <p className="text-xs text-slate-500">Nama tampil pada sidebar panel dan riwayat log pengerjaan.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-600">Username Login</label>
            <input
              type="text"
              value={initialProfile.username}
              disabled
              className={`${readonlyCls} cursor-not-allowed font-mono`}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-600">Peran Akses</label>
            <div className={`${readonlyCls} flex items-center gap-2`}>
              <ShieldCheck className="w-4 h-4 text-sky-600 shrink-0" />
              <span>{initialProfile.role}</span>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-700">
            Nama Tampilan Teknisi <span className="text-rose-500">*</span>
          </label>
          <input
            id="profile-name"
            type="text"
            required
            minLength={3}
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Teknisi RimTech"
            className={inputCls}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-phone" className="block text-xs font-semibold text-slate-700">
            Nomor WhatsApp Pribadi/Kontak (Opsional)
          </label>
          <input
            id="profile-phone"
            type="tel"
            maxLength={20}
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="Contoh: 081234567890"
            className={`${inputCls} font-mono`}
          />
          <p className="text-xs text-slate-400">
            Akun aktif sejak {initialProfile.joinedAt}. Username dikunci untuk konsistensi log autentikasi.
          </p>
        </div>

        <div className="pt-2">
          <button type="submit" disabled={savingProfile} className="btn btn-primary btn-md">
            {savingProfile ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Profil</span>
              </>
            )}
          </button>
        </div>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 text-base">Ubah Password Akun</h2>
            <p className="text-xs text-slate-500">Pastikan menggunakan kombinasi minimal 8 karakter yang sulit ditebak.</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="current-password" className="block text-xs font-semibold text-slate-700">
            Password Saat Ini <span className="text-rose-500">*</span>
          </label>
          <input
            id="current-password"
            type="password"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Masukkan password saat ini"
            className={inputCls}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="new-password" className="block text-xs font-semibold text-slate-700">
            Password Baru <span className="text-rose-500">*</span>
          </label>
          <input
            id="new-password"
            type="password"
            required
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimal 8 karakter"
            className={inputCls}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="confirm-password" className="block text-xs font-semibold text-slate-700">
            Konfirmasi Password Baru <span className="text-rose-500">*</span>
          </label>
          <input
            id="confirm-password"
            type="password"
            required
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Ulangi password baru"
            className={inputCls}
          />
        </div>

        <div className="pt-2">
          <button type="submit" disabled={savingPassword} className="btn btn-secondary btn-md">
            {savingPassword ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memperbarui...</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>Perbarui Password</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

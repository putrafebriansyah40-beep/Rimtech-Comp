import React from "react";
import { AdminHeader } from "@/components/admin/header";
import { ProfileForms } from "@/components/admin/profile-forms";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatDateID } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const admin = await requireAdmin();
  const user = await prisma.user.findUnique({
    where: { id: admin.id },
    select: {
      username: true,
      name: true,
      role: true,
      phoneNumber: true,
      createdAt: true,
    },
  });

  if (!user) {
    return (
      <div className="flex flex-col flex-1">
        <AdminHeader title="Profil & Keamanan Akun (FR-22)" />
        <main className="p-6 sm:p-8">
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-sm text-rose-700">
            Data akun teknisi tidak ditemukan. Silakan login ulang.
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1">
      <AdminHeader title="Profil & Keamanan Akun (FR-22)" />

      <main className="p-6 sm:p-8 space-y-6">
        <ProfileForms
          initialProfile={{
            username: user.username,
            name: user.name,
            role: user.role,
            phoneNumber: user.phoneNumber ?? "",
            joinedAt: formatDateID(user.createdAt),
          }}
        />
      </main>
    </div>
  );
}

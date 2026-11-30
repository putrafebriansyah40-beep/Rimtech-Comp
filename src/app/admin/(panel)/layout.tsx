import React from "react";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { AdminSidebar } from "@/components/admin/sidebar";

export const metadata = {
  title: "Panel Teknisi - RimTech Comp",
};

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();
  const profile = await prisma.user.findUnique({
    where: { id: admin.id },
    select: { name: true, role: true },
  });

  return (
    <div className="admin-shell">
      <AdminSidebar
        adminName={profile?.name || admin.name || "Teknisi RimTech"}
        adminRole={profile?.role || admin.role || "ADMIN"}
      />
      <div className="admin-main">
        {children}
      </div>
    </div>
  );
}

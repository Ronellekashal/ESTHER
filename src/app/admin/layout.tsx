import React from "react";
import { getCurrentAdmin } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();

  // Sur /admin/connexion, admin est null : on affiche la page de connexion sans sidebar
  if (!admin) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FFFBF7]">
      <AdminSidebar admin={admin} />
      <main className="flex-1 min-w-0 overflow-x-hidden px-3 py-4 sm:px-5 sm:py-6 lg:px-7 lg:py-8 xl:px-9">
        <div className="mx-auto w-full max-w-[1600px]">{children}</div>
      </main>
    </div>
  );
}

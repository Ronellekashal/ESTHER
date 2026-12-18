import React from "react";
import { redirect } from "next/navigation";
import { getAdminAuthDiagnostics, getCurrentAdmin } from "@/lib/auth";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; erreur?: string }>;
}) {
  const params = await searchParams;
  const target =
    params.redirect &&
    params.redirect.startsWith("/admin") &&
    !params.redirect.startsWith("//")
      ? params.redirect
      : "/admin";

  const admin = await getCurrentAdmin();
  if (admin) {
    redirect(target);
  }

  const diagnostics = await getAdminAuthDiagnostics();

  return (
    <AdminLoginClient
      diagnostics={diagnostics}
      redirectTo={target}
      urlError={params.erreur ?? null}
    />
  );
}

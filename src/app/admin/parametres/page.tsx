import React from "react";
import { requireAdmin } from "@/lib/auth";
import { getPublicWeddingBundle } from "@/lib/data/wedding";
import { getWhatsAppConfigStatus } from "@/lib/whatsapp";
import {
  isServiceRoleKeyMisconfigured,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdmin(["super_admin"]);
  const bundle = await getPublicWeddingBundle();
  const waConfig = getWhatsAppConfigStatus();

  return (
    <AdminSettingsClient
      initialSettings={bundle.settings}
      supabaseConfigured={isSupabaseConfigured()}
      serviceRoleConfigured={isSupabaseAdminConfigured()}
      serviceRoleMisconfigured={isServiceRoleKeyMisconfigured()}
      waConfigured={waConfig.configured}
    />
  );
}

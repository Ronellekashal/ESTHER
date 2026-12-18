import React from "react";
import { requireAdmin } from "@/lib/auth";
import {
  createAdminOrSessionClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { getWhatsAppConfigStatus } from "@/lib/whatsapp";
import { WhatsAppSenderClient } from "@/components/admin/WhatsAppSenderClient";

export const dynamic = "force-dynamic";

export default async function AdminWhatsAppPage() {
  await requireAdmin(["super_admin"]);
  const waConfig = getWhatsAppConfigStatus();

  let guests: Array<Record<string, unknown>> = [];
  let deliveries: Array<Record<string, unknown>> = [];

  if (isSupabaseConfigured()) {
    const admin = await createAdminOrSessionClient();
    const [gRes, dRes] = await Promise.all([
      admin
        .from("guests")
        .select("*, invitation:invitations(*)")
        .order("full_name"),
      admin
        .from("invitation_deliveries")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);
    guests = gRes.data || [];
    deliveries = dRes.data || [];
  }

  return (
    <WhatsAppSenderClient
      initialGuests={guests}
      initialDeliveries={deliveries}
      waConfig={waConfig}
    />
  );
}

import React from "react";
import { requireAdmin } from "@/lib/auth";
import {
  createAdminOrSessionClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { getWhatsAppConfigStatus } from "@/lib/whatsapp";
import { WhatsAppSenderClient } from "@/components/admin/WhatsAppSenderClient";
import { INITIAL_LOCAL_GUESTS } from "@/lib/data/tshisola-guests";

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

  if (guests.length === 0) {
    guests = INITIAL_LOCAL_GUESTS.map((g) => ({
      ...g,
      invitation: {
        id: `inv-${g.id}`,
        guest_id: g.id,
        access_token: g.access_token,
        checkin_code: g.checkin_code,
        pdf_status: "generated",
        is_revoked: false,
      },
    }));
  }

  return (
    <WhatsAppSenderClient
      initialGuests={guests}
      initialDeliveries={deliveries}
      waConfig={waConfig}
    />
  );
}

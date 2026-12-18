import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const token = String(formData.get("token") || "").trim();

  if (!token) {
    return NextResponse.redirect(new URL("/rsvp?erreur=code_requis", request.url));
  }

  if (isSupabaseAdminConfigured()) {
    const admin = createAdminClient();
    const { data } = await admin
      .from("invitations")
      .select("access_token, is_revoked")
      .eq("access_token", token)
      .maybeSingle();

    if (!data || data.is_revoked) {
      return NextResponse.redirect(
        new URL("/rsvp?erreur=invitation_invalide", request.url)
      );
    }
  }

  return NextResponse.redirect(
    new URL(`/invite/${encodeURIComponent(token)}#rsvp`, request.url)
  );
}

import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";
import { FALLBACK_APPROVED_MESSAGES } from "@/lib/data/wedding";
import { guestMessageSchema } from "@/lib/validations";

export async function GET() {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ messages: FALLBACK_APPROVED_MESSAGES });
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("guest_messages")
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Impossible de charger les messages du livre d'or." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    messages:
      data && data.length > 0 ? data : FALLBACK_APPROVED_MESSAGES,
  });
}

export async function POST(request: NextRequest) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Base de données Supabase non configurée." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = guestMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Message invalide." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    let guestId: string | null = null;

    if (parsed.data.access_token) {
      const { data: inv } = await admin
        .from("invitations")
        .select("guest_id, is_revoked")
        .eq("access_token", parsed.data.access_token)
        .maybeSingle();
      if (inv && !inv.is_revoked) {
        guestId = inv.guest_id;
      }
    }

    const { error } = await admin.from("guest_messages").insert({
      guest_id: guestId,
      author_name: parsed.data.author_name,
      message: parsed.data.message,
      emoji: parsed.data.emoji || "❤️",
      photo_url: parsed.data.photo_url || null,
      photo_storage_path: parsed.data.photo_storage_path || null,
      status: "pending",
    });

    if (error) {
      return NextResponse.json(
        { error: "Impossible d'enregistrer votre message." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
}

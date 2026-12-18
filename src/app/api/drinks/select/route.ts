import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";
import { drinkPreferenceSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Base de données Supabase non configurée." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = drinkPreferenceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Sélection invalide." },
        { status: 400 }
      );
    }

    const { access_token, selections } = parsed.data;
    const admin = createAdminClient();

    const { data: inv, error: invErr } = await admin
      .from("invitations")
      .select("id, guest_id, is_revoked")
      .eq("access_token", access_token)
      .single();

    if (invErr || !inv || inv.is_revoked) {
      return NextResponse.json(
        { error: "Invitation invalide ou révoquée." },
        { status: 403 }
      );
    }

    // Vérifier que chaque participant appartient bien à cet invité
    const { data: participants } = await admin
      .from("participants")
      .select("id")
      .eq("guest_id", inv.guest_id);

    const validParticipantIds = new Set((participants || []).map((p) => p.id));

    for (const sel of selections) {
      if (!validParticipantIds.has(sel.participant_id)) {
        return NextResponse.json(
          { error: "Participant non autorisé pour cette invitation." },
          { status: 403 }
        );
      }
    }

    const rows = selections.map((s) => ({
      participant_id: s.participant_id,
      guest_id: inv.guest_id,
      drink_id: s.drink_id,
      updated_at: new Date().toISOString(),
    }));

    const { error: upsertErr } = await admin
      .from("guest_drink_preferences")
      .upsert(rows, { onConflict: "participant_id" });

    if (upsertErr) {
      return NextResponse.json(
        { error: "Impossible d'enregistrer vos choix de boissons." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
}

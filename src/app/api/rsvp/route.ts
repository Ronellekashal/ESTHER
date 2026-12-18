import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";
import { rsvpSubmissionSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Base de données Supabase non configurée." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = rsvpSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const { access_token, attending, participant_names, dietary_notes, message } =
      parsed.data;

    const admin = createAdminClient();
    const { data, error } = await admin.rpc("submit_rsvp_transaction", {
      p_access_token: access_token,
      p_attending: attending,
      p_participant_names: participant_names,
      p_dietary_notes: dietary_notes ?? null,
      p_message: message ?? null,
    });

    if (error) {
      if (error.message.includes("INVITATION_INVALID")) {
        return NextResponse.json(
          { error: "Invitation invalide ou révoquée." },
          { status: 404 }
        );
      }
      if (error.message.includes("RSVP_DEADLINE_PASSED")) {
        return NextResponse.json(
          { error: "La date limite de confirmation est dépassée." },
          { status: 400 }
        );
      }
      if (error.message.includes("SEATS_EXCEEDED")) {
        return NextResponse.json(
          { error: "Le nombre de participants dépasse les places attribuées." },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: error.message || "Erreur lors de l'enregistrement RSVP." },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, result: data });
  } catch {
    return NextResponse.json(
      { error: "Requête invalide." },
      { status: 400 }
    );
  }
}

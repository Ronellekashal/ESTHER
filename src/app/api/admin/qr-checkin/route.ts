import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin, logAudit } from "@/lib/auth";
import {
  createAdminOrSessionClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { qrCheckinSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  const auth = await requireApiAdmin(["super_admin", "organizer"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = qrCheckinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Code invalide." },
        { status: 400 }
      );
    }

    const admin = await createAdminOrSessionClient();
    const { data, error } = await admin.rpc("record_qr_checkin_transaction", {
      p_checkin_code: parsed.data.checkin_code,
      p_seats_entering: parsed.data.seats_entering,
      p_scanned_by: auth.admin.id,
      p_notes: parsed.data.notes ?? null,
    });

    if (error) {
      if (error.message.includes("CHECKIN_CODE_NOT_FOUND")) {
        return NextResponse.json(
          { error: "Code QR d'entrée inconnu ou invalide." },
          { status: 404 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await logAudit({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: "QR_CHECKIN_SCAN",
      entityType: "qr_checkins",
      details: data as Record<string, unknown>,
    });

    return NextResponse.json({ ok: true, result: data });
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
}

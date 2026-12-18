import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin, logAudit } from "@/lib/auth";
import {
  createAdminOrSessionClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { loveStorySchema, weddingEventSchema } from "@/lib/validations";

export async function PATCH(request: NextRequest) {
  const auth = await requireApiAdmin(["super_admin"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  }

  const body = await request.json();
  const admin = await createAdminOrSessionClient();

  if (body.kind === "event") {
    const parsed = weddingEventSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const { error } = await admin
      .from("events")
      .update(parsed.data)
      .eq("event_type", parsed.data.event_type);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await logAudit({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: "UPDATE_EVENT",
      entityType: "events",
      entityId: parsed.data.event_type,
    });

    return NextResponse.json({ ok: true });
  }

  if (body.kind === "story") {
    const parsed = loveStorySchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const { error } = await admin
      .from("love_story")
      .upsert(parsed.data, { onConflict: "step_key" });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Type de mise à jour inconnu." }, { status: 400 });
}

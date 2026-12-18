import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin, logAudit } from "@/lib/auth";
import {
  createAdminOrSessionClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export async function PATCH(request: NextRequest) {
  const auth = await requireApiAdmin(["super_admin", "organizer"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  }

  const body = await request.json();
  const id = String(body.id || "");
  const status = body.status as "pending" | "approved" | "rejected" | undefined;
  const coupleReply =
    typeof body.couple_reply === "string" ? body.couple_reply.trim() : undefined;

  if (!id) {
    return NextResponse.json({ error: "ID requis." }, { status: 400 });
  }

  const updates: Record<string, unknown> = {
    moderated_by: auth.admin.id,
    moderated_at: new Date().toISOString(),
  };
  if (status) updates.status = status;
  if (coupleReply !== undefined) {
    updates.couple_reply = coupleReply || null;
    updates.replied_at = coupleReply ? new Date().toISOString() : null;
  }

  const admin = await createAdminOrSessionClient();
  const { error } = await admin
    .from("guest_messages")
    .update(updates)
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAudit({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: "MODERATE_GUESTBOOK",
    entityType: "guest_messages",
    entityId: id,
    details: updates,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiAdmin(["super_admin"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID requis." }, { status: 400 });

  const admin = await createAdminOrSessionClient();
  const { error } = await admin.from("guest_messages").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

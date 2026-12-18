import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import {
  createAdminOrSessionClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export async function GET() {
  const auth = await requireApiAdmin(["super_admin", "organizer"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ messages: [] });
  }
  const admin = await createAdminOrSessionClient();
  const { data } = await admin
    .from("guest_messages")
    .select("*")
    .order("created_at", { ascending: false });
  return NextResponse.json({ messages: data || [] });
}

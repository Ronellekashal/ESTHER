import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const isRecovery = request.nextUrl.searchParams.get("type") === "recovery";
  if (code) {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(
        new URL(isRecovery ? "/auth/reset-password" : "/admin", request.url)
      );
    }
  }

  return NextResponse.redirect(
    new URL("/admin/connexion?erreur=auth", request.url)
  );
}
import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin, logAudit } from "@/lib/auth";
import {
  createAdminOrSessionClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { drinkSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  const auth = await requireApiAdmin(["super_admin"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  }

  const body = await request.json();
  const parsed = drinkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Données invalides." },
      { status: 400 }
    );
  }

  const admin = await createAdminOrSessionClient();
  const { data, error } = await admin
    .from("drinks")
    .insert({
      name: parsed.data.name,
      category: parsed.data.category,
      description: parsed.data.description || null,
      image_url: parsed.data.image_url || null,
      is_alcoholic: parsed.data.is_alcoholic,
      is_available: parsed.data.is_available,
      display_order: parsed.data.display_order,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAudit({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: "CREATE_DRINK",
    entityType: "drinks",
    entityId: data.id,
  });

  return NextResponse.json({ ok: true, drink: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiAdmin(["super_admin"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  }

  const body = await request.json();
  const parsed = drinkSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { error: "Identifiant et données valides requis." },
      { status: 400 }
    );
  }

  const admin = await createAdminOrSessionClient();
  const { data, error } = await admin
    .from("drinks")
    .update({
      name: parsed.data.name,
      category: parsed.data.category,
      description: parsed.data.description || null,
      image_url: parsed.data.image_url || null,
      is_alcoholic: parsed.data.is_alcoholic,
      is_available: parsed.data.is_available,
      display_order: parsed.data.display_order,
    })
    .eq("id", parsed.data.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, drink: data });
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
  if (!id) {
    return NextResponse.json({ error: "ID requis." }, { status: 400 });
  }

  const admin = await createAdminOrSessionClient();
  const { error } = await admin.from("drinks").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      {
        error:
          "Impossible de supprimer une boisson déjà choisie par des invités. Désactivez-la plutôt.",
      },
      { status: 409 }
    );
  }

  return NextResponse.json({ ok: true });
}

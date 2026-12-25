import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin, logAudit } from "@/lib/auth";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";
import { guestSchema } from "@/lib/validations";
import { buildWhatsappE164, isValidE164, normalizeCountryCode } from "@/lib/phone";
import { generateAccessToken, generateCheckinCode } from "@/lib/tokens";

import { INITIAL_LOCAL_GUESTS } from "@/lib/data/tshisola-guests";

const LOCAL_CATEGORIES = [
  { id: "cat-amis", slug: "amis", label: "Amis", display_order: 1 },
  { id: "cat-famille", slug: "famille-marie", label: "Famille du marié", display_order: 2 },
  { id: "cat-eglise", slug: "eglise", label: "Église", display_order: 3 },
];

// Stockage local en mémoire pour l'ajout/modification de couples (objectif 150 couples / 300 invités)
const localGuestsStore = INITIAL_LOCAL_GUESTS.map((g) => ({
  ...g,
  category_id:
    LOCAL_CATEGORIES.find((c) => c.label === g.category_label)?.id || null,
  category:
    LOCAL_CATEGORIES.find((c) => c.label === g.category_label) || null,
  invitation: {
    id: `inv-${g.id}`,
    guest_id: g.id,
    access_token: g.access_token,
    checkin_code: g.checkin_code,
    pdf_status: "generated" as const,
    is_revoked: false,
  },
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}));

export async function GET() {
  const auth = await requireApiAdmin(["super_admin", "organizer"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({
      guests: localGuestsStore,
      categories: LOCAL_CATEGORIES,
    });
  }

  const admin = createAdminClient();
  const [guestsRes, categoriesRes] = await Promise.all([
    admin
      .from("guests")
      .select(
        "*, category:guest_categories(id, slug, label), invitation:invitations(*)"
      )
      .order("created_at", { ascending: false }),
    admin.from("guest_categories").select("*").order("display_order"),
  ]);

  return NextResponse.json({
    guests: guestsRes.data || [],
    categories: categoriesRes.data || [],
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAdmin(["super_admin"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseAdminConfigured()) {
    try {
      const body = await request.json();
      const parsed = guestSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Données invalides." },
          { status: 400 }
        );
      }

      const countryCode = normalizeCountryCode(parsed.data.country_code);
      const whatsappE164 = buildWhatsappE164(
        countryCode,
        parsed.data.whatsapp_number
      );
      if (!isValidE164(whatsappE164)) {
        return NextResponse.json(
          { error: "Numéro WhatsApp invalide." },
          { status: 400 }
        );
      }

      if (localGuestsStore.some((g) => g.whatsapp_e164 === whatsappE164)) {
        return NextResponse.json(
          { error: `Doublon : le numéro ${whatsappE164} existe déjà.` },
          { status: 409 }
        );
      }

      const seq = String(localGuestsStore.length + 1).padStart(3, "0");
      const newId = `00000000-0000-4000-8000-000000000${seq}`;
      const accessToken = generateAccessToken();
      const checkinCode = `WE-CHK-CPL-${seq}`;
      const cat =
        LOCAL_CATEGORIES.find((c) => c.id === parsed.data.category_id) ||
        LOCAL_CATEGORIES[0];

      const newEntry = {
        id: newId,
        full_name: parsed.data.full_name,
        couple_or_family_name: parsed.data.couple_or_family_name || null,
        country_code: countryCode,
        whatsapp_number: parsed.data.whatsapp_number.replace(/\D/g, ""),
        whatsapp_e164: whatsappE164,
        category_id: cat.id,
        category_label: cat.label,
        category: cat,
        allocated_seats: parsed.data.allocated_seats,
        rsvp_status: "pending" as const,
        whatsapp_consent: parsed.data.whatsapp_consent,
        access_token: accessToken,
        checkin_code: checkinCode,
        invitation: {
          id: `inv-${newId}`,
          guest_id: newId,
          access_token: accessToken,
          checkin_code: checkinCode,
          pdf_status: "generated" as const,
          is_revoked: false,
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      localGuestsStore.unshift(newEntry);
      return NextResponse.json(
        { ok: true, guest: newEntry, invitation: newEntry.invitation },
        { status: 201 }
      );
    } catch {
      return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
    }
  }

  try {
    const body = await request.json();
    const parsed = guestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const countryCode = normalizeCountryCode(parsed.data.country_code);
    const whatsappE164 = buildWhatsappE164(
      countryCode,
      parsed.data.whatsapp_number
    );

    if (!isValidE164(whatsappE164)) {
      return NextResponse.json(
        {
          error:
            "Numéro WhatsApp invalide. Vérifiez l'indicatif et le numéro.",
        },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    // Détection de doublon
    const { data: existing } = await admin
      .from("guests")
      .select("id, full_name")
      .eq("whatsapp_e164", whatsappE164)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        {
          error: `Doublon détecté : le numéro ${whatsappE164} est déjà attribué à ${existing.full_name}.`,
        },
        { status: 409 }
      );
    }

    const { data: guest, error: guestErr } = await admin
      .from("guests")
      .insert({
        full_name: parsed.data.full_name,
        couple_or_family_name: parsed.data.couple_or_family_name || null,
        country_code: countryCode,
        whatsapp_number: parsed.data.whatsapp_number.replace(/\D/g, ""),
        whatsapp_e164: whatsappE164,
        category_id: parsed.data.category_id || null,
        allocated_seats: parsed.data.allocated_seats,
        rsvp_status: parsed.data.rsvp_status,
        whatsapp_consent: parsed.data.whatsapp_consent,
        notes: parsed.data.notes || null,
        created_by: auth.admin.id,
      })
      .select("*")
      .single();

    if (guestErr || !guest) {
      return NextResponse.json(
        { error: guestErr?.message || "Erreur lors de l'ajout de l'invité." },
        { status: 500 }
      );
    }

    // Créer automatiquement l'invitation unique associée
    const { data: invitation, error: invErr } = await admin
      .from("invitations")
      .insert({
        guest_id: guest.id,
        access_token: generateAccessToken(),
        checkin_code: generateCheckinCode(),
        pdf_status: "pending",
      })
      .select("*")
      .single();

    if (invErr) {
      await admin.from("guests").delete().eq("id", guest.id);
      return NextResponse.json(
        { error: "Impossible de créer le jeton d'invitation." },
        { status: 500 }
      );
    }

    await logAudit({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: "CREATE_GUEST",
      entityType: "guests",
      entityId: guest.id,
      details: { full_name: guest.full_name, whatsapp_e164: whatsappE164 },
    });

    return NextResponse.json({ ok: true, guest, invitation }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiAdmin(["super_admin"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  }

  try {
    const body = await request.json();
    const id = String(body.id || "");
    if (!id) {
      return NextResponse.json({ error: "Identifiant invité requis." }, { status: 400 });
    }

    const parsed = guestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const countryCode = normalizeCountryCode(parsed.data.country_code);
    const whatsappE164 = buildWhatsappE164(
      countryCode,
      parsed.data.whatsapp_number
    );

    const admin = createAdminClient();
    const { data: dup } = await admin
      .from("guests")
      .select("id, full_name")
      .eq("whatsapp_e164", whatsappE164)
      .neq("id", id)
      .maybeSingle();

    if (dup) {
      return NextResponse.json(
        {
          error: `Doublon : le numéro ${whatsappE164} appartient déjà à ${dup.full_name}.`,
        },
        { status: 409 }
      );
    }

    const { data: updated, error } = await admin
      .from("guests")
      .update({
        full_name: parsed.data.full_name,
        couple_or_family_name: parsed.data.couple_or_family_name || null,
        country_code: countryCode,
        whatsapp_number: parsed.data.whatsapp_number.replace(/\D/g, ""),
        whatsapp_e164: whatsappE164,
        category_id: parsed.data.category_id || null,
        allocated_seats: parsed.data.allocated_seats,
        rsvp_status: parsed.data.rsvp_status,
        whatsapp_consent: parsed.data.whatsapp_consent,
        notes: parsed.data.notes || null,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await logAudit({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: "UPDATE_GUEST",
      entityType: "guests",
      entityId: id,
    });

    return NextResponse.json({ ok: true, guest: updated });
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiAdmin(["super_admin"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID requis." }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error } = await admin.from("guests").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAudit({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: "DELETE_GUEST",
    entityType: "guests",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}

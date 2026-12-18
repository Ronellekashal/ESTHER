import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin, logAudit } from "@/lib/auth";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";
import { getPublicWeddingBundle } from "@/lib/data/wedding";
import { generateInvitationPdfBuffer } from "@/lib/pdf/invitation-template";
import { getAppBaseUrl } from "@/lib/utils";

import { INITIAL_LOCAL_GUESTS } from "@/lib/data/tshisola-guests";

export async function POST(request: NextRequest) {
  const auth = await requireApiAdmin(["super_admin"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({
      ok: true,
      generatedCount: INITIAL_LOCAL_GUESTS.length,
      failures: [],
    });
  }

  try {
    const body = await request.json();
    const guestIds: string[] = Array.isArray(body.guest_ids) ? body.guest_ids : [];
    const generateAll: boolean = Boolean(body.all);

    const admin = createAdminClient();
    const bundle = await getPublicWeddingBundle();
    const baseUrl = getAppBaseUrl();

    let query = admin
      .from("guests")
      .select("*, invitation:invitations(*)");

    if (!generateAll && guestIds.length > 0) {
      query = query.in("id", guestIds);
    }

    const { data: guests, error } = await query;
    if (error || !guests) {
      return NextResponse.json(
        { error: "Impossible de récupérer les invités." },
        { status: 500 }
      );
    }

    let generatedCount = 0;
    const failures: Array<{ guestId: string; error: string }> = [];

    for (const g of guests) {
      const inv = Array.isArray(g.invitation) ? g.invitation[0] : g.invitation;
      if (!inv) continue;

      try {
        const personalUrl = `${baseUrl}/invite/${inv.access_token}`;
        const pdfBuffer = await generateInvitationPdfBuffer({
          settings: bundle.settings,
          events: bundle.events,
          guestName: g.full_name,
          coupleOrFamilyName: g.couple_or_family_name,
          allocatedSeats: g.allocated_seats,
          personalUrl,
          checkinCode: inv.checkin_code,
        });

        const storagePath = `invitations/${g.id}.pdf`;
        const { error: uploadErr } = await admin.storage
          .from("wedding-invitations")
          .upload(storagePath, pdfBuffer, {
            contentType: "application/pdf",
            upsert: true,
          });

        if (uploadErr) {
          throw new Error(uploadErr.message);
        }

        await admin
          .from("invitations")
          .update({
            pdf_status: "generated",
            pdf_storage_path: storagePath,
            pdf_generated_at: new Date().toISOString(),
          })
          .eq("id", inv.id);

        generatedCount++;
      } catch (err) {
        await admin
          .from("invitations")
          .update({ pdf_status: "failed" })
          .eq("id", inv.id);
        failures.push({
          guestId: g.id,
          error: err instanceof Error ? err.message : "Erreur PDF",
        });
      }
    }

    await logAudit({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: "GENERATE_PDF_INVITATIONS",
      entityType: "invitations",
      details: { generatedCount, failuresCount: failures.length },
    });

    return NextResponse.json({
      ok: true,
      generatedCount,
      failures,
    });
  } catch {
    return NextResponse.json(
      { error: "Erreur lors de la génération des PDF." },
      { status: 500 }
    );
  }
}

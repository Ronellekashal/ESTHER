import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin, logAudit } from "@/lib/auth";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";
import { whatsappSendSchema } from "@/lib/validations";
import { getPublicWeddingBundle } from "@/lib/data/wedding";
import { generateInvitationPdfBuffer } from "@/lib/pdf/invitation-template";
import {
  getWhatsAppConfigStatus,
  sendWhatsAppPdfInvitation,
} from "@/lib/whatsapp";
import { getAppBaseUrl } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const auth = await requireApiAdmin(["super_admin"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = whatsappSendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Sélection invalide." },
        { status: 400 }
      );
    }

    const waStatus = getWhatsAppConfigStatus();
    const admin = createAdminClient();
    const bundle = await getPublicWeddingBundle();
    const baseUrl = getAppBaseUrl();

    const { data: guests, error } = await admin
      .from("guests")
      .select("*, invitation:invitations(*)")
      .in("id", parsed.data.guest_ids);

    if (error || !guests) {
      return NextResponse.json(
        { error: "Impossible de charger les invités sélectionnés." },
        { status: 500 }
      );
    }

    const results: Array<{
      guestId: string;
      guestName: string;
      status: string;
      errorMessage?: string;
    }> = [];

    for (const guest of guests) {
      const inv = Array.isArray(guest.invitation)
        ? guest.invitation[0]
        : guest.invitation;

      if (!inv || inv.is_revoked) {
        results.push({
          guestId: guest.id,
          guestName: guest.full_name,
          status: "failed",
          errorMessage: "Invitation introuvable ou révoquée.",
        });
        continue;
      }

      if (!guest.whatsapp_consent) {
        await admin.from("invitation_deliveries").insert({
          invitation_id: inv.id,
          guest_id: guest.id,
          recipient_phone: guest.whatsapp_e164,
          status: "failed",
          error_code: "NO_CONSENT",
          error_message: "L'invité n'a pas donné son consentement WhatsApp.",
          sent_by: auth.admin.id,
        });
        results.push({
          guestId: guest.id,
          guestName: guest.full_name,
          status: "failed",
          errorMessage: "Consentement WhatsApp non accordé.",
        });
        continue;
      }

      if (!waStatus.configured) {
        await admin.from("invitation_deliveries").insert({
          invitation_id: inv.id,
          guest_id: guest.id,
          recipient_phone: guest.whatsapp_e164,
          status: "not_configured",
          error_code: "WHATSAPP_NOT_CONFIGURED",
          error_message: `API WhatsApp Business non configurée (${waStatus.missingVars.join(", ")}).`,
          sent_by: auth.admin.id,
        });
        results.push({
          guestId: guest.id,
          guestName: guest.full_name,
          status: "not_configured",
          errorMessage: `Variables manquantes : ${waStatus.missingVars.join(", ")}`,
        });
        continue;
      }

      // Préparer ou télécharger le PDF existant
      let pdfBuffer: Buffer | null = null;
      if (inv.pdf_storage_path) {
        const { data: blob } = await admin.storage
          .from("wedding-invitations")
          .download(inv.pdf_storage_path);
        if (blob) {
          pdfBuffer = Buffer.from(await blob.arrayBuffer());
        }
      }

      if (!pdfBuffer) {
        pdfBuffer = await generateInvitationPdfBuffer({
          settings: bundle.settings,
          events: bundle.events,
          guestName: guest.full_name,
          coupleOrFamilyName: guest.couple_or_family_name,
          allocatedSeats: guest.allocated_seats,
          personalUrl: `${baseUrl}/invite/${inv.access_token}`,
          checkinCode: inv.checkin_code,
        });

        const storagePath = `invitations/${guest.id}.pdf`;
        await admin.storage
          .from("wedding-invitations")
          .upload(storagePath, pdfBuffer, {
            contentType: "application/pdf",
            upsert: true,
          });
        await admin
          .from("invitations")
          .update({
            pdf_status: "generated",
            pdf_storage_path: storagePath,
            pdf_generated_at: new Date().toISOString(),
          })
          .eq("id", inv.id);
      }

      const safeFileName = `Invitation-${guest.full_name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}.pdf`;

      const sendRes = await sendWhatsAppPdfInvitation({
        recipientE164: guest.whatsapp_e164,
        guestName: guest.full_name,
        coupleNames: bundle.settings.couple_display_name,
        pdfBuffer,
        fileName: safeFileName,
      });

      await admin.from("invitation_deliveries").insert({
        invitation_id: inv.id,
        guest_id: guest.id,
        recipient_phone: guest.whatsapp_e164,
        status: sendRes.status,
        meta_message_id: sendRes.metaMessageId || null,
        meta_media_id: sendRes.metaMediaId || null,
        error_code: sendRes.errorCode || null,
        error_message: sendRes.errorMessage || null,
        sent_by: auth.admin.id,
        sent_at: sendRes.ok ? new Date().toISOString() : null,
      });

      results.push({
        guestId: guest.id,
        guestName: guest.full_name,
        status: sendRes.status,
        errorMessage: sendRes.errorMessage,
      });
    }

    await logAudit({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: "WHATSAPP_SEND_INVITATIONS",
      entityType: "invitation_deliveries",
      details: { total: results.length, configured: waStatus.configured },
    });

    return NextResponse.json({
      ok: true,
      whatsappConfigured: waStatus.configured,
      results,
    });
  } catch {
    return NextResponse.json(
      { error: "Erreur lors de l'envoi WhatsApp." },
      { status: 500 }
    );
  }
}

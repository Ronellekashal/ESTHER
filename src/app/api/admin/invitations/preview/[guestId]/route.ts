import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";
import { getPublicWeddingBundle } from "@/lib/data/wedding";
import { generateInvitationPdfBuffer } from "@/lib/pdf/invitation-template";
import { getAppBaseUrl } from "@/lib/utils";

import { INITIAL_LOCAL_GUESTS } from "@/lib/data/tshisola-guests";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ guestId: string }> }
) {
  const auth = await requireApiAdmin(["super_admin", "organizer"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { guestId } = await context.params;
  const download = request.nextUrl.searchParams.get("download") === "1";

  if (!isSupabaseAdminConfigured()) {
    const localGuest = INITIAL_LOCAL_GUESTS.find((g) => g.id === guestId);
    if (!localGuest) {
      return NextResponse.json({ error: "Invité introuvable." }, { status: 404 });
    }
    const bundle = await getPublicWeddingBundle();
    const personalUrl = `${getAppBaseUrl()}/invite/${localGuest.access_token}`;
    const pdfBuffer = await generateInvitationPdfBuffer({
      settings: bundle.settings,
      events: bundle.events,
      guestName: localGuest.full_name,
      coupleOrFamilyName: localGuest.couple_or_family_name,
      allocatedSeats: localGuest.allocated_seats,
      personalUrl,
      checkinCode: localGuest.checkin_code,
    });
    const safeName = localGuest.full_name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="invitation-${safeName}.pdf"`,
      },
    });
  }

  const admin = createAdminClient();
  const { data: guest } = await admin
    .from("guests")
    .select("*, invitation:invitations(*)")
    .eq("id", guestId)
    .single();

  if (!guest) {
    return NextResponse.json({ error: "Invité introuvable." }, { status: 404 });
  }

  const inv = Array.isArray(guest.invitation)
    ? guest.invitation[0]
    : guest.invitation;

  if (!inv) {
    return NextResponse.json(
      { error: "Invitation introuvable." },
      { status: 404 }
    );
  }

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
    const bundle = await getPublicWeddingBundle();
    const personalUrl = `${getAppBaseUrl()}/invite/${inv.access_token}`;
    pdfBuffer = await generateInvitationPdfBuffer({
      settings: bundle.settings,
      events: bundle.events,
      guestName: guest.full_name,
      coupleOrFamilyName: guest.couple_or_family_name,
      allocatedSeats: guest.allocated_seats,
      personalUrl,
      checkinCode: inv.checkin_code,
    });
  }

  const safeName = guest.full_name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="invitation-${safeName}.pdf"`,
    },
  });
}

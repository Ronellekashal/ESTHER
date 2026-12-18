import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { requireApiAdmin } from "@/lib/auth";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";

export async function GET() {
  const auth = await requireApiAdmin(["super_admin", "organizer"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  }

  const admin = createAdminClient();
  const { data: guests } = await admin
    .from("guests")
    .select("*, category:guest_categories(label)")
    .order("full_name");

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Invités Wedding Elegance");

  sheet.columns = [
    { header: "Nom complet", key: "full_name", width: 28 },
    { header: "Couple / Famille", key: "couple", width: 26 },
    { header: "Indicatif", key: "country_code", width: 12 },
    { header: "Numéro WhatsApp", key: "whatsapp_e164", width: 20 },
    { header: "Catégorie", key: "category", width: 20 },
    { header: "Places", key: "allocated_seats", width: 10 },
    { header: "Statut RSVP", key: "rsvp_status", width: 14 },
    { header: "Consentement WhatsApp", key: "consent", width: 20 },
  ];

  for (const g of guests || []) {
    const catObj = Array.isArray(g.category) ? g.category[0] : g.category;
    sheet.addRow({
      full_name: g.full_name,
      couple: g.couple_or_family_name || "",
      country_code: g.country_code,
      whatsapp_e164: g.whatsapp_e164,
      category: catObj?.label || "",
      allocated_seats: g.allocated_seats,
      rsvp_status: g.rsvp_status,
      consent: g.whatsapp_consent ? "Oui" : "Non",
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="invites-wedding-elegance.xlsx"',
    },
  });
}

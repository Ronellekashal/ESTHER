import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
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
    return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  }

  const admin = await createAdminOrSessionClient();
  const { data: prefs } = await admin
    .from("guest_drink_preferences")
    .select(
      "selected_at, participant:participants(full_name), guest:guests(full_name, couple_or_family_name), drink:drinks(name, category)"
    )
    .order("selected_at", { ascending: false });

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Préférences Boissons");

  sheet.columns = [
    { header: "Participant", key: "participant", width: 28 },
    { header: "Invité principal", key: "guest", width: 28 },
    { header: "Boisson choisie", key: "drink", width: 26 },
    { header: "Catégorie", key: "category", width: 16 },
    { header: "Date du choix", key: "selected_at", width: 22 },
  ];

  for (const row of prefs || []) {
    const p = Array.isArray(row.participant)
      ? row.participant[0]
      : row.participant;
    const g = Array.isArray(row.guest) ? row.guest[0] : row.guest;
    const d = Array.isArray(row.drink) ? row.drink[0] : row.drink;
    sheet.addRow({
      participant: p?.full_name || "",
      guest: g?.full_name || "",
      drink: d?.name || "",
      category: d?.category || "",
      selected_at: row.selected_at,
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="preferences-boissons.xlsx"',
    },
  });
}

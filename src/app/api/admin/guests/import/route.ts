import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { requireApiAdmin, logAudit } from "@/lib/auth";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";
import { buildWhatsappE164, isValidE164, normalizeCountryCode } from "@/lib/phone";
import { generateAccessToken, generateCheckinCode } from "@/lib/tokens";

export async function POST(request: NextRequest) {
  const auth = await requireApiAdmin(["super_admin"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Fichier Excel requis." }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);
    const sheet = workbook.worksheets[0];
    if (!sheet) {
      return NextResponse.json(
        { error: "Le classeur Excel est vide." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { data: categories } = await admin
      .from("guest_categories")
      .select("id, label");
    const catMap = new Map(
      (categories || []).map((c) => [c.label.toLowerCase(), c.id])
    );

    let imported = 0;
    let skippedDuplicates = 0;
    const errors: string[] = [];

    const rows = sheet.getRows(2, sheet.rowCount - 1) || [];
    for (const row of rows) {
      const fullName = String(row.getCell(1).value || "").trim();
      if (!fullName) continue;

      const coupleName = String(row.getCell(2).value || "").trim() || null;
      const countryCode = normalizeCountryCode(
        String(row.getCell(3).value || "+33")
      );
      const rawPhone = String(row.getCell(4).value || "").trim();
      const categoryLabel = String(row.getCell(5).value || "")
        .trim()
        .toLowerCase();
      const seats = Math.max(
        1,
        Math.min(20, Number(row.getCell(6).value) || 1)
      );

      const e164 = buildWhatsappE164(countryCode, rawPhone);
      if (!isValidE164(e164)) {
        errors.push(`Ligne ${row.number} (${fullName}) : numéro invalide.`);
        continue;
      }

      const { data: existing } = await admin
        .from("guests")
        .select("id")
        .eq("whatsapp_e164", e164)
        .maybeSingle();

      if (existing) {
        skippedDuplicates++;
        continue;
      }

      const { data: guest, error: gErr } = await admin
        .from("guests")
        .insert({
          full_name: fullName,
          couple_or_family_name: coupleName,
          country_code: countryCode,
          whatsapp_number: rawPhone.replace(/\D/g, ""),
          whatsapp_e164: e164,
          category_id: catMap.get(categoryLabel) || null,
          allocated_seats: seats,
          whatsapp_consent: true,
          created_by: auth.admin.id,
        })
        .select("id")
        .single();

      if (gErr || !guest) {
        errors.push(`Ligne ${row.number} : ${gErr?.message || "erreur"}`);
        continue;
      }

      await admin.from("invitations").insert({
        guest_id: guest.id,
        access_token: generateAccessToken(),
        checkin_code: generateCheckinCode(),
        pdf_status: "pending",
      });
      imported++;
    }

    await logAudit({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: "IMPORT_GUESTS_EXCEL",
      entityType: "guests",
      details: { imported, skippedDuplicates, errorsCount: errors.length },
    });

    return NextResponse.json({
      ok: true,
      imported,
      skippedDuplicates,
      errors,
    });
  } catch {
    return NextResponse.json(
      { error: "Impossible de lire le fichier Excel (.xlsx)." },
      { status: 400 }
    );
  }
}

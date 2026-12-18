import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";
import { verifyMetaWebhookSignature } from "@/lib/whatsapp";

export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("hub.mode");
  const token = request.nextUrl.searchParams.get("hub.verify_token");
  const challenge = request.nextUrl.searchParams.get("hub.challenge");

  const expectedToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
  if (mode === "subscribe" && expectedToken && token === expectedToken) {
    return new NextResponse(challenge || "", { status: 200 });
  }
  return NextResponse.json({ error: "Vérification refusée." }, { status: 403 });
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-hub-signature-256");

  if (!verifyMetaWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Signature invalide." }, { status: 401 });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ ok: true });
  }

  try {
    const payload = JSON.parse(rawBody) as {
      entry?: Array<{
        changes?: Array<{
          value?: {
            statuses?: Array<{
              id: string;
              status: "sent" | "delivered" | "read" | "failed";
              timestamp?: string;
              errors?: Array<{ code?: number; title?: string }>;
            }>;
          };
        }>;
      }>;
    };

    const admin = createAdminClient();
    for (const entry of payload.entry || []) {
      for (const change of entry.changes || []) {
        for (const st of change.value?.statuses || []) {
          const updateFields: Record<string, unknown> = {
            status: st.status,
          };
          const tsIso = st.timestamp
            ? new Date(Number(st.timestamp) * 1000).toISOString()
            : new Date().toISOString();

          if (st.status === "delivered") updateFields.delivered_at = tsIso;
          if (st.status === "read") updateFields.read_at = tsIso;
          if (st.status === "failed" && st.errors?.[0]) {
            updateFields.error_code = String(st.errors[0].code || "META_ERR");
            updateFields.error_message = st.errors[0].title || "Échec livraison";
          }

          await admin
            .from("invitation_deliveries")
            .update(updateFields)
            .eq("meta_message_id", st.id);
        }
      }
    }
  } catch {
    // Toujours répondre 200 à Meta pour éviter les renvois infinis sur payload malformé
  }

  return NextResponse.json({ ok: true });
}

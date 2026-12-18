import crypto from "crypto";
import { formatPhoneForWhatsAppApi } from "@/lib/phone";

export interface WhatsAppConfigStatus {
  configured: boolean;
  hasAccessToken: boolean;
  hasPhoneNumberId: boolean;
  hasBusinessAccountId: boolean;
  hasWebhookVerifyToken: boolean;
  hasAppSecret: boolean;
  apiVersion: string;
  templateName: string;
  templateLanguage: string;
  allowSessionFallback: boolean;
  missingVars: string[];
}

export function getWhatsAppConfigStatus(): WhatsAppConfigStatus {
  const hasAccessToken = Boolean(process.env.WHATSAPP_ACCESS_TOKEN?.trim());
  const hasPhoneNumberId = Boolean(process.env.WHATSAPP_PHONE_NUMBER_ID?.trim());
  const hasBusinessAccountId = Boolean(
    process.env.WHATSAPP_BUSINESS_ACCOUNT_ID?.trim()
  );
  const hasWebhookVerifyToken = Boolean(
    process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN?.trim()
  );
  const hasAppSecret = Boolean(process.env.WHATSAPP_APP_SECRET?.trim());

  const missingVars: string[] = [];
  if (!hasAccessToken) missingVars.push("WHATSAPP_ACCESS_TOKEN");
  if (!hasPhoneNumberId) missingVars.push("WHATSAPP_PHONE_NUMBER_ID");
  if (!hasWebhookVerifyToken) missingVars.push("WHATSAPP_WEBHOOK_VERIFY_TOKEN");

  return {
    configured: hasAccessToken && hasPhoneNumberId,
    hasAccessToken,
    hasPhoneNumberId,
    hasBusinessAccountId,
    hasWebhookVerifyToken,
    hasAppSecret,
    apiVersion: process.env.WHATSAPP_API_VERSION?.trim() || "v21.0",
    templateName: process.env.WHATSAPP_TEMPLATE_NAME?.trim() || "",
    templateLanguage: process.env.WHATSAPP_TEMPLATE_LANGUAGE?.trim() || "fr",
    allowSessionFallback:
      process.env.WHATSAPP_ALLOW_SESSION_FALLBACK === "true",
    missingVars,
  };
}

export function buildOfficialInvitationCaption(
  guestName: string,
  coupleNames: string
): string {
  return `💍 INVITATION OFFICIELLE

Cher(e) ${guestName},

C'est avec une immense joie que nous vous invitons à célébrer notre union.

Vous trouverez ci-joint votre invitation officielle contenant toutes les informations relatives à notre mariage civil, religieux et à notre soirée.

Nous serions honorés de partager cette journée exceptionnelle avec vous.

Avec toute notre affection,

${coupleNames} ❤️`;
}

export async function uploadPdfToWhatsAppMedia(params: {
  pdfBuffer: Buffer;
  fileName: string;
}): Promise<{ ok: true; mediaId: string } | { ok: false; error: string }> {
  const cfg = getWhatsAppConfigStatus();
  if (!cfg.configured) {
    return {
      ok: false,
      error: `API WhatsApp Business non configurée (${cfg.missingVars.join(", ")}).`,
    };
  }

  const endpoint = `https://graph.facebook.com/${cfg.apiVersion}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/media`;
  const formData = new FormData();
  const blob = new Blob([new Uint8Array(params.pdfBuffer)], {
    type: "application/pdf",
  });
  formData.append("messaging_product", "whatsapp");
  formData.append("file", blob, params.fileName);

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
    },
    body: formData,
  });

  const data = (await response.json()) as {
    id?: string;
    error?: { message?: string; code?: number };
  };

  if (!response.ok || !data.id) {
    return {
      ok: false,
      error:
        data.error?.message ||
        `Échec téléversement média WhatsApp (HTTP ${response.status}).`,
    };
  }

  return { ok: true, mediaId: data.id };
}

export async function sendWhatsAppPdfInvitation(params: {
  recipientE164: string;
  guestName: string;
  coupleNames: string;
  pdfBuffer: Buffer;
  fileName: string;
}): Promise<{
  ok: boolean;
  status: "sent" | "failed" | "not_configured";
  metaMessageId?: string;
  metaMediaId?: string;
  errorCode?: string;
  errorMessage?: string;
}> {
  const cfg = getWhatsAppConfigStatus();
  if (!cfg.configured) {
    return {
      ok: false,
      status: "not_configured",
      errorCode: "WHATSAPP_NOT_CONFIGURED",
      errorMessage: `Configuration WhatsApp Business manquante : ${cfg.missingVars.join(", ")}. Veuillez configurer l'API Meta Cloud dans vos variables d'environnement.`,
    };
  }

  const uploadRes = await uploadPdfToWhatsAppMedia({
    pdfBuffer: params.pdfBuffer,
    fileName: params.fileName,
  });

  if (!uploadRes.ok) {
    return {
      ok: false,
      status: "failed",
      errorCode: "MEDIA_UPLOAD_FAILED",
      errorMessage: uploadRes.error,
    };
  }

  const to = formatPhoneForWhatsAppApi(params.recipientE164);
  const endpoint = `https://graph.facebook.com/${cfg.apiVersion}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

  // Par défaut en prospection sortante WhatsApp Business API, Meta exige un modèle approuvé avec en-tête DOCUMENT
  const useTemplate = Boolean(cfg.templateName);

  if (!useTemplate && !cfg.allowSessionFallback) {
    return {
      ok: false,
      status: "not_configured",
      metaMediaId: uploadRes.mediaId,
      errorCode: "TEMPLATE_REQUIRED",
      errorMessage:
        "WHATSAPP_TEMPLATE_NAME n'est pas défini. Meta impose un modèle de message approuvé (avec en-tête document PDF) pour initier une conversation.",
    };
  }

  const payload = useTemplate
    ? {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "template",
        template: {
          name: cfg.templateName,
          language: { code: cfg.templateLanguage },
          components: [
            {
              type: "header",
              parameters: [
                {
                  type: "document",
                  document: {
                    id: uploadRes.mediaId,
                    filename: params.fileName,
                  },
                },
              ],
            },
            {
              type: "body",
              parameters: [
                { type: "text", text: params.guestName },
                { type: "text", text: params.coupleNames },
              ],
            },
          ],
        },
      }
    : {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "document",
        document: {
          id: uploadRes.mediaId,
          filename: params.fileName,
          caption: buildOfficialInvitationCaption(
            params.guestName,
            params.coupleNames
          ),
        },
      };

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as {
    messages?: Array<{ id: string }>;
    error?: { message?: string; code?: number };
  };

  if (!response.ok || !data.messages?.[0]?.id) {
    return {
      ok: false,
      status: "failed",
      metaMediaId: uploadRes.mediaId,
      errorCode: data.error?.code ? String(data.error.code) : `HTTP_${response.status}`,
      errorMessage:
        data.error?.message || "Erreur lors de l'envoi du message WhatsApp.",
    };
  }

  return {
    ok: true,
    status: "sent",
    metaMessageId: data.messages[0].id,
    metaMediaId: uploadRes.mediaId,
  };
}

export function verifyMetaWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const appSecret = process.env.WHATSAPP_APP_SECRET?.trim();
  if (!appSecret) return true; // Si non défini, on ne bloque pas en dev mais recommandé en prod
  if (!signatureHeader || !signatureHeader.startsWith("sha256=")) {
    return false;
  }
  const expected =
    "sha256=" +
    crypto.createHmac("sha256", appSecret).update(rawBody).digest("hex");

  const sigBuf = Buffer.from(signatureHeader);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

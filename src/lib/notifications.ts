import { formatPhoneForWhatsAppApi } from "@/lib/phone";
import { getWhatsAppConfigStatus } from "@/lib/whatsapp";

export interface CoupleNotificationResult {
  emailSent: boolean;
  whatsappSent: boolean;
}

export async function notifyCoupleOfGuestMessage(params: {
  authorName: string;
  message: string;
  emoji?: string | null;
  audioUrl?: string | null;
  photoUrl?: string | null;
}): Promise<CoupleNotificationResult> {
  let emailSent = false;
  let whatsappSent = false;

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const coupleEmail =
    process.env.COUPLE_NOTIFICATION_EMAIL?.trim() || "ronellekashal@gmail.com";
  const fromEmail =
    process.env.NOTIFICATION_FROM_EMAIL?.trim() ||
    "Wedding Elegance <onboarding@resend.dev>";

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "https://esther-kwbg.vercel.app";

  // 1. Notification par E-mail via Resend
  if (resendKey && coupleEmail) {
    try {
      const audioSection = params.audioUrl
        ? `<p><strong>🎙️ Message vocal :</strong> <a href="${params.audioUrl.startsWith("http") ? params.audioUrl : appUrl + params.audioUrl}">Écouter le message vocal</a></p>`
        : "";
      const photoSection = params.photoUrl
        ? `<p><strong>📷 Photo jointe :</strong> <a href="${params.photoUrl.startsWith("http") ? params.photoUrl : appUrl + params.photoUrl}">Voir la photo</a></p>`
        : "";

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [coupleEmail],
          subject: `💍 Nouveau message dans votre Livre d'or — ${params.authorName}`,
          html: `
            <div style="font-family: Georgia, serif; color: #420D1C; background: #FFFBF7; padding: 24px; border: 2px solid #EBC1B7; border-radius: 16px;">
              <h2 style="margin-top:0;">💍 Nouveau mot d'amour reçu !</h2>
              <p><strong>De :</strong> ${params.authorName} ${params.emoji || "❤️"}</p>
              <blockquote style="background: #fff; padding: 16px; border-left: 4px solid #8E303D; border-radius: 8px;">
                ${params.message}
              </blockquote>
              ${audioSection}
              ${photoSection}
              <p style="margin-top: 20px;">
                <a href="${appUrl}/admin/livre-dor" style="background: #420D1C; color: #F7E3B5; padding: 10px 20px; border-radius: 20px; text-decoration: none; font-weight: bold;">
                  Modérer / Répondre dans l'Admin
                </a>
              </p>
            </div>
          `,
        }),
      });
      emailSent = res.ok;
    } catch {
      emailSent = false;
    }
  }

  // 2. Notification WhatsApp directe aux mariés (si configuré)
  const waCfg = getWhatsAppConfigStatus();
  const coupleWhatsapp = process.env.COUPLE_WHATSAPP_NUMBER?.trim();
  if (waCfg.configured && coupleWhatsapp) {
    try {
      const to = formatPhoneForWhatsAppApi(coupleWhatsapp);
      const endpoint = `https://graph.facebook.com/${waCfg.apiVersion}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
      const lines = [
        `💍 *Nouveau message dans votre Livre d'or*`,
        `👤 *De :* ${params.authorName} ${params.emoji || "❤️"}`,
        `💬 ${params.message}`,
      ];
      if (params.audioUrl) {
        const fullAudio = params.audioUrl.startsWith("http")
          ? params.audioUrl
          : `${appUrl}${params.audioUrl}`;
        lines.push(`🎙️ *Écouter le vocal :* ${fullAudio}`);
      }
      lines.push(`🔗 *Voir / Approuver :* ${appUrl}/admin/livre-dor`);

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to,
          type: "text",
          text: { body: lines.join("\n\n") },
        }),
      });
      whatsappSent = res.ok;
    } catch {
      whatsappSent = false;
    }
  }

  return { emailSent, whatsappSent };
}

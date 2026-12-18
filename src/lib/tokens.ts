import crypto from "crypto";

/**
 * Génère un jeton d'accès invité sécurisé (URL-safe, 32 octets aléatoires).
 */
export function generateAccessToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

/**
 * Génère un code de contrôle d'entrée distinct du jeton d'accès au site.
 */
export function generateCheckinCode(): string {
  const raw = crypto.randomBytes(12).toString("hex").toUpperCase();
  return `WE-CHK-${raw.slice(0, 6)}-${raw.slice(6, 12)}`;
}

/**
 * Hache une adresse IP pour les statistiques de téléchargement sans stocker d'IP en clair.
 */
export function hashIpAddress(ip: string): string {
  const secret = process.env.APP_SECURITY_SECRET || "wedding-elegance-ip-salt";
  return crypto.createHmac("sha256", secret).update(ip).digest("hex").slice(0, 32);
}

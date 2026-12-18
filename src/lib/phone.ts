/**
 * Normalisation et validation des numéros WhatsApp au format E.164.
 */
export function normalizeCountryCode(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "+33";
  return `+${digits}`;
}

export function normalizeLocalNumber(raw: string): string {
  // Retire espaces, tirets, parenthèses et le zéro initial si présent avec indicatif
  const digits = raw.replace(/\D/g, "");
  return digits.replace(/^0+/, "");
}

export function buildWhatsappE164(
  countryCode: string,
  phoneNumber: string
): string {
  const cleanCode = normalizeCountryCode(countryCode);
  const rawDigits = phoneNumber.replace(/\D/g, "");

  // Si l'utilisateur a déjà saisi un numéro international commençant par l'indicatif sans +
  const codeDigits = cleanCode.slice(1);
  if (phoneNumber.trim().startsWith("+")) {
    return `+${rawDigits}`;
  }
  if (rawDigits.startsWith(codeDigits) && rawDigits.length >= codeDigits.length + 7) {
    return `+${rawDigits}`;
  }

  const local = normalizeLocalNumber(phoneNumber);
  return `${cleanCode}${local}`;
}

export function formatPhoneForWhatsAppApi(e164: string): string {
  // Meta Cloud API attend les chiffres sans le '+' initial
  return e164.replace(/\D/g, "");
}

export function isValidE164(e164: string): boolean {
  return /^\+[1-9]\d{6,14}$/.test(e164);
}

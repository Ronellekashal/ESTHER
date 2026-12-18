import { describe, it, expect } from "vitest";
import {
  buildWhatsappE164,
  formatPhoneForWhatsAppApi,
  isValidE164,
  normalizeCountryCode,
} from "@/lib/phone";
import { generateAccessToken, generateCheckinCode } from "@/lib/tokens";
import { generateWeddingIcsContent } from "@/lib/ics";
import { buildGoogleMapsUrl } from "@/lib/google-maps";
import {
  FALLBACK_EVENTS,
  FALLBACK_WEDDING_SETTINGS,
} from "@/lib/data/wedding";
import { guestSchema, rsvpSubmissionSchema } from "@/lib/validations";
import { buildOfficialInvitationCaption } from "@/lib/whatsapp";

describe("Normalisation et validation des numéros WhatsApp", () => {
  it("normalise un indicatif et un numéro local français en E.164", () => {
    expect(normalizeCountryCode("33")).toBe("+33");
    expect(buildWhatsappE164("+33", "06 12 34 56 78")).toBe("+33612345678");
    expect(isValidE164("+33612345678")).toBe(true);
    expect(formatPhoneForWhatsAppApi("+33612345678")).toBe("33612345678");
  });

  it("gère un numéro déjà au format international", () => {
    expect(buildWhatsappE164("+225", "+2250708091011")).toBe("+2250708091011");
  });
});

describe("Jetons de sécurité et codes QR", () => {
  it("génère des jetons uniques et distincts pour l'accès et le contrôle", () => {
    const t1 = generateAccessToken();
    const t2 = generateAccessToken();
    const c1 = generateCheckinCode();
    expect(t1).not.toBe(t2);
    expect(t1.length).toBeGreaterThanOrEqual(24);
    expect(c1).toMatch(/^WE-CHK-[A-Z0-9]{6}-[A-Z0-9]{6}$/);
  });
});

describe("Générateur de calendrier ICS", () => {
  it("génère un fichier ICS contenant les trois cérémonies", () => {
    const ics = generateWeddingIcsContent(
      FALLBACK_WEDDING_SETTINGS,
     La Shekinah Events
    );
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(icwww.google.com/maps/place/La+Shekinah+Events/@-11.6411655,27.4236645,17z
    expect(ics).toContain("Mariage Religieux");
    expect(ics).toContain("Soirée de Mariage");
    expect(ics).toContain("END:VCALENDAR");
  });
});

describe("Liens Google Maps", () => {
  it("convertit les anciens liens de recherche au format Maps officiel", () => {
    const url = buildGoogleMapsUrl(FALLBACK_EVENTS[0]);

    expect(url).toContain("https://www.google.com/maps/place/La+Shekinah+Events/");
    expect(url).toContain("-11.6411655");
  });

  it("reconstruit le lien depuis l'adresse si celui enregistré est invalide", () => {
    const event = { ...FALLBACK_EVENTS[0], google_maps_url: "not a URL" };
    const url = buildGoogleMapsUrl(event);

    expect(new URL(url!).searchParams.get("query")).toContain(event.address);
  });

  it("ne traite pas la page d'accueil Google comme un lien Maps", () => {
    const event = {
      ...FALLBACK_EVENTS[0],
      google_maps_url: "https://www.google.com/",
    };
    const url = buildGoogleMapsUrl(event);

    expect(new URL(url!).pathname).toBe("/maps/search/");
  });

  it("préserve les liens Google Maps personnalisés valides", () => {
    const customUrl = "https://maps.app.goo.gl/example";
    const event = { ...FALLBACK_EVENTS[0], google_maps_url: customUrl };

    expect(buildGoogleMapsUrl(event)).toBe(customUrl);
  });
});

describe("Validation Zod", () => {
  it("valide un invité correct", () => {
    const res = guestSchema.safeParse({
      full_name: "Jean Dupont",
      country_code: "+33",
      whatsapp_number: "0612345678",
      allocated_seats: 2,
    });
    expect(res.success).toBe(true);
  });

  it("rejette un RSVP avec plus de 20 participants", () => {
    const res = rsvpSubmissionSchema.safeParse({
      access_token: "token_valide_123456",
      attending: true,
      participant_names: Array.from({ length: 25 }, (_, i) => `Invité ${i}`),
    });
    expect(res.success).toBe(false);
  });
});

describe("Message officiel WhatsApp", () => {
  it("contient le nom de l'invité et les prénoms des mariés", () => {
    const msg = buildOfficialInvitationCaption("Claire Martin", "Hervé & Claire");
    expect(msg).toContain("💍 INVITATION OFFICIELLE");
    expect(msg).toContain("Cher(e) Claire Martin");
    expect(msg).toContain("Hervé & Claire ❤️");
  });
});

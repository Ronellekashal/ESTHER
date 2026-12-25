import { z } from "zod";

export const guestSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Le nom de l'invité doit contenir au moins 2 caractères.")
    .max(120, "Le nom est trop long."),
  couple_or_family_name: z
    .string()
    .trim()
    .max(150, "Le nom du couple ou de la famille est trop long.")
    .optional()
    .nullable(),
  country_code: z
    .string()
    .trim()
    .regex(/^\+?\d{1,4}$/, "Indicatif international invalide (ex. +33).")
    .default("+33"),
  whatsapp_number: z
    .string()
    .trim()
    .min(6, "Le numéro WhatsApp est requis.")
    .max(20, "Numéro WhatsApp invalide."),
  category_id: z.string().uuid("Catégorie invalide.").optional().nullable(),
  allocated_seats: z.coerce
    .number()
    .int("Le nombre de places doit être entier.")
    .min(1, "Minimum 1 place.")
    .max(20, "Maximum 20 places par invitation."),
  rsvp_status: z.enum(["pending", "confirmed", "declined"]).default("pending"),
  whatsapp_consent: z.boolean().default(true),
  notes: z.string().trim().max(500).optional().nullable(),
});

export const rsvpSubmissionSchema = z.object({
  access_token: z.string().min(10, "Jeton d'invitation invalide."),
  attending: z.boolean(),
  participant_names: z
    .array(z.string().trim().min(1, "Veuillez saisir le nom du participant.").max(120))
    .max(20)
    .default([]),
  dietary_notes: z.string().trim().max(500).optional().nullable(),
  message: z.string().trim().max(1000).optional().nullable(),
});

export const drinkPreferenceSchema = z.object({
  access_token: z.string().min(10, "Jeton d'invitation invalide."),
  selections: z
    .array(
      z.object({
        participant_id: z.string().uuid("Participant invalide."),
        drink_id: z.string().uuid("Boisson invalide."),
      })
    )
    .min(1, "Veuillez sélectionner au moins une boisson."),
});

export const guestMessageSchema = z.object({
  access_token: z.string().optional().nullable(),
  author_name: z
    .string()
    .trim()
    .min(2, "Veuillez saisir votre nom.")
    .max(100, "Nom trop long."),
  message: z
    .string()
    .trim()
    .max(1500, "Votre message ne peut pas dépasser 1500 caractères.")
    .optional()
    .default(""),
  emoji: z.string().trim().max(16).optional().default("❤️"),
  photo_url: z.string().optional().nullable(),
  photo_storage_path: z.string().optional().nullable(),
  audio_url: z.string().optional().nullable(),
});

export const weddingSettingsSchema = z.object({
  groom_first_name: z.string().trim().min(1, "Prénom du marié requis.").max(80),
  bride_first_name: z.string().trim().min(1, "Prénom de la mariée requis.").max(80),
  slogan: z.string().trim().min(3).max(200),
  hero_title: z.string().trim().min(2).max(120),
  wedding_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide."),
  wedding_datetime: z.string().min(10),
  rsvp_deadline: z.string().min(10),
  hero_image_url: z.string().trim().optional().nullable(),
  invitation_quote: z.string().trim().min(3).max(300),
  invitation_message: z.string().trim().min(10).max(1500),
  dress_code_evening: z.string().trim().min(3).max(200),
  contact_email: z.string().email().optional().nullable().or(z.literal("")),
  contact_phone: z.string().trim().max(40).optional().nullable(),
});

export const weddingEventSchema = z.object({
  event_type: z.enum(["civil", "religious", "evening"]),
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(160).optional().nullable(),
  description: z.string().trim().max(1000).optional().nullable(),
  event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  start_time: z.string().min(4),
  end_time: z.string().optional().nullable(),
  venue_name: z.string().trim().min(2).max(160),
  address: z.string().trim().min(4).max(240),
  city: z.string().trim().max(100).optional().nullable(),
  google_maps_url: z.string().trim().optional().nullable(),
  theme_name: z.string().trim().max(200).optional().nullable(),
  dress_code: z.string().trim().max(240).optional().nullable(),
});

export const loveStorySchema = z.object({
  id: z.string().uuid().optional(),
  step_key: z.string().trim().min(2).max(80),
  title: z.string().trim().min(2).max(140),
  date_label: z.string().trim().min(2).max(80),
  story_date: z.string().optional().nullable(),
  description: z.string().trim().min(5).max(2000),
  location: z.string().trim().max(140).optional().nullable(),
  image_url: z.string().trim().optional().nullable(),
  display_order: z.coerce.number().int().min(1).max(50).default(1),
  is_published: z.boolean().default(true),
});

export const drinkSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Nom de boisson requis.").max(100),
  category: z.enum([
    "Soft",
    "Jus",
    "Eau",
    "Vin",
    "Bière",
    "Champagne",
    "Cocktail",
    "Autre",
  ]),
  description: z.string().trim().max(300).optional().nullable(),
  image_url: z.string().trim().optional().nullable(),
  is_alcoholic: z.boolean().default(false),
  is_available: z.boolean().default(true),
  display_order: z.coerce.number().int().min(1).max(100).default(1),
});

export const qrCheckinSchema = z.object({
  checkin_code: z.string().trim().min(5, "Code QR invalide."),
  seats_entering: z.coerce.number().int().min(1).max(20).default(1),
  notes: z.string().trim().max(300).optional().nullable(),
});

export const whatsappSendSchema = z.object({
  guest_ids: z.array(z.string().uuid()).min(1, "Sélectionnez au moins un invité."),
});

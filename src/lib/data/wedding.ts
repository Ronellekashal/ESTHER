import {
  createAdminClient,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type {
  Drink,
  Guest,
  GuestMessage,
  Invitation,
  LoveStoryStep,
  MediaAlbum,
  MediaFile,
  Participant,
  RsvpRecord,
  WeddingEvent,
  WeddingSettings,
} from "@/types/database";

export const FALLBACK_WEDDING_SETTINGS: WeddingSettings = {
  id: "00000000-0000-0000-0000-000000000001",
  groom_first_name: "Hervé",
  bride_first_name: "Esther",
  couple_display_name: "Hervé & Esther",
  slogan: "Deux cœurs, une histoire, une éternité.",
  hero_title: "NOUS NOUS MARIONS !",
  wedding_date: "2027-02-19",
  wedding_datetime: "2027-02-19T09:00:00+02:00",
  rsvp_deadline: "2027-06-15T23:59:59+02:00",
  hero_image_url: "/images/couple/home-couple.jpg",
  invitation_quote:
    "Aimer, ce n'est pas se regarder l'un l'autre, c'est regarder ensemble dans la même direction.",
  invitation_message:
    "C'est avec une immense émotion et le cœur rempli de gratitude que nous vous invitons à célébrer l'union de nos deux vies. Votre présence, vos prières et votre joie à nos côtés feront de ces instants précieux des souvenirs gravés pour l'éternité.",
  dress_code_evening: "BLACK ELEGANCE — Tenue noire uniquement",
  contact_email: "contact@wedding-elegance.fr",
  contact_phone: null,
  updated_at: new Date().toISOString(),
};

export const FALLBACK_EVENTS: WeddingEvent[] = [
  {
    id: "civil-default",
    event_type: "civil",
    title: "Mariage Civil",
    subtitle: "L'union officielle devant la République",
    description:
      "Nous échangerons nos consentements officiels dans une atmosphère florale, douce et romantique.",
    event_date: "2027-02-19",
    start_time: "09:00:00",
    end_time: "14:00:00",
    venue_name: "La Shekinah Events",
    address:
      "Quartier Golf Météo, avenue La Katangaise, commune Annexe, Lubumbashi",
    city: "Lubumbashi",
    google_maps_url:
      "https://www.google.com/maps/place/La+Shekinah+Events/@-11.6411655,27.4236645,17z",
    theme_name: "Floral Romantique (Burgundy, Dusty Rose, Baby Pink, Olive Green, Ivory)",
    dress_code: "Tenue de cérémonie élégante, touches florales ou pastel",
    display_order: 1,
    updated_at: new Date().toISOString(),
  },
  {
    id: "religious-default",
    event_type: "religious",
    title: "Mariage Religieux",
    subtitle: "La bénédiction de notre amour",
    description:
      "Un moment de grâce, de recueillement et de partage entourés de nos familles et proches.",
    event_date: "2027-02-20",
    start_time: "12:00:00",
    end_time: "16:15:00",
    venue_name: "Église Chapelle de Vainqueure",
    address: "Avenue Kiwele, commune de la Rwashi, Lubumbashi",
    city: "Lubumbashi",
    google_maps_url:
      "https://maps.google.com/?q=Eglise+Chapelle+de+Vainqueure+Avenue+Kiwele+Rwashi+Lubumbashi",
    theme_name: "Sobre, raffiné et solennel",
    dress_code: "Tenue de cérémonie habillée et respectueuse du lieu",
    display_order: 2,
    updated_at: new Date().toISOString(),
  },
  {
    id: "evening-default",
    event_type: "evening",
    title: "Soirée de Mariage & Réception",
    subtitle: "BLACK ELEGANCE",
    description:
      "Réception festive, dîner et moments de partage pour célébrer notre union.",
    event_date: "2027-02-20",
    start_time: "20:00:00",
    end_time: "23:00:00",
    venue_name: "La Shekinah Events",
    address:
      "Quartier Golf Météo, avenue La Katangaise, commune Annexe, Lubumbashi",
    city: "Lubumbashi",
    google_maps_url:
      "https://www.google.com/maps/place/La+Shekinah+Events/@-11.6411655,27.4236645,17z",
    theme_name: "BLACK ELEGANCE — Noir uniquement",
    dress_code: "Tenue noire uniquement",
    display_order: 3,
    updated_at: new Date().toISOString(),
  },
];

export const FALLBACK_LOVE_STORY: LoveStoryStep[] = [
  {
    id: "step-1",
    step_key: "premiere-rencontre",
    title: "Notre rencontre à l’ESI",
    date_label: "Date à préciser",
    story_date: null,
    description:
      "C’est à Lubumbashi, à la Faculté ESI de l’Université de Lubumbashi, que nos chemins se sont croisés. Cette rencontre a marqué le début de notre belle histoire.",
    location: "Faculté ESI, Université de Lubumbashi — Lubumbashi",
    image_url: "/images/couple/story-2.jpg",
    display_order: 1,
    is_published: true,
  },
  {
    id: "step-2",
    step_key: "premier-rendez-vous",
    title: "Notre premier rendez-vous",
    date_label: "Premier regard, premier échange",
    story_date: "2022-05-03",
    description:
      "Autour d'un simple échange, nos cœurs se sont reconnus sans même avoir besoin de grands discours. Dès ce premier rendez-vous, nous savions que notre plus belle histoire venait de commencer.",
    location: "Lubumbashi",
    image_url: "/images/couple/premier-rdv.jpg",
    display_order: 2,
    is_published: true,
  },
  {
    id: "step-3",
    step_key: "meilleurs-souvenirs",
    title: "Nos meilleurs souvenirs",
    date_label: "2022 — 2025",
    story_date: "2024-08-18",
    description:
      "Des voyages inoubliables, des fous rires quotidiens, des projets construits main dans la main et mille petits bonheurs partagés.",
    location: "Côte d'Azur & Rome",
    image_url: "/images/couple/story-4.jpg",
    display_order: 3,
    is_published: true,
  },
  {
    id: "step-4",
    step_key: "demande-mariage",
    title: "Notre demande en mariage",
    date_label: "Décembre 2025",
    story_date: "2025-12-20",
    description:
      "Sous les lumières hivernales face à un panorama féerique, une question murmurée avec émotion et un « Oui ! » prononcé les larmes aux yeux.",
    location: "Annecy",
    image_url: "/images/couple/demande-mariage.jpg",
    display_order: 4,
    is_published: true,
  },
  {
    id: "step-5",
    step_key: "fiancailles",
    title: "Nos fiançailles",
    date_label: "Printemps 2026",
    story_date: "2026-04-11",
    description:
      "L'officialisation de notre promesse entourés de nos deux familles réunies dans la joie, la prière et la gratitude.",
    location: "Paris",
    image_url:
      "/api/couple-photos?file=INITIAL%2FWhatsApp%20Image%202026-12-02%20at%2011.40.27.jpeg",
    display_order: 5,
    is_published: true,
  },
  {
    id: "step-6",
    step_key: "dot",
    title: "Notre cérémonie de dot",
    date_label: "Date à préciser",
    story_date: null,
    description:
      "Un moment de partage avec nos familles autour de la dot, selon nos traditions.",
    location: null,
    image_url: "/images/couple/dot-1.jpg",
    display_order: 6,
    is_published: true,
  },
  {
    id: "step-7",
    step_key: "grand-jour",
    title: "Notre grand jour",
    date_label: "19–20 février 2027",
    story_date: "2027-02-19",
    description:
      "Le jour où nos deux cœurs s'uniront pour l'éternité devant la loi, devant Dieu et devant tous ceux que nous aimons.",
    location: "Paris, France",
    image_url: "/images/couple/story-3.jpg",
    display_order: 7,
    is_published: true,
  },
];

export const FALLBACK_DRINKS: Drink[] = [
  {
    id: "cocktail-mojito-classic",
    name: "Mojito Classic",
    category: "Cocktail",
    description: "Rhum blanc, lime, menthe, Sprite.",
    image_url: null,
    is_alcoholic: true,
    is_available: true,
    display_order: 1,
  },
  {
    id: "cocktail-mojito-fraise",
    name: "Mojito Fraise",
    category: "Cocktail",
    description: "Rhum blanc, fraise, citron, Sprite.",
    image_url: null,
    is_alcoholic: true,
    is_available: true,
    display_order: 2,
  },
  {
    id: "cocktail-pina-colada",
    name: "Pina Colada",
    category: "Cocktail",
    description: "Rhum blanc, rhum ambré, lait de coco, jus d'ananas.",
    image_url: null,
    is_alcoholic: true,
    is_available: true,
    display_order: 3,
  },
  {
    id: "cocktail-sex-on-the-beach",
    name: "Sex On The Beach",
    category: "Cocktail",
    description: "Vodka, liqueur de pêche, jus d'orange, jus de cranberry.",
    image_url: null,
    is_alcoholic: true,
    is_available: true,
    display_order: 4,
  },
  {
    id: "cocktail-long-island",
    name: "Long Island Ice Tea",
    category: "Cocktail",
    description: "Tequila, gin, vodka, rhum, Coca.",
    image_url: null,
    is_alcoholic: true,
    is_available: true,
    display_order: 5,
  },
  {
    id: "cocktail-malibu-sunset",
    name: "Malibu Sunset",
    category: "Cocktail",
    description: "Malibu, jus d'ananas, jus d'orange, grenadine.",
    image_url: null,
    is_alcoholic: true,
    is_available: true,
    display_order: 6,
  },
  {
    id: "cocktail-blue-lagoon",
    name: "Blue Lagoon",
    category: "Cocktail",
    description: "Vodka, Blue Curaçao, lime, Sprite.",
    image_url: null,
    is_alcoholic: true,
    is_available: true,
    display_order: 7,
  },
  {
    id: "cocktail-first-lady",
    name: "First Lady",
    category: "Cocktail",
    description:
      "Sirop de cerise, jus de cranberry, jus d'ananas, sirop de grenadine, rhum blanc.",
    image_url: null,
    is_alcoholic: true,
    is_available: true,
    display_order: 8,
  },
];

export const FALLBACK_APPROVED_MESSAGES: GuestMessage[] = [
  {
    id: "message-demo-1",
    guest_id: null,
    author_name: "La famille Martin",
    message:
      "Que cette nouvelle vie soit remplie d'amour, de rires et de magnifiques souvenirs.",
    emoji: "🥂",
    photo_url: null,
    photo_storage_path: null,
    status: "approved",
    couple_reply: "Merci du fond du cœur pour vos mots si précieux.",
    replied_at: null,
    created_at: "2026-11-20T18:30:00+01:00",
  },
  {
    id: "message-demo-2",
    guest_id: null,
    author_name: "Vos amis",
    message:
      "Deux cœurs qui se choisissent : nous serons à vos côtés pour célébrer cette belle aventure.",
    emoji: "❤️",
    photo_url: null,
    photo_storage_path: null,
    status: "approved",
    couple_reply: null,
    replied_at: null,
    created_at: "2026-11-18T20:15:00+01:00",
  },
];

export const FALLBACK_MEDIA_FILES: MediaFile[] = [
  {
    id: "media-demo-1",
    album_id: null,
    file_name: "story-2.jpg",
    title: "Notre plus beau jour",
    media_type: "photo",
    category: "meilleurs-souvenirs",
    storage_provider: "supabase",
    storage_bucket: "wedding-media",
    storage_path: "/images/couple/story-2.jpg",
    public_url: "/images/couple/story-2.jpg",
    thumbnail_url: "/images/couple/story-2.jpg",
    mime_type: "image/jpeg",
    file_size_bytes: 0,
    duration_seconds: null,
    width: null,
    height: null,
    allow_download: true,
    is_visible: true,
    published_at: "2026-11-20T12:00:00+01:00",
  },
  {
    id: "media-demo-2",
    album_id: null,
    file_name: "story-3.jpg",
    title: "Notre rencontre",
    media_type: "photo",
    category: "notre-histoire",
    storage_provider: "supabase",
    storage_bucket: "wedding-media",
    storage_path: "/images/couple/story-3.jpg",
    public_url: "/images/couple/story-3.jpg",
    thumbnail_url: "/images/couple/story-3.jpg",
    mime_type: "image/jpeg",
    file_size_bytes: 0,
    duration_seconds: null,
    width: null,
    height: null,
    allow_download: true,
    is_visible: true,
    published_at: "2026-11-19T12:00:00+01:00",
  },
  {
    id: "media-demo-3",
    album_id: null,
    file_name: "story-4.jpg",
    title: "Les meilleurs souvenirs",
    media_type: "photo",
    category: "meilleurs-souvenirs",
    storage_provider: "supabase",
    storage_bucket: "wedding-media",
    storage_path: "/images/couple/story-4.jpg",
    public_url: "/images/couple/story-4.jpg",
    thumbnail_url: "/images/couple/story-4.jpg",
    mime_type: "image/jpeg",
    file_size_bytes: 0,
    duration_seconds: null,
    width: null,
    height: null,
    allow_download: true,
    is_visible: true,
    published_at: "2026-11-18T12:00:00+01:00",
  },
  {
    id: "media-demo-4",
    album_id: null,
    file_name: "story-5.jpg",
    title: "Un moment à deux",
    media_type: "photo",
    category: "meilleurs-souvenirs",
    storage_provider: "supabase",
    storage_bucket: "wedding-media",
    storage_path: "/images/couple/story-5.jpg",
    public_url: "/images/couple/story-5.jpg",
    thumbnail_url: "/images/couple/story-5.jpg",
    mime_type: "image/jpeg",
    file_size_bytes: 0,
    duration_seconds: null,
    width: null,
    height: null,
    allow_download: true,
    is_visible: true,
    published_at: "2026-11-17T12:00:00+01:00",
  },
  {
    id: "media-demo-5",
    album_id: null,
    file_name: "story-6.jpg",
    title: "Un souvenir complice",
    media_type: "photo",
    category: "meilleurs-souvenirs",
    storage_provider: "supabase",
    storage_bucket: "wedding-media",
    storage_path: "/images/couple/story-6.jpg",
    public_url: "/images/couple/story-6.jpg",
    thumbnail_url: "/images/couple/story-6.jpg",
    mime_type: "image/jpeg",
    file_size_bytes: 0,
    duration_seconds: null,
    width: null,
    height: null,
    allow_download: true,
    is_visible: true,
    published_at: "2026-11-16T12:00:00+01:00",
  },
  {
    id: "media-demo-6",
    album_id: null,
    file_name: "evening-red-dress.jpeg",
    title: "Notre soirée en tenue élégante",
    media_type: "photo",
    category: "meilleurs-souvenirs",
    storage_provider: "supabase",
    storage_bucket: "wedding-media",
    storage_path: "/images/couple/evening-red-dress.jpeg",
    public_url: "/images/couple/evening-red-dress.jpeg",
    thumbnail_url: "/images/couple/evening-red-dress.jpeg",
    mime_type: "image/jpeg",
    file_size_bytes: 0,
    duration_seconds: null,
    width: null,
    height: null,
    allow_download: true,
    is_visible: true,
    published_at: "2026-11-17T12:00:00+01:00",
  },
  {
    id: "media-demo-7",
    album_id: null,
    file_name: "couple-black-white.jpeg",
    title: "Un souvenir de nous deux",
    media_type: "photo",
    category: "meilleurs-souvenirs",
    storage_provider: "supabase",
    storage_bucket: "wedding-media",
    storage_path: "/images/couple/couple-black-white.jpeg",
    public_url: "/images/couple/couple-black-white.jpeg",
    thumbnail_url: "/images/couple/couple-black-white.jpeg",
    mime_type: "image/jpeg",
    file_size_bytes: 0,
    duration_seconds: null,
    width: null,
    height: null,
    allow_download: true,
    is_visible: true,
    published_at: "2026-11-16T12:00:00+01:00",
  },
];

function includeFallbackCouplePhotos(mediaFiles: MediaFile[] | null): MediaFile[] {
  const existingUrls = new Set(
    (mediaFiles || []).flatMap((file) => (file.public_url ? [file.public_url] : []))
  );
  return [
    ...(mediaFiles || []),
    ...FALLBACK_MEDIA_FILES.filter(
      (file) => !file.public_url || !existingUrls.has(file.public_url)
    ),
  ];
}

export async function getPublicWeddingBundle() {
  if (!isSupabaseConfigured() || !isSupabaseAdminConfigured()) {
    return {
      dbConnected: false,
      settings: FALLBACK_WEDDING_SETTINGS,
      events: FALLBACK_EVENTS,
      loveStory: FALLBACK_LOVE_STORY,
      drinks: FALLBACK_DRINKS,
      approvedMessages: FALLBACK_APPROVED_MESSAGES,
      albums: [] as MediaAlbum[],
      mediaFiles: FALLBACK_MEDIA_FILES,
    };
  }

  try {
    const admin = createAdminClient();
    const [
      settingsRes,
      eventsRes,
      storyRes,
      drinksRes,
      messagesRes,
      albumsRes,
      mediaRes,
    ] = await Promise.all([
      admin.from("wedding_settings").select("*").limit(1).maybeSingle(),
      admin.from("events").select("*").order("display_order", { ascending: true }),
      admin
        .from("love_story")
        .select("*")
        .eq("is_published", true)
        .order("display_order", { ascending: true }),
      admin
        .from("drinks")
        .select("*")
        .eq("is_available", true)
        .order("display_order", { ascending: true }),
      admin
        .from("guest_messages")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false }),
      admin
        .from("media_albums")
        .select("*")
        .eq("is_visible", true)
        .order("display_order", { ascending: true }),
      admin
        .from("media_files")
        .select("*")
        .eq("is_visible", true)
        .order("published_at", { ascending: false }),
    ]);

    return {
      dbConnected: true,
      settings:
        (settingsRes.data as WeddingSettings | null) || FALLBACK_WEDDING_SETTINGS,
      events:
        eventsRes.data && eventsRes.data.length > 0
          ? (eventsRes.data as WeddingEvent[])
          : FALLBACK_EVENTS,
      loveStory:
        storyRes.data && storyRes.data.length > 0
          ? (storyRes.data as LoveStoryStep[])
          : FALLBACK_LOVE_STORY,
      drinks:
        drinksRes.data && drinksRes.data.length > 0
          ? (drinksRes.data as Drink[])
          : FALLBACK_DRINKS,
      approvedMessages:
        messagesRes.data && messagesRes.data.length > 0
          ? (messagesRes.data as GuestMessage[])
          : FALLBACK_APPROVED_MESSAGES,
      albums: (albumsRes.data as MediaAlbum[] | null) || [],
      mediaFiles: includeFallbackCouplePhotos(
        (mediaRes.data as MediaFile[] | null) || []
      ),
    };
  } catch {
    return {
      dbConnected: false,
      settings: FALLBACK_WEDDING_SETTINGS,
      events: FALLBACK_EVENTS,
      loveStory: FALLBACK_LOVE_STORY,
      drinks: FALLBACK_DRINKS,
      approvedMessages: FALLBACK_APPROVED_MESSAGES,
      albums: [] as MediaAlbum[],
      mediaFiles: FALLBACK_MEDIA_FILES,
    };
  }
}

export interface GuestPortalBundle {
  invitation: Invitation;
  guest: Guest;
  rsvp: RsvpRecord | null;
  participants: Participant[];
  drinkPreferences: Array<{ participant_id: string; drink_id: string }>;
}

import { INITIAL_LOCAL_GUESTS } from "@/lib/data/tshisola-guests";

export async function getGuestBundleByToken(
  accessToken: string
): Promise<GuestPortalBundle | null> {
  if (!accessToken) return null;

  if (!isSupabaseAdminConfigured()) {
    const local = INITIAL_LOCAL_GUESTS.find(
      (g) => g.access_token === accessToken
    );
    if (!local) return null;
    return {
      invitation: {
        id: `inv-${local.id}`,
        guest_id: local.id,
        access_token: local.access_token,
        checkin_code: local.checkin_code,
        pdf_status: "generated",
        pdf_storage_path: null,
        pdf_generated_at: new Date().toISOString(),
        is_revoked: false,
        revoked_at: null,
        last_accessed_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      guest: {
        id: local.id,
        full_name: local.full_name,
        couple_or_family_name: local.couple_or_family_name,
        country_code: local.country_code,
        whatsapp_number: local.whatsapp_number,
        whatsapp_e164: local.whatsapp_e164,
        category_id: null,
        allocated_seats: local.allocated_seats,
        rsvp_status: local.rsvp_status,
        whatsapp_consent: local.whatsapp_consent,
        notes: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      rsvp: null,
      participants: [],
      drinkPreferences: [],
    };
  }

  const admin = createAdminClient();
  const { data: inv, error: invErr } = await admin
    .from("invitations")
    .select("*")
    .eq("access_token", accessToken)
    .single();

  if (invErr || !inv || inv.is_revoked) return null;

  const [guestRes, rsvpRes, participantsRes, prefsRes] = await Promise.all([
    admin.from("guests").select("*").eq("id", inv.guest_id).single(),
    admin.from("rsvp").select("*").eq("guest_id", inv.guest_id).maybeSingle(),
    admin
      .from("participants")
      .select("*")
      .eq("guest_id", inv.guest_id)
      .order("is_primary", { ascending: false }),
    admin
      .from("guest_drink_preferences")
      .select("participant_id, drink_id")
      .eq("guest_id", inv.guest_id),
  ]);

  if (guestRes.error || !guestRes.data) return null;

  // Enregistrer la date du dernier accès invité
  await admin
    .from("invitations")
    .update({ last_accessed_at: new Date().toISOString() })
    .eq("id", inv.id);

  return {
    invitation: inv as Invitation,
    guest: guestRes.data as Guest,
    rsvp: (rsvpRes.data as RsvpRecord | null) || null,
    participants: (participantsRes.data as Participant[] | null) || [],
    drinkPreferences:
      (prefsRes.data as Array<{ participant_id: string; drink_id: string }> | null) ||
      [],
  };
}

export type AdminRole = "super_admin" | "organizer";
export type EventType = "civil" | "religious" | "evening";
export type RsvpStatus = "pending" | "confirmed" | "declined";
export type PdfStatus = "pending" | "generated" | "failed";
export type DeliveryStatus =
  | "queued"
  | "sent"
  | "delivered"
  | "read"
  | "failed"
  | "not_configured";
export type MessageStatus = "pending" | "approved" | "rejected";
export type MediaType = "photo" | "video";
export type MediaCategory =
  | "notre-histoire"
  | "fiancailles"
  | "preparatifs"
  | "mariage-civil"
  | "mariage-religieux"
  | "soiree"
  | "meilleurs-souvenirs";
export type StorageProvider =
  | "supabase"
  | "external_stream"
  | "cloudflare_stream"
  | "mux";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WeddingSettings {
  id: string;
  groom_first_name: string;
  bride_first_name: string;
  couple_display_name: string;
  slogan: string;
  hero_title: string;
  wedding_date: string;
  wedding_datetime: string;
  rsvp_deadline: string;
  hero_image_url: string | null;
  invitation_quote: string;
  invitation_message: string;
  dress_code_evening: string;
  contact_email: string | null;
  contact_phone: string | null;
  updated_at: string;
}

export interface WeddingEvent {
  id: string;
  event_type: EventType;
  title: string;
  subtitle: string | null;
  description: string | null;
  event_date: string;
  start_time: string;
  end_time: string | null;
  venue_name: string;
  address: string;
  city: string | null;
  google_maps_url: string | null;
  theme_name: string | null;
  dress_code: string | null;
  display_order: number;
  updated_at: string;
}

export interface GuestCategory {
  id: string;
  slug: string;
  label: string;
  display_order: number;
}

export interface Guest {
  id: string;
  full_name: string;
  couple_or_family_name: string | null;
  country_code: string;
  whatsapp_number: string;
  whatsapp_e164: string;
  category_id: string | null;
  category?: GuestCategory | null;
  allocated_seats: number;
  rsvp_status: RsvpStatus;
  whatsapp_consent: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Invitation {
  id: string;
  guest_id: string;
  access_token: string;
  checkin_code: string;
  pdf_status: PdfStatus;
  pdf_storage_path: string | null;
  pdf_generated_at: string | null;
  is_revoked: boolean;
  revoked_at: string | null;
  last_accessed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface InvitationDelivery {
  id: string;
  invitation_id: string;
  guest_id: string;
  channel: "whatsapp";
  recipient_phone: string;
  status: DeliveryStatus;
  meta_message_id: string | null;
  meta_media_id: string | null;
  error_code: string | null;
  error_message: string | null;
  sent_at: string | null;
  delivered_at: string | null;
  read_at: string | null;
  created_at: string;
}

export interface RsvpRecord {
  id: string;
  guest_id: string;
  invitation_id: string;
  attending: boolean;
  confirmed_seats: number;
  dietary_notes: string | null;
  message: string | null;
  responded_at: string;
  updated_at: string;
}

export interface Participant {
  id: string;
  rsvp_id: string;
  guest_id: string;
  invitation_id: string;
  full_name: string;
  is_primary: boolean;
  checked_in: boolean;
  checked_in_at: string | null;
}

export interface Drink {
  id: string;
  name: string;
  category: string;
  description: string | null;
  image_url: string | null;
  is_alcoholic: boolean;
  is_available: boolean;
  display_order: number;
}

export interface GuestDrinkPreference {
  id: string;
  participant_id: string;
  guest_id: string;
  drink_id: string;
  selected_at: string;
  updated_at: string;
}

export interface GuestMessage {
  id: string;
  guest_id: string | null;
  author_name: string;
  message: string;
  emoji: string | null;
  photo_url: string | null;
  photo_storage_path: string | null;
  audio_url?: string | null;
  status: MessageStatus;
  couple_reply: string | null;
  replied_at: string | null;
  created_at: string;
}

export interface LoveStoryStep {
  id: string;
  step_key: string;
  title: string;
  date_label: string;
  story_date: string | null;
  description: string;
  location: string | null;
  image_url: string | null;
  display_order: number;
  is_published: boolean;
}

export interface MediaAlbum {
  id: string;
  title: string;
  slug: string;
  category: MediaCategory;
  description: string | null;
  cover_image_url: string | null;
  is_private: boolean;
  is_visible: boolean;
  allow_download: boolean;
  display_order: number;
}

export interface MediaFile {
  id: string;
  album_id: string | null;
  file_name: string;
  title: string | null;
  media_type: MediaType;
  category: MediaCategory;
  storage_provider: StorageProvider;
  storage_bucket: string | null;
  storage_path: string;
  public_url: string | null;
  thumbnail_url: string | null;
  mime_type: string;
  file_size_bytes: number;
  duration_seconds: number | null;
  width: number | null;
  height: number | null;
  allow_download: boolean;
  is_visible: boolean;
  published_at: string;
}

export interface QrCheckin {
  id: string;
  invitation_id: string;
  guest_id: string;
  scanned_by: string | null;
  seats_entered: number;
  total_entered_after: number;
  allocated_seats: number;
  status:
    | "accepted"
    | "rejected_capacity"
    | "rejected_revoked"
    | "rejected_declined";
  notes: string | null;
  scanned_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  actor_role: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

-- ==============================================================================
-- WEDDING ELEGANCE — Migration 0001 : Schéma PostgreSQL complet
-- « Deux cœurs, une histoire, une éternité. »
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Fonction utilitaire de mise à jour automatique du champ updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 1. users : Comptes administrateurs et organisateurs liés à Supabase Auth
CREATE TABLE public.users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'organizer' CHECK (role IN ('super_admin', 'organizer')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. wedding_settings : Paramètres généraux du mariage
CREATE TABLE public.wedding_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  groom_first_name text NOT NULL DEFAULT 'Hervé',
  bride_first_name text NOT NULL DEFAULT 'Claire',
  couple_display_name text GENERATED ALWAYS AS (groom_first_name || ' & ' || bride_first_name) STORED,
  slogan text NOT NULL DEFAULT 'Deux cœurs, une histoire, une éternité.',
  hero_title text NOT NULL DEFAULT 'NOUS NOUS MARIONS !',
  wedding_date date NOT NULL DEFAULT '2027-07-17',
  wedding_datetime timestamptz NOT NULL DEFAULT '2027-07-17T10:30:00+02:00',
  rsvp_deadline timestamptz NOT NULL DEFAULT '2027-06-15T23:59:59+02:00',
  hero_image_url text,
  invitation_quote text NOT NULL DEFAULT 'Deux cœurs, une histoire, une éternité.',
  invitation_message text NOT NULL DEFAULT 'C''est avec une immense joie que nous vous invitons à célébrer notre union lors de notre mariage civil, notre mariage religieux et notre soirée de réception.',
  dress_code_evening text NOT NULL DEFAULT 'BLACK ELEGANCE — Tenue de soirée noire, blanche ou argentée',
  contact_email text,
  contact_phone text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_wedding_settings_updated_at
  BEFORE UPDATE ON public.wedding_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. events : Les trois cérémonies (civil, religieux, soirée)
CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL UNIQUE CHECK (event_type IN ('civil', 'religious', 'evening')),
  title text NOT NULL,
  subtitle text,
  description text,
  event_date date NOT NULL,
  start_time time NOT NULL,
  end_time time,
  venue_name text NOT NULL,
  address text NOT NULL,
  city text,
  google_maps_url text,
  theme_name text,
  dress_code text,
  display_order integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. guest_categories : Catégories des invités
CREATE TABLE public.guest_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  label text NOT NULL UNIQUE,
  display_order integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. guests : Informations des invités
CREATE TABLE public.guests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  couple_or_family_name text,
  country_code text NOT NULL DEFAULT '+33',
  whatsapp_number text NOT NULL,
  whatsapp_e164 text NOT NULL UNIQUE,
  category_id uuid REFERENCES public.guest_categories(id) ON DELETE SET NULL,
  allocated_seats integer NOT NULL DEFAULT 1 CHECK (allocated_seats >= 1 AND allocated_seats <= 20),
  rsvp_status text NOT NULL DEFAULT 'pending' CHECK (rsvp_status IN ('pending', 'confirmed', 'declined')),
  whatsapp_consent boolean NOT NULL DEFAULT true,
  notes text,
  created_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_guests_category ON public.guests(category_id);
CREATE INDEX idx_guests_rsvp_status ON public.guests(rsvp_status);
CREATE INDEX idx_guests_full_name_trgm ON public.guests USING gin (full_name gin_trgm_ops);

CREATE TRIGGER trg_guests_updated_at
  BEFORE UPDATE ON public.guests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. invitations : Une seule invitation PDF personnalisée par invité/couple (3 cérémonies incluses)
CREATE TABLE public.invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_id uuid NOT NULL UNIQUE REFERENCES public.guests(id) ON DELETE CASCADE,
  access_token text NOT NULL UNIQUE,
  checkin_code text NOT NULL UNIQUE,
  pdf_status text NOT NULL DEFAULT 'pending' CHECK (pdf_status IN ('pending', 'generated', 'failed')),
  pdf_storage_path text,
  pdf_generated_at timestamptz,
  is_revoked boolean NOT NULL DEFAULT false,
  revoked_at timestamptz,
  last_accessed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_invitations_access_token ON public.invitations(access_token);
CREATE INDEX idx_invitations_checkin_code ON public.invitations(checkin_code);

CREATE TRIGGER trg_invitations_updated_at
  BEFORE UPDATE ON public.invitations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. invitation_deliveries : Historique complet des envois WhatsApp
CREATE TABLE public.invitation_deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  guest_id uuid NOT NULL REFERENCES public.guests(id) ON DELETE CASCADE,
  channel text NOT NULL DEFAULT 'whatsapp' CHECK (channel IN ('whatsapp')),
  recipient_phone text NOT NULL,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'delivered', 'read', 'failed', 'not_configured')),
  meta_message_id text,
  meta_media_id text,
  error_code text,
  error_message text,
  sent_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  sent_at timestamptz,
  delivered_at timestamptz,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_deliveries_invitation ON public.invitation_deliveries(invitation_id);
CREATE INDEX idx_deliveries_meta_msg ON public.invitation_deliveries(meta_message_id);
CREATE INDEX idx_deliveries_status ON public.invitation_deliveries(status);

CREATE TRIGGER trg_deliveries_updated_at
  BEFORE UPDATE ON public.invitation_deliveries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 8. rsvp : Confirmation unique pour les trois cérémonies
CREATE TABLE public.rsvp (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_id uuid NOT NULL UNIQUE REFERENCES public.guests(id) ON DELETE CASCADE,
  invitation_id uuid NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  attending boolean NOT NULL,
  confirmed_seats integer NOT NULL DEFAULT 0 CHECK (confirmed_seats >= 0),
  dietary_notes text,
  message text,
  responded_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_rsvp_updated_at
  BEFORE UPDATE ON public.rsvp
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 9. participants : Participants associés aux invitations confirmées
CREATE TABLE public.participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rsvp_id uuid NOT NULL REFERENCES public.rsvp(id) ON DELETE CASCADE,
  guest_id uuid NOT NULL REFERENCES public.guests(id) ON DELETE CASCADE,
  invitation_id uuid NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  is_primary boolean NOT NULL DEFAULT false,
  checked_in boolean NOT NULL DEFAULT false,
  checked_in_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_participants_guest ON public.participants(guest_id);
CREATE INDEX idx_participants_rsvp ON public.participants(rsvp_id);

-- 10. drinks : Boissons disponibles pour la soirée
CREATE TABLE public.drinks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  category text NOT NULL DEFAULT 'Soft' CHECK (category IN ('Soft', 'Jus', 'Eau', 'Vin', 'Bière', 'Champagne', 'Cocktail', 'Autre')),
  description text,
  image_url text,
  is_alcoholic boolean NOT NULL DEFAULT false,
  is_available boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_drinks_updated_at
  BEFORE UPDATE ON public.drinks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 11. guest_drink_preferences : Une boisson préférée par participant confirmé
CREATE TABLE public.guest_drink_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id uuid NOT NULL UNIQUE REFERENCES public.participants(id) ON DELETE CASCADE,
  guest_id uuid NOT NULL REFERENCES public.guests(id) ON DELETE CASCADE,
  drink_id uuid NOT NULL REFERENCES public.drinks(id) ON DELETE RESTRICT,
  selected_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_drink_prefs_drink ON public.guest_drink_preferences(drink_id);

CREATE TRIGGER trg_drink_prefs_updated_at
  BEFORE UPDATE ON public.guest_drink_preferences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 12. guest_messages : Livre d'or numérique avec modération
CREATE TABLE public.guest_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_id uuid REFERENCES public.guests(id) ON DELETE SET NULL,
  author_name text NOT NULL,
  message text NOT NULL,
  emoji text DEFAULT '❤️',
  photo_url text,
  photo_storage_path text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  couple_reply text,
  replied_at timestamptz,
  moderated_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  moderated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_guest_messages_status ON public.guest_messages(status, created_at DESC);

-- 13. love_story : Chronologie interactive de l'histoire des mariés
CREATE TABLE public.love_story (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  step_key text NOT NULL UNIQUE,
  title text NOT NULL,
  date_label text NOT NULL,
  story_date date,
  description text NOT NULL,
  location text,
  image_url text,
  display_order integer NOT NULL DEFAULT 1,
  is_published boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_love_story_updated_at
  BEFORE UPDATE ON public.love_story
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 14. media_albums : Albums photos et vidéos
CREATE TABLE public.media_albums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  category text NOT NULL CHECK (category IN ('notre-histoire', 'fiancailles', 'preparatifs', 'mariage-civil', 'mariage-religieux', 'soiree', 'meilleurs-souvenirs')),
  description text,
  cover_image_url text,
  is_private boolean NOT NULL DEFAULT false,
  is_visible boolean NOT NULL DEFAULT true,
  allow_download boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 1,
  created_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_media_albums_updated_at
  BEFORE UPDATE ON public.media_albums
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 15. media_files : Photos et vidéos
CREATE TABLE public.media_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id uuid REFERENCES public.media_albums(id) ON DELETE SET NULL,
  file_name text NOT NULL,
  title text,
  media_type text NOT NULL CHECK (media_type IN ('photo', 'video')),
  category text NOT NULL CHECK (category IN ('notre-histoire', 'fiancailles', 'preparatifs', 'mariage-civil', 'mariage-religieux', 'soiree', 'meilleurs-souvenirs')),
  storage_provider text NOT NULL DEFAULT 'supabase' CHECK (storage_provider IN ('supabase', 'external_stream', 'cloudflare_stream', 'mux')),
  storage_bucket text DEFAULT 'wedding-media',
  storage_path text NOT NULL,
  public_url text,
  thumbnail_url text,
  mime_type text NOT NULL,
  file_size_bytes bigint NOT NULL DEFAULT 0,
  duration_seconds integer,
  width integer,
  height integer,
  allow_download boolean NOT NULL DEFAULT true,
  is_visible boolean NOT NULL DEFAULT true,
  published_at timestamptz NOT NULL DEFAULT now(),
  uploaded_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_media_files_category ON public.media_files(category, media_type, is_visible);
CREATE INDEX idx_media_files_album ON public.media_files(album_id);

-- 16. media_downloads : Historique et statistiques des téléchargements
CREATE TABLE public.media_downloads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  media_file_id uuid REFERENCES public.media_files(id) ON DELETE CASCADE,
  album_id uuid REFERENCES public.media_albums(id) ON DELETE SET NULL,
  guest_id uuid REFERENCES public.guests(id) ON DELETE SET NULL,
  download_type text NOT NULL DEFAULT 'single' CHECK (download_type IN ('single', 'zip')),
  ip_hash text,
  user_agent text,
  downloaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_media_downloads_file ON public.media_downloads(media_file_id);

-- 17. qr_checkins : Contrôle d'entrée le jour du mariage
CREATE TABLE public.qr_checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  guest_id uuid NOT NULL REFERENCES public.guests(id) ON DELETE CASCADE,
  scanned_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  seats_entered integer NOT NULL CHECK (seats_entered >= 1),
  total_entered_after integer NOT NULL,
  allocated_seats integer NOT NULL,
  status text NOT NULL CHECK (status IN ('accepted', 'rejected_capacity', 'rejected_revoked', 'rejected_declined')),
  notes text,
  scanned_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_qr_checkins_invitation ON public.qr_checkins(invitation_id, scanned_at DESC);

-- 18. notifications : Notifications internes administrateurs
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 19. audit_logs : Journalisation des opérations administratives
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  actor_email text,
  actor_role text,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip_address text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);

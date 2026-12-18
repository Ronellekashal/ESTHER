-- ==============================================================================
-- WEDDING ELEGANCE — Migration 0002 : Row Level Security (RLS), Triggers & RPC
-- ==============================================================================

-- Fonctions d'aide pour la sécurité par rôle
CREATE OR REPLACE FUNCTION public.is_admin_or_organizer()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid()
      AND is_active = true
      AND role IN ('super_admin', 'organizer')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid()
      AND is_active = true
      AND role = 'super_admin'
  );
$$;

-- Trigger d'intégrité RSVP : vérifier que confirmed_seats <= allocated_seats et synchroniser guests.rsvp_status
CREATE OR REPLACE FUNCTION public.validate_and_sync_rsvp()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_allocated integer;
BEGIN
  SELECT allocated_seats INTO v_allocated
  FROM public.guests
  WHERE id = NEW.guest_id;

  IF v_allocated IS NULL THEN
    RAISE EXCEPTION 'Invité introuvable';
  END IF;

  IF NEW.attending = true THEN
    IF NEW.confirmed_seats < 1 OR NEW.confirmed_seats > v_allocated THEN
      RAISE EXCEPTION 'Le nombre de places confirmées (%) doit être compris entre 1 et %', NEW.confirmed_seats, v_allocated;
    END IF;
    UPDATE public.guests SET rsvp_status = 'confirmed', updated_at = now() WHERE id = NEW.guest_id;
  ELSE
    NEW.confirmed_seats := 0;
    UPDATE public.guests SET rsvp_status = 'declined', updated_at = now() WHERE id = NEW.guest_id;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_validate_and_sync_rsvp
  BEFORE INSERT OR UPDATE ON public.rsvp
  FOR EACH ROW EXECUTE FUNCTION public.validate_and_sync_rsvp();

-- Fonction transactionnelle : Soumission RSVP + Liste des participants
CREATE OR REPLACE FUNCTION public.submit_rsvp_transaction(
  p_access_token text,
  p_attending boolean,
  p_participant_names text[],
  p_dietary_notes text DEFAULT NULL,
  p_message text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.invitations%ROWTYPE;
  v_guest public.guests%ROWTYPE;
  v_deadline timestamptz;
  v_rsvp_id uuid;
  v_confirmed_count integer;
  v_idx integer;
  v_name text;
BEGIN
  SELECT * INTO v_inv
  FROM public.invitations
  WHERE access_token = p_access_token
  FOR UPDATE;

  IF NOT FOUND OR v_inv.is_revoked THEN
    RAISE EXCEPTION 'INVITATION_INVALID';
  END IF;

  SELECT * INTO v_guest
  FROM public.guests
  WHERE id = v_inv.guest_id
  FOR UPDATE;

  SELECT rsvp_deadline INTO v_deadline
  FROM public.wedding_settings
  LIMIT 1;

  IF v_deadline IS NOT NULL AND now() > v_deadline THEN
    RAISE EXCEPTION 'RSVP_DEADLINE_PASSED';
  END IF;

  IF p_attending THEN
    v_confirmed_count := COALESCE(array_length(p_participant_names, 1), 0);
    IF v_confirmed_count < 1 THEN
      v_confirmed_count := 1;
      p_participant_names := ARRAY[v_guest.full_name];
    END IF;
    IF v_confirmed_count > v_guest.allocated_seats THEN
      RAISE EXCEPTION 'SEATS_EXCEEDED';
    END IF;
  ELSE
    v_confirmed_count := 0;
  END IF;

  INSERT INTO public.rsvp (guest_id, invitation_id, attending, confirmed_seats, dietary_notes, message, responded_at)
  VALUES (v_guest.id, v_inv.id, p_attending, v_confirmed_count, p_dietary_notes, p_message, now())
  ON CONFLICT (guest_id) DO UPDATE SET
    attending = EXCLUDED.attending,
    confirmed_seats = EXCLUDED.confirmed_seats,
    dietary_notes = EXCLUDED.dietary_notes,
    message = EXCLUDED.message,
    responded_at = now(),
    updated_at = now()
  RETURNING id INTO v_rsvp_id;

  -- Synchroniser les participants (en préservant les choix de boissons des participants existants si même nom/ordre ou recréation propre)
  DELETE FROM public.participants WHERE rsvp_id = v_rsvp_id;

  IF p_attending THEN
    FOR v_idx IN 1 .. array_length(p_participant_names, 1) LOOP
      v_name := trim(p_participant_names[v_idx]);
      IF v_name = '' THEN
        v_name := v_guest.full_name || ' #' || v_idx;
      END IF;
      INSERT INTO public.participants (rsvp_id, guest_id, invitation_id, full_name, is_primary)
      VALUES (v_rsvp_id, v_guest.id, v_inv.id, v_name, v_idx = 1);
    END LOOP;
  END IF;

  UPDATE public.invitations SET last_accessed_at = now() WHERE id = v_inv.id;

  RETURN jsonb_build_object(
    'rsvp_id', v_rsvp_id,
    'attending', p_attending,
    'confirmed_seats', v_confirmed_count
  );
END;
$$;

-- Fonction transactionnelle : Contrôle d'entrée par QR code
CREATE OR REPLACE FUNCTION public.record_qr_checkin_transaction(
  p_checkin_code text,
  p_seats_entering integer,
  p_scanned_by uuid,
  p_notes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.invitations%ROWTYPE;
  v_guest public.guests%ROWTYPE;
  v_already_entered integer;
  v_new_total integer;
  v_status text;
  v_checkin_id uuid;
BEGIN
  IF p_seats_entering < 1 THEN
    RAISE EXCEPTION 'Le nombre d''entrées doit être au moins 1';
  END IF;

  SELECT * INTO v_inv
  FROM public.invitations
  WHERE checkin_code = p_checkin_code
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'CHECKIN_CODE_NOT_FOUND';
  END IF;

  SELECT * INTO v_guest
  FROM public.guests
  WHERE id = v_inv.guest_id;

  SELECT COALESCE(SUM(seats_entered), 0) INTO v_already_entered
  FROM public.qr_checkins
  WHERE invitation_id = v_inv.id AND status = 'accepted';

  IF v_inv.is_revoked THEN
    v_status := 'rejected_revoked';
    v_new_total := v_already_entered;
  ELSIF v_guest.rsvp_status = 'declined' THEN
    v_status := 'rejected_declined';
    v_new_total := v_already_entered;
  ELSIF (v_already_entered + p_seats_entering) > v_guest.allocated_seats THEN
    v_status := 'rejected_capacity';
    v_new_total := v_already_entered;
  ELSE
    v_status := 'accepted';
    v_new_total := v_already_entered + p_seats_entering;
  END IF;

  INSERT INTO public.qr_checkins (
    invitation_id, guest_id, scanned_by, seats_entered, total_entered_after, allocated_seats, status, notes
  ) VALUES (
    v_inv.id, v_guest.id, p_scanned_by, p_seats_entering, v_new_total, v_guest.allocated_seats, v_status, p_notes
  ) RETURNING id INTO v_checkin_id;

  RETURN jsonb_build_object(
    'checkin_id', v_checkin_id,
    'status', v_status,
    'guest_name', v_guest.full_name,
    'couple_or_family_name', v_guest.couple_or_family_name,
    'allocated_seats', v_guest.allocated_seats,
    'already_entered', v_already_entered,
    'total_entered_after', v_new_total,
    'remaining_seats', GREATEST(v_guest.allocated_seats - v_new_total, 0),
    'rsvp_status', v_guest.rsvp_status
  );
END;
$$;

-- Activation de Row Level Security sur toutes les tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wedding_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guest_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitation_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rsvp ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drinks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guest_drink_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guest_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.love_story ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qr_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Politiques RLS : Données publiques non sensibles en lecture seule
CREATE POLICY "Public read wedding_settings" ON public.wedding_settings
  FOR SELECT USING (true);

CREATE POLICY "Super admin write wedding_settings" ON public.wedding_settings
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Public read events" ON public.events
  FOR SELECT USING (true);

CREATE POLICY "Super admin write events" ON public.events
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Public read love_story" ON public.love_story
  FOR SELECT USING (is_published = true OR public.is_admin_or_organizer());

CREATE POLICY "Super admin write love_story" ON public.love_story
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Public read drinks" ON public.drinks
  FOR SELECT USING (is_available = true OR public.is_admin_or_organizer());

CREATE POLICY "Super admin write drinks" ON public.drinks
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Public read approved guest_messages" ON public.guest_messages
  FOR SELECT USING (status = 'approved' OR public.is_admin_or_organizer());

CREATE POLICY "Admin moderate guest_messages" ON public.guest_messages
  FOR UPDATE USING (public.is_admin_or_organizer()) WITH CHECK (public.is_admin_or_organizer());

CREATE POLICY "Super admin delete guest_messages" ON public.guest_messages
  FOR DELETE USING (public.is_super_admin());

CREATE POLICY "Public read visible public albums" ON public.media_albums
  FOR SELECT USING ((is_visible = true AND is_private = false) OR public.is_admin_or_organizer());

CREATE POLICY "Super admin write media_albums" ON public.media_albums
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Public read visible non-private media" ON public.media_files
  FOR SELECT USING (
    (is_visible = true AND (album_id IS NULL OR EXISTS (
      SELECT 1 FROM public.media_albums a WHERE a.id = media_files.album_id AND a.is_visible = true AND a.is_private = false
    )))
    OR public.is_admin_or_organizer()
  );

CREATE POLICY "Super admin write media_files" ON public.media_files
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- Politiques RLS : Données confidentielles (invités, numéros WhatsApp, jetons, logs, RSVP)
-- Strictement réservées aux administrateurs/organisateurs authentifiés (les accès invités passent par des Server Actions / API Routes validant le jeton côté serveur avec service_role)
CREATE POLICY "Admins read users" ON public.users
  FOR SELECT USING (id = auth.uid() OR public.is_super_admin());

CREATE POLICY "Super admin manage users" ON public.users
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Admin read categories" ON public.guest_categories
  FOR SELECT USING (public.is_admin_or_organizer());

CREATE POLICY "Super admin write categories" ON public.guest_categories
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Admin read guests" ON public.guests
  FOR SELECT USING (public.is_admin_or_organizer());

CREATE POLICY "Super admin write guests" ON public.guests
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Admin read invitations" ON public.invitations
  FOR SELECT USING (public.is_admin_or_organizer());

CREATE POLICY "Super admin write invitations" ON public.invitations
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Admin read deliveries" ON public.invitation_deliveries
  FOR SELECT USING (public.is_admin_or_organizer());

CREATE POLICY "Super admin write deliveries" ON public.invitation_deliveries
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Admin read rsvp" ON public.rsvp
  FOR SELECT USING (public.is_admin_or_organizer());

CREATE POLICY "Super admin write rsvp" ON public.rsvp
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Admin read participants" ON public.participants
  FOR SELECT USING (public.is_admin_or_organizer());

CREATE POLICY "Super admin write participants" ON public.participants
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Admin read drink preferences" ON public.guest_drink_preferences
  FOR SELECT USING (public.is_admin_or_organizer());

CREATE POLICY "Super admin write drink preferences" ON public.guest_drink_preferences
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Admin read media downloads" ON public.media_downloads
  FOR SELECT USING (public.is_admin_or_organizer());

CREATE POLICY "Admin read qr checkins" ON public.qr_checkins
  FOR SELECT USING (public.is_admin_or_organizer());

CREATE POLICY "Admin insert qr checkins" ON public.qr_checkins
  FOR INSERT WITH CHECK (public.is_admin_or_organizer());

CREATE POLICY "Admin manage own notifications" ON public.notifications
  FOR ALL USING (user_id = auth.uid() OR public.is_super_admin());

CREATE POLICY "Admin read audit logs" ON public.audit_logs
  FOR SELECT USING (public.is_super_admin());

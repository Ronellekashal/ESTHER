-- Ajout du support des messages vocaux dans le livre d'or
ALTER TABLE public.guest_messages
  ADD COLUMN IF NOT EXISTS audio_url text;

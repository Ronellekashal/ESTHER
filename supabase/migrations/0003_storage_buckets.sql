-- ==============================================================================
-- WEDDING ELEGANCE — Migration 0003 : Buckets Supabase Storage
-- ==============================================================================

-- Bucket privé pour les invitations PDF personnalisées
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'wedding-invitations',
  'wedding-invitations',
  false,
  10485760, -- 10 Mo
  ARRAY['application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- Bucket médias pour les photos & vidéos (accès contrôlé par URLs signées / politiques)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'wedding-media',
  'wedding-media',
  true,
  524288000, -- 500 Mo pour vidéos compatibles et photos HD
  ARRAY[
    'image/jpeg', 'image/png', 'image/webp', 'image/avif',
    'video/mp4', 'video/quicktime', 'video/webm'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Bucket pour les photos du livre d'or et visuels de boissons / histoire
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'wedding-assets',
  'wedding-assets',
  true,
  10485760, -- 10 Mo
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO NOTHING;

-- Politiques Storage
CREATE POLICY "Lecture publique wedding-assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'wedding-assets');

CREATE POLICY "Upload admin wedding-assets" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'wedding-assets' AND public.is_admin_or_organizer());

CREATE POLICY "Suppression super_admin wedding-assets" ON storage.objects
  FOR DELETE USING (bucket_id = 'wedding-assets' AND public.is_super_admin());

CREATE POLICY "Lecture wedding-media" ON storage.objects
  FOR SELECT USING (bucket_id = 'wedding-media');

CREATE POLICY "Upload super_admin wedding-media" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'wedding-media' AND public.is_super_admin());

CREATE POLICY "Suppression super_admin wedding-media" ON storage.objects
  FOR DELETE USING (bucket_id = 'wedding-media' AND public.is_super_admin());

CREATE POLICY "Acces admin wedding-invitations" ON storage.objects
  FOR ALL USING (bucket_id = 'wedding-invitations' AND public.is_admin_or_organizer())
  WITH CHECK (bucket_id = 'wedding-invitations' AND public.is_admin_or_organizer());

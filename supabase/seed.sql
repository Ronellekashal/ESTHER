-- ==============================================================================
-- WEDDING ELEGANCE — Données initiales (Seed)
-- Exécuter après les migrations 0001, 0002 et 0003.
-- ==============================================================================

-- Paramètres du mariage par défaut (entièrement modifiables depuis /admin/parametres)
INSERT INTO public.wedding_settings (
  id,
  groom_first_name,
  bride_first_name,
  slogan,
  hero_title,
  wedding_date,
  wedding_datetime,
  rsvp_deadline,
  invitation_quote,
  invitation_message,
  dress_code_evening,
  contact_email
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Hervé',
  'Esther',
  'Deux cœurs, une histoire, une éternité.',
  'NOUS NOUS MARIONS !',
  '2027-02-19',
  '2027-02-19T09:00:00+02:00',
  '2027-06-15T23:59:59+02:00',
  'Aimer, ce n''est pas se regarder l''un l''autre, c''est regarder ensemble dans la même direction.',
  'C''est avec une immense joie que nous vous invitons à célébrer notre union. Votre présence à nos côtés rendra cette journée inoubliable.',
  'BLACK ELEGANCE — Tenue noire uniquement',
  'contact@wedding-elegance.fr'
) ON CONFLICT (id) DO NOTHING;

-- Les trois cérémonies
INSERT INTO public.events (event_type, title, subtitle, description, event_date, start_time, end_time, venue_name, address, city, google_maps_url, theme_name, dress_code, display_order)
VALUES
  (
    'civil',
    'Mariage Civil',
    'L''union officielle devant la République',
    'Nous échangerons nos consentements officiels dans une atmosphère florale, douce et romantique.',
    '2027-02-19',
    '09:00:00',
    '14:00:00',
    'La Shekinah Events',
    'Quartier Golf Météo, avenue La Katangaise, commune Annexe, Lubumbashi',
    'Lubumbashi',
    'https://www.google.com/maps/place/La+Shekinah+Events/@-11.6411655,27.4236645,17z',
    'Floral Romantique (Burgundy, Dusty Rose, Baby Pink, Olive Green, Ivory)',
    'Tenue de cérémonie élégante, touches florales ou pastel',
    1
  ),
  (
    'religious',
    'Mariage Religieux',
    'La bénédiction de notre amour',
    'Un moment de grâce, de recueillement et de partage entourés de nos familles et proches.',
    '2027-02-20',
    '12:00:00',
    '16:15:00',
    'Église Chapelle de Vainqueure',
    'Avenue Kiwele, commune de la Rwashi, Lubumbashi',
    'Lubumbashi',
    'https://maps.google.com/?q=Eglise+Chapelle+de+Vainqueure+Avenue+Kiwele+Rwashi+Lubumbashi',
    'Sobre, raffiné et solennel',
    'Tenue de cérémonie habillée et respectueuse du lieu',
    2
  ),
  (
    'evening',
    'Soirée de Mariage & Réception',
    'BLACK ELEGANCE',
    'Réception festive, dîner et moments de partage pour célébrer notre union.',
    '2027-02-20',
    '20:00:00',
    '23:00:00',
    'La Shekinah Events',
    'Quartier Golf Météo, avenue La Katangaise, commune Annexe, Lubumbashi',
    'Lubumbashi',
    'https://www.google.com/maps/place/La+Shekinah+Events/@-11.6411655,27.4236645,17z',
    'BLACK ELEGANCE — Noir uniquement',
    'Tenue noire uniquement',
    3
  )
ON CONFLICT (event_type) DO NOTHING;

-- Catégories d'invités
INSERT INTO public.guest_categories (slug, label, display_order) VALUES
  ('famille-marie', 'Famille du marié', 1),
  ('famille-mariee', 'Famille de la mariée', 2),
  ('eglise', 'Église', 3),
  ('amis', 'Amis', 4),
  ('collegues', 'Collègues', 5),
  ('parrains', 'Parrains', 6),
  ('invites-honneur', 'Invités d''honneur', 7),
  ('autres', 'Autres', 8)
ON CONFLICT (slug) DO NOTHING;

-- Chronologie Notre Belle Histoire (6 étapes modifiables)
INSERT INTO public.love_story (step_key, title, date_label, story_date, description, location, display_order) VALUES
  ('premiere-rencontre', 'Notre rencontre à l’ESI', 'Date à préciser', NULL, 'C’est à Lubumbashi, à la Faculté ESI de l’Université de Lubumbashi, que nos chemins se sont croisés. Cette rencontre a marqué le début de notre belle histoire.', 'Faculté ESI, Université de Lubumbashi — Lubumbashi', 1),
  ('premier-rendez-vous', 'Notre premier rendez-vous', 'Mai 2022', '2022-05-03', 'Un dîner aux chandelles suivi d''une longue promenade le long de la Seine. Le temps s''est arrêté et nous savions déjà que ce n''était que le début.', 'Quais de Seine, Paris', 2),
  ('meilleurs-souvenirs', 'Nos meilleurs souvenirs', '2022 — 2025', '2024-08-18', 'Des voyages inoubliables, des fous rires quotidiens, des projets construits main dans la main et mille petits bonheurs partagés.', 'Côte d''Azur & Rome', 3),
  ('demande-mariage', 'Notre demande en mariage', 'Décembre 2025', '2025-12-20', 'Sous les lumières hivernales face à un panorama féerique, une question murmurée avec émotion et un « Oui ! » prononcé les larmes aux yeux.', 'Annecy', 4),
  ('fiancailles', 'Nos fiançailles', 'Printemps 2026', '2026-04-11', 'L''officialisation de notre promesse entourés de nos deux familles réunies dans la joie, la prière et la gratitude.', 'Paris', 5),
  ('grand-jour', 'Notre grand jour', '19–20 février 2027', '2027-02-19', 'Le jour où nos deux cœurs s''uniront pour l''éternité devant la loi, devant Dieu et devant tous ceux que nous aimons.', 'Lubumbashi', 6)
ON CONFLICT (step_key) DO NOTHING;

UPDATE public.love_story
SET image_url = '/api/couple-photos?file=INITIAL%2FWhatsApp%20Image%202026-12-02%20at%2011.39.54.jpeg'
WHERE step_key = 'demande-mariage';

UPDATE public.love_story
SET image_url = '/api/couple-photos?file=INITIAL%2FWhatsApp%20Image%202026-12-02%20at%2011.40.27.jpeg'
WHERE step_key = 'fiancailles';

INSERT INTO public.love_story (
  step_key, title, date_label, story_date, description, location, image_url, display_order
) VALUES (
  'dot',
  'Notre cérémonie de dot',
  'Date à préciser',
  NULL,
  'Un moment de partage avec nos familles autour de la dot, selon nos traditions.',
  NULL,
  '/api/couple-photos?file=INITIAL%2FWhatsApp%20Image%202026-12-02%20at%2011.42.07.jpeg',
  6
)
ON CONFLICT (step_key) DO UPDATE
SET image_url = EXCLUDED.image_url,
    display_order = EXCLUDED.display_order;

UPDATE public.love_story
SET display_order = 7
WHERE step_key = 'grand-jour';

-- Boissons par défaut (entièrement modifiables / remplaçables depuis /admin/boissons)
INSERT INTO public.drinks (name, category, description, is_alcoholic, is_available, display_order) VALUES
  ('Coca-Cola', 'Soft', 'Soda classique bien frais servi avec rondelle de citron.', false, true, 1),
  ('Fanta Orange', 'Soft', 'Boisson pétillante fruitée à l''orange.', false, true, 2),
  ('Sprite', 'Soft', 'Boisson rafraîchissante citron-citron vert.', false, true, 3),
  ('Jus de Fruits Exotiques', 'Jus', 'Pur jus pressé (mangue, ananas, passion).', false, true, 4),
  ('Eau Minérale Plate & Gazeuse', 'Eau', 'Eau minérale naturelle servie fraîche.', false, true, 5),
  ('Vin Rouge & Rosé Prestige', 'Vin', 'Sélection de grands crus pour accompagner le dîner.', true, true, 6),
  ('Bière Artisanale Blonde', 'Bière', 'Bière blonde pression légère et rafraîchissante.', true, true, 7),
  ('Champagne Brut Millésimé', 'Champagne', 'Cuvée d''honneur pour célébrer les toasts de la soirée.', true, true, 8)
ON CONFLICT (name) DO NOTHING;

-- Albums photos et vidéos par défaut
INSERT INTO public.media_albums (title, slug, category, description, is_private, is_visible, allow_download, display_order) VALUES
  ('Notre Histoire', 'notre-histoire', 'notre-histoire', 'Les plus beaux instants de notre parcours à deux.', false, true, true, 1),
  ('Fiançailles', 'fiancailles', 'fiancailles', 'Les souvenirs de notre demande et de nos fiançailles.', false, true, true, 2),
  ('Préparatifs', 'preparatifs', 'preparatifs', 'Les coulisses de la préparation du grand jour.', false, true, true, 3),
  ('Mariage Civil', 'mariage-civil', 'mariage-civil', 'Cérémonie à la mairie dans une ambiance florale.', false, true, true, 4),
  ('Mariage Religieux', 'mariage-religieux', 'mariage-religieux', 'La bénédiction de notre union à l''église.', false, true, true, 5),
  ('Soirée Black Elegance', 'soiree', 'soiree', 'Réception, dîner et soirée dansante.', false, true, true, 6),
  ('Meilleurs Souvenirs', 'meilleurs-souvenirs', 'meilleurs-souvenirs', 'La sélection coup de cœur des mariés.', false, true, true, 7)
ON CONFLICT (slug) DO NOTHING;

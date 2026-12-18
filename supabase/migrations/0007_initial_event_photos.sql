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
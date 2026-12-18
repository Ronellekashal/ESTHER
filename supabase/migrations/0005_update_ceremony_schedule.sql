UPDATE public.wedding_settings
SET wedding_date = '2027-02-19',
    wedding_datetime = '2027-02-19T09:00:00+02:00',
    dress_code_evening = 'BLACK ELEGANCE — Tenue noire uniquement',
    updated_at = now();

UPDATE public.events
SET event_date = '2027-02-19',
    start_time = '09:00:00',
    end_time = '14:00:00',
    venue_name = 'La Shekinah Events',
    address = 'Quartier Golf Météo, avenue La Katangaise, commune Annexe, Lubumbashi',
    city = 'Lubumbashi',
    google_maps_url = 'https://www.google.com/maps/place/La+Shekinah+Events/@-11.6411655,27.4236645,17z',
    updated_at = now()
WHERE event_type = 'civil';

UPDATE public.events
SET event_date = '2027-02-20',
    start_time = '12:00:00',
    venue_name = 'Église Chapelle de Vainqueure',
    address = 'Avenue Kiwele, commune de la Rwashi, Lubumbashi',
    city = 'Lubumbashi',
    google_maps_url = 'https://maps.google.com/?q=Eglise+Chapelle+de+Vainqueure+Avenue+Kiwele+Rwashi+Lubumbashi',
    updated_at = now()
WHERE event_type = 'religious';

UPDATE public.events
SET event_date = '2027-02-20',
    start_time = '20:00:00',
    end_time = '23:00:00',
    venue_name = 'La Shekinah Events',
    address = 'Quartier Golf Météo, avenue La Katangaise, commune Annexe, Lubumbashi',
    city = 'Lubumbashi',
    google_maps_url = 'https://www.google.com/maps/place/La+Shekinah+Events/@-11.6411655,27.4236645,17z',
    description = 'Réception festive, dîner et moments de partage pour célébrer notre union.',
    theme_name = 'BLACK ELEGANCE — Noir uniquement',
    dress_code = 'Tenue noire uniquement',
    updated_at = now()
WHERE event_type = 'evening';

UPDATE public.love_story
SET date_label = '19–20 février 2027',
    story_date = '2027-02-19',
    location = 'Lubumbashi'
WHERE step_key = 'grand-jour';

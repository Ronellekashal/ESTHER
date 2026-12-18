-- Update the civil ceremony date without changing the other wedding events.
UPDATE public.events
SET event_date = '2027-02-19'
WHERE event_type = 'civil';

-- A photograph for each story: where it lives, what it shows and who to credit.
alter table public.stories
  add column if not exists image_url text,
  add column if not exists image_alt text,
  add column if not exists image_credit text;

-- A picture always comes with a description for readers who cannot see it.
alter table public.stories drop constraint if exists stories_image_has_alt;
alter table public.stories
  add constraint stories_image_has_alt check (image_url is null or (image_alt is not null and length(image_alt) > 0));

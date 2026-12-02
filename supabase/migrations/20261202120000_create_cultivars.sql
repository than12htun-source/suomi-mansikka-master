-- Starter catalog of strawberry cultivars. Keep descriptive fields nullable so
-- growers can add verified information over time.
create table public.cultivars (
  id            text primary key check (id ~ '^[a-z0-9_]+$'),
  name          text not null unique,
  origin        text,
  season        text,
  hardiness     text,
  description   text,
  image_url     text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index cultivars_name_idx on public.cultivars (name);

alter table public.cultivars enable row level security;

create policy "anyone can read cultivars"
  on public.cultivars
  for select
  to anon, authenticated
  using (true);

-- Writes are intentionally limited to trusted server/service-role clients
-- until an authenticated grower editing flow is added.

insert into public.cultivars (id, name) values
  ('lumotar', 'Lumotar'),
  ('maiju', 'Maiju'),
  ('marketta', 'Marketta'),
  ('lumi', 'Lumi'),
  ('polka', 'Polka'),
  ('rumba', 'Rumba'),
  ('sonata', 'Sonata'),
  ('malwina', 'Malwina'),
  ('korona', 'Korona'),
  ('allegro', 'Allegro'),
  ('honeoye', 'Honeoye'),
  ('salsa', 'Salsa'),
  ('florence', 'Florence'),
  ('bounty', 'Bounty'),
  ('senga_sengana', 'Senga Sengana'),
  ('viktorija', 'Viktorija'),
  ('opera', 'Opera'),
  ('claire', 'Claire'),
  ('janny', 'Janny'),
  ('frida', 'Frida')
on conflict (id) do nothing;

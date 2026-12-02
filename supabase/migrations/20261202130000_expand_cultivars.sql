alter table public.cultivars
  alter column season type jsonb using case when season is null then null else jsonb_build_object('en', season, 'fi', season) end,
  alter column description type jsonb using case when description is null then null else jsonb_build_object('en', description, 'fi', description) end,
  add column if not exists history jsonb,
  add column if not exists rating numeric(2,1),
  add column if not exists is_standard boolean not null default false;

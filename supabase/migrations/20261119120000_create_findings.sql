-- Saved pest/disease findings of a user (planned feature US-18 "Keep a log of my findings").
-- The CHECK rules mirror the Zod schema `findingSchema` in lib/schemas.js.

create table public.findings (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  field_name  text not null check (char_length(field_name) between 1 and 60),
  pathogen_id text not null,
  confidence  numeric not null check (confidence between 0 and 100),
  photo_path  text,
  notes       text check (notes is null or char_length(notes) <= 500)
);

create index findings_user_created_idx on public.findings (user_id, created_at desc);

-- Row Level Security: every user can only see and change their own rows.
alter table public.findings enable row level security;

create policy "users manage their own findings"
  on public.findings
  for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Private bucket for the photos. Files must be stored as "<user id>/<file name>".
insert into storage.buckets (id, name, public)
values ('finding-photos', 'finding-photos', false)
on conflict (id) do nothing;

create policy "users manage their own photos"
  on storage.objects
  for all
  to authenticated
  using (bucket_id = 'finding-photos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'finding-photos' and (storage.foldername(name))[1] = auth.uid()::text);

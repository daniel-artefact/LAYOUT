-- LAYOUT accounts prototype: saved designs and a pro flag.
-- Run once in the Supabase SQL editor. Row level security keeps each person to their own rows.

create table if not exists public.designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tool text not null default 'layout',
  name text not null check (char_length(name) between 1 and 60),
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists designs_user_idx on public.designs (user_id, updated_at desc);
alter table public.designs enable row level security;
create policy "own designs: read" on public.designs for select using (auth.uid() = user_id);
create policy "own designs: add" on public.designs for insert with check (auth.uid() = user_id);
create policy "own designs: change" on public.designs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own designs: delete" on public.designs for delete using (auth.uid() = user_id);

-- Pro access is a flag you set by hand in the table editor. People can read their own row and cannot change it.
create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  pro boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "own profile: read" on public.profiles for select using (auth.uid() = user_id);

-- Enable PostGIS (usually enabled on Supabase projects; safe to run if not present)
create extension if not exists postgis;

-- Farm boundaries table
create table if not exists public.farm_boundaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid, -- link to auth.users.id when available
  name text,
  geom geometry(Polygon, 4326) not null,
  created_at timestamptz not null default now()
);

-- Basic RLS: owners can read/write their rows
alter table public.farm_boundaries enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where polname = 'farm_boundaries_select') then
    create policy farm_boundaries_select on public.farm_boundaries
      for select using (auth.uid() = user_id);
  end if;

  if not exists (select 1 from pg_policies where polname = 'farm_boundaries_insert') then
    create policy farm_boundaries_insert on public.farm_boundaries
      for insert with check (auth.uid() = user_id);
  end if;

  if not exists (select 1 from pg_policies where polname = 'farm_boundaries_update') then
    create policy farm_boundaries_update on public.farm_boundaries
      for update using (auth.uid() = user_id);
  end if;

  if not exists (select 1 from pg_policies where polname = 'farm_boundaries_delete') then
    create policy farm_boundaries_delete on public.farm_boundaries
      for delete using (auth.uid() = user_id);
  end if;
end$$;

-- GIST index on geometry for spatial queries
create index if not exists farm_boundaries_geom_idx on public.farm_boundaries using gist (geom);

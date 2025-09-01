-- create crop_logs table with RLS so users can only access their rows
-- Assumes Supabase auth schema and a public schema
create table if not exists public.crop_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  crop_name text not null,
  variety text,
  planting_date date not null,
  expected_harvest_date date,
  seed_cost numeric default 0,
  fertilizer_cost numeric default 0,
  pesticide_cost numeric default 0,
  labor_cost numeric default 0,
  irrigation_cost numeric default 0,
  other_cost numeric default 0,
  notes text,
  created_at timestamptz default now()
);

-- Enable RLS
alter table public.crop_logs enable row level security;

-- Policies
do $$
begin
  if not exists (
    select 1 from pg_policies where polname = 'allow_user_select_own_crop_logs'
  ) then
    create policy allow_user_select_own_crop_logs
      on public.crop_logs for select
      using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where polname = 'allow_user_insert_own_crop_logs'
  ) then
    create policy allow_user_insert_own_crop_logs
      on public.crop_logs for insert
      with check (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where polname = 'allow_user_update_own_crop_logs'
  ) then
    create policy allow_user_update_own_crop_logs
      on public.crop_logs for update
      using (auth.uid() = user_id)
      with check (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where polname = 'allow_user_delete_own_crop_logs'
  ) then
    create policy allow_user_delete_own_crop_logs
      on public.crop_logs for delete
      using (auth.uid() = user_id);
  end if;
end
$$;

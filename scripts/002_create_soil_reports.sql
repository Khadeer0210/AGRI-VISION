-- create soil_reports table with RLS for storing lab submissions and results
create table if not exists public.soil_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  payload jsonb not null,         -- raw inputs
  result jsonb not null,          -- computed analysis
  created_at timestamptz not null default now()
);

alter table public.soil_reports enable row level security;

-- RLS policies
do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'soil_reports' and policyname = 'soil_reports_select_own'
  ) then
    create policy soil_reports_select_own
      on public.soil_reports for select
      using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'soil_reports' and policyname = 'soil_reports_insert_own'
  ) then
    create policy soil_reports_insert_own
      on public.soil_reports for insert
      with check (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'soil_reports' and policyname = 'soil_reports_update_own'
  ) then
    create policy soil_reports_update_own
      on public.soil_reports for update
      using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'soil_reports' and policyname = 'soil_reports_delete_own'
  ) then
    create policy soil_reports_delete_own
      on public.soil_reports for delete
      using (auth.uid() = user_id);
  end if;
end$$;

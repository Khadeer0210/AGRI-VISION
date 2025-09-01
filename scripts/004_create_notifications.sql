-- notifications table with RLS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  type text not null check (type in ('alert','warning','info')),
  message text not null,
  created_at timestamptz default now()
);

alter table public.notifications enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where polname = 'allow_user_select_own_notifications') then
    create policy allow_user_select_own_notifications
      on public.notifications for select
      using (auth.uid() = user_id);
  end if;

  if not exists (select 1 from pg_policies where polname = 'allow_user_insert_own_notifications') then
    create policy allow_user_insert_own_notifications
      on public.notifications for insert
      with check (auth.uid() = user_id);
  end if;

  if not exists (select 1 from pg_policies where polname = 'allow_user_delete_own_notifications') then
    create policy allow_user_delete_own_notifications
      on public.notifications for delete
      using (auth.uid() = user_id);
  end if;
end
$$;

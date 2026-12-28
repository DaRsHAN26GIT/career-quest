-- Career Quest: user-owned data only. Public learning catalogue is seeded in the app.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  target_role text,
  learning_goal text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.user_quests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  detail text not null default '',
  area text not null default 'Custom',
  xp integer not null default 25 check (xp between 0 and 1000),
  completed boolean not null default false,
  due_on date,
  created_at timestamptz not null default now()
);
create table if not exists public.weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  reflection text not null default '',
  created_at timestamptz not null default now(),
  unique(user_id, week_start)
);
alter table public.profiles enable row level security;
alter table public.user_quests enable row level security;
alter table public.weekly_reviews enable row level security;
create policy "profiles_select_own" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "quests_select_own" on public.user_quests for select to authenticated using ((select auth.uid()) = user_id);
create policy "quests_insert_own" on public.user_quests for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "quests_update_own" on public.user_quests for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "quests_delete_own" on public.user_quests for delete to authenticated using ((select auth.uid()) = user_id);
create policy "reviews_select_own" on public.weekly_reviews for select to authenticated using ((select auth.uid()) = user_id);
create policy "reviews_insert_own" on public.weekly_reviews for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "reviews_update_own" on public.weekly_reviews for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index if not exists user_quests_user_id_idx on public.user_quests(user_id);
create index if not exists weekly_reviews_user_id_idx on public.weekly_reviews(user_id);
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name) values (new.id, coalesce(new.raw_user_meta_data ->> 'name', 'Explorer'));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

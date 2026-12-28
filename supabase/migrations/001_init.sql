-- Career Quest schema. User-owned data is protected by RLS.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  track text not null,
  target_date date,
  created_at timestamptz not null default now()
);
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid references public.goals(id) on delete cascade,
  task_key text not null,
  day_number integer,
  title text not null,
  detail text,
  track text not null,
  resource_url text,
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique(user_id, task_key)
);
create table if not exists public.weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  wins text default '',
  blockers text default '',
  next_focus text default '',
  created_at timestamptz not null default now(),
  unique(user_id, week_start)
);
create table if not exists public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  provider text not null,
  category text not null,
  url text not null,
  description text not null,
  source_checked_at date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.goals enable row level security;
alter table public.tasks enable row level security;
alter table public.weekly_reviews enable row level security;
alter table public.learning_resources enable row level security;

drop policy if exists "profile owner access" on public.profiles;
create policy "profile owner access" on public.profiles for all to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
drop policy if exists "goal owner access" on public.goals;
create policy "goal owner access" on public.goals for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "task owner access" on public.tasks;
create policy "task owner access" on public.tasks for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "review owner access" on public.weekly_reviews;
create policy "review owner access" on public.weekly_reviews for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "resources readable by everyone" on public.learning_resources;
create policy "resources readable by everyone" on public.learning_resources for select to anon, authenticated using (true);

create index if not exists goals_user_id_idx on public.goals(user_id);
create index if not exists tasks_user_id_idx on public.tasks(user_id);
create index if not exists tasks_goal_id_idx on public.tasks(goal_id);
create index if not exists reviews_user_id_idx on public.weekly_reviews(user_id);

-- Sankalp v1: anonymous-first users, one profile row each, and a small event log for usage numbers.
-- Applied to project qulonstghqyqnrjqpibw (Mumbai) on 2026-12-21.

-- One row per signed-in user (anonymous users included).
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  lang text not null default 'hi' check (lang in ('hi', 'en')),
  city_id text,
  platform text check (platform in ('android', 'ios', 'web')),
  app_version text,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own" on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists "profiles: insert own" on public.profiles;
create policy "profiles: insert own" on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- What people do in the app. Clients may only add their own events; nobody reads them through the API.
create table if not exists public.app_events (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (name in (
    'app_open', 'diya_lit', 'puja_complete', 'card_shared', 'katha_played',
    'track_played', 'meditation_done', 'vrat_reminders_on', 'god_added'
  )),
  props jsonb not null default '{}'::jsonb check (pg_column_size(props) < 2048),
  created_at timestamptz not null default now()
);

create index if not exists app_events_created_idx on public.app_events (created_at);
create index if not exists app_events_user_idx on public.app_events (user_id, created_at);

alter table public.app_events enable row level security;

drop policy if exists "events: insert own" on public.app_events;
create policy "events: insert own" on public.app_events for insert to authenticated with check (user_id = auth.uid());

revoke all on public.app_events from anon;
revoke select, update, delete, truncate on public.app_events from authenticated;
grant insert on public.app_events to authenticated;

-- Founder numbers, in a schema the API does not expose. Read them in the dashboard's SQL editor.
create schema if not exists analytics;
revoke all on schema analytics from anon, authenticated;

create or replace view analytics.daily as
select
  (created_at at time zone 'Asia/Kolkata')::date as day,
  count(distinct user_id) as active_users,
  count(*) filter (where name = 'app_open') as opens,
  count(*) filter (where name = 'diya_lit') as diyas,
  count(*) filter (where name = 'card_shared') as cards_shared,
  count(*) filter (where name = 'katha_played') as kathas
from public.app_events
group by 1
order by 1 desc;

create or replace view analytics.retention as
with firsts as (
  select id as user_id, (first_seen_at at time zone 'Asia/Kolkata')::date as cohort from public.profiles
),
seen as (
  select distinct user_id, (created_at at time zone 'Asia/Kolkata')::date as day from public.app_events where name = 'app_open'
)
select
  f.cohort,
  count(distinct f.user_id) as new_users,
  count(distinct s1.user_id) as back_day_1,
  count(distinct s7.user_id) as back_day_7
from firsts f
left join seen s1 on s1.user_id = f.user_id and s1.day = f.cohort + 1
left join seen s7 on s7.user_id = f.user_id and s7.day = f.cohort + 7
group by 1
order by 1 desc;

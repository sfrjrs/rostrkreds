-- Hero focal point for profile and team banners.
-- Apply after 0001_rostrkreds_v1.sql. Do not edit 0001.
--
-- 0001 grants SELECT/INSERT/UPDATE/DELETE at table level on public.profiles
-- and public.teams (not column-level grants, and not restricted column lists).
-- New columns inherit those table privileges, so this migration does not
-- need extra GRANT statements. RLS policies are also table-scoped.

alter table public.profiles
  add column if not exists hero_focal_x numeric(5, 2) not null default 50,
  add column if not exists hero_focal_y numeric(5, 2) not null default 50;

alter table public.teams
  add column if not exists hero_focal_x numeric(5, 2) not null default 50,
  add column if not exists hero_focal_y numeric(5, 2) not null default 50;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_hero_focal_x_range'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_hero_focal_x_range
      check (hero_focal_x >= 0 and hero_focal_x <= 100);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_hero_focal_y_range'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_hero_focal_y_range
      check (hero_focal_y >= 0 and hero_focal_y <= 100);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'teams_hero_focal_x_range'
      and conrelid = 'public.teams'::regclass
  ) then
    alter table public.teams
      add constraint teams_hero_focal_x_range
      check (hero_focal_x >= 0 and hero_focal_x <= 100);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'teams_hero_focal_y_range'
      and conrelid = 'public.teams'::regclass
  ) then
    alter table public.teams
      add constraint teams_hero_focal_y_range
      check (hero_focal_y >= 0 and hero_focal_y <= 100);
  end if;
end $$;

-- RostrKreds V1 schema, RLS, storage, and availability RPCs.
-- Apply with the Supabase CLI (`supabase db reset` / `supabase migration up`)
-- or `psql` against a project database. Do not run this against production
-- from an unreviewed environment.

create extension if not exists pgcrypto;

-- Shared updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 1. PROFILES
-- ============================================================================
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  handle text not null unique
    check (
      handle = lower(handle)
      and handle ~ '^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$'
      and handle not like '%--%'
    ),
  display_name text not null check (length(btrim(display_name)) between 1 and 80),
  role_preset text not null default 'general'
    check (role_preset in ('racer', 'musician', 'athlete', 'general')),
  tagline text check (tagline is null or length(tagline) <= 140),
  location text check (location is null or length(location) <= 80),
  bio text check (bio is null or length(bio) <= 1500),
  avatar_path text,
  hero_path text,
  theme_mode text not null default 'dark' check (theme_mode in ('light', 'dark')),
  accent_preset text not null default 'emerald'
    check (accent_preset in ('track-red', 'emerald', 'cobalt', 'gold', 'purple', 'monochrome', 'custom')),
  accent_color text not null default '#10B981' check (accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  collection_title text check (collection_title is null or length(collection_title) <= 60),
  social_links jsonb not null default '[]'::jsonb
    check (
      jsonb_typeof(social_links) = 'array'
      and jsonb_array_length(social_links) <= 10
    ),
  is_published boolean not null default false,
  age_confirmed_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_user_id_idx on public.profiles (user_id);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 2. PROFILE STATS (preset-seeded + custom label/value tiles, max 8)
-- ============================================================================
create table public.profile_stats (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  label text not null check (length(btrim(label)) between 1 and 50),
  value text not null check (length(btrim(value)) between 1 and 80),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index profile_stats_profile_sort_idx
  on public.profile_stats (profile_id, sort_order, created_at);

-- ============================================================================
-- 3. PROFILE COLLECTION ITEMS (max 20 items, max 12 spec rows each)
-- ============================================================================
create table public.profile_collection_items (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (length(btrim(title)) between 1 and 100),
  category text check (category is null or length(category) <= 60),
  note text check (note is null or length(note) <= 500),
  photo_path text,
  specs jsonb not null default '[]'::jsonb
    check (
      jsonb_typeof(specs) = 'array'
      and jsonb_array_length(specs) <= 12
    ),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index profile_collection_items_profile_sort_idx
  on public.profile_collection_items (profile_id, sort_order, created_at);

-- ============================================================================
-- 4. PROFILE PHOTOS (multi-photo gallery, max 24)
-- ============================================================================
create table public.profile_photos (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  storage_path text not null,
  caption text check (caption is null or length(caption) <= 160),
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index profile_photos_profile_sort_idx
  on public.profile_photos (profile_id, sort_order, created_at);

-- ============================================================================
-- 5. PROFILE VIDEOS (YouTube highlight reels, max 12, max 1 featured)
-- ============================================================================
create table public.profile_videos (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  youtube_video_id text not null check (youtube_video_id ~ '^[A-Za-z0-9_-]{11}$'),
  title text not null check (length(btrim(title)) between 1 and 100),
  caption text check (caption is null or length(caption) <= 240),
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index profile_videos_profile_sort_idx
  on public.profile_videos (profile_id, sort_order, created_at);

create unique index profile_videos_one_featured_uidx
  on public.profile_videos (profile_id)
  where is_featured = true;

-- ============================================================================
-- 6. TEAMS & TEAM MEMBERS (linked profiles + optional unlinked roster cards)
-- ============================================================================
create table public.teams (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  slug text not null unique
    check (
      slug = lower(slug)
      and slug ~ '^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$'
      and slug not like '%--%'
    ),
  name text not null check (length(btrim(name)) between 1 and 80),
  category text check (category is null or length(category) <= 60),
  tagline text check (tagline is null or length(tagline) <= 140),
  location text check (location is null or length(location) <= 80),
  description text check (description is null or length(description) <= 1500),
  logo_path text,
  hero_path text,
  theme_mode text not null default 'dark' check (theme_mode in ('light', 'dark')),
  accent_preset text not null default 'emerald'
    check (accent_preset in ('track-red', 'emerald', 'cobalt', 'gold', 'purple', 'monochrome', 'custom')),
  accent_color text not null default '#10B981' check (accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  social_links jsonb not null default '[]'::jsonb
    check (
      jsonb_typeof(social_links) = 'array'
      and jsonb_array_length(social_links) <= 10
    ),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index teams_owner_user_id_idx on public.teams (owner_user_id);

create trigger teams_set_updated_at
  before update on public.teams
  for each row execute function public.set_updated_at();

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  profile_id uuid references public.profiles (id) on delete cascade,
  display_name text check (display_name is null or length(btrim(display_name)) between 1 and 80),
  role_group text not null check (length(btrim(role_group)) between 1 and 50),
  role_label text check (role_label is null or length(role_label) <= 60),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint team_members_unlinked_name_chk
    check (
      profile_id is not null
      or (display_name is not null and length(btrim(display_name)) between 1 and 80)
    )
);

create unique index team_members_team_profile_uidx
  on public.team_members (team_id, profile_id)
  where profile_id is not null;

create index team_members_team_sort_idx
  on public.team_members (team_id, role_group, sort_order);

create index team_members_profile_id_idx
  on public.team_members (profile_id);

-- ============================================================================
-- 7. AVAILABILITY CHECK RPCs (avoids RLS hiding taken draft handles/slugs)
-- ============================================================================
create or replace function public.is_handle_available(p_handle text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  normalized text;
begin
  if (select auth.uid()) is null then
    return false;
  end if;

  if p_handle is null then
    return false;
  end if;

  normalized := lower(btrim(p_handle));
  if normalized = ''
     or normalized !~ '^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$'
     or normalized like '%--%' then
    return false;
  end if;

  return not exists (
    select 1 from public.profiles where handle = normalized
  );
end;
$$;

create or replace function public.is_team_slug_available(p_slug text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  normalized text;
begin
  if (select auth.uid()) is null then
    return false;
  end if;

  if p_slug is null then
    return false;
  end if;

  normalized := lower(btrim(p_slug));
  if normalized = ''
     or normalized !~ '^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$'
     or normalized like '%--%' then
    return false;
  end if;

  return not exists (
    select 1 from public.teams where slug = normalized
  );
end;
$$;

revoke all on function public.is_handle_available(text) from public, anon, authenticated;
grant execute on function public.is_handle_available(text) to authenticated;

revoke all on function public.is_team_slug_available(text) from public, anon, authenticated;
grant execute on function public.is_team_slug_available(text) to authenticated;

-- ============================================================================
-- 8. GRANTS (explicit; required when tables are not auto-exposed to the Data API)
-- ============================================================================
grant select on public.profiles to anon, authenticated;
grant insert, update, delete on public.profiles to authenticated;

grant select on public.profile_stats to anon, authenticated;
grant insert, update, delete on public.profile_stats to authenticated;

grant select on public.profile_collection_items to anon, authenticated;
grant insert, update, delete on public.profile_collection_items to authenticated;

grant select on public.profile_photos to anon, authenticated;
grant insert, update, delete on public.profile_photos to authenticated;

grant select on public.profile_videos to anon, authenticated;
grant insert, update, delete on public.profile_videos to authenticated;

grant select on public.teams to anon, authenticated;
grant insert, update, delete on public.teams to authenticated;

grant select on public.team_members to anon, authenticated;
grant insert, update, delete on public.team_members to authenticated;

-- ============================================================================
-- 9. ROW-LEVEL SECURITY
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.profiles force row level security;
alter table public.profile_stats enable row level security;
alter table public.profile_stats force row level security;
alter table public.profile_collection_items enable row level security;
alter table public.profile_collection_items force row level security;
alter table public.profile_photos enable row level security;
alter table public.profile_photos force row level security;
alter table public.profile_videos enable row level security;
alter table public.profile_videos force row level security;
alter table public.teams enable row level security;
alter table public.teams force row level security;
alter table public.team_members enable row level security;
alter table public.team_members force row level security;

-- Profiles: public reads published; owner reads/writes own (enables draft preview)
create policy profiles_select
  on public.profiles for select to anon, authenticated
  using (is_published = true or user_id = (select auth.uid()));

create policy profiles_insert
  on public.profiles for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy profiles_update
  on public.profiles for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy profiles_delete
  on public.profiles for delete to authenticated
  using (user_id = (select auth.uid()));

-- Profile child tables share the same published-or-owner read / owner write pattern.
create policy profile_stats_select
  on public.profile_stats for select to anon, authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_stats.profile_id
        and (p.is_published = true or p.user_id = (select auth.uid()))
    )
  );

create policy profile_stats_insert
  on public.profile_stats for insert to authenticated
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = profile_stats.profile_id
        and p.user_id = (select auth.uid())
    )
  );

create policy profile_stats_update
  on public.profile_stats for update to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_stats.profile_id
        and p.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = profile_stats.profile_id
        and p.user_id = (select auth.uid())
    )
  );

create policy profile_stats_delete
  on public.profile_stats for delete to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_stats.profile_id
        and p.user_id = (select auth.uid())
    )
  );

create policy profile_collection_items_select
  on public.profile_collection_items for select to anon, authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_collection_items.profile_id
        and (p.is_published = true or p.user_id = (select auth.uid()))
    )
  );

create policy profile_collection_items_insert
  on public.profile_collection_items for insert to authenticated
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = profile_collection_items.profile_id
        and p.user_id = (select auth.uid())
    )
  );

create policy profile_collection_items_update
  on public.profile_collection_items for update to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_collection_items.profile_id
        and p.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = profile_collection_items.profile_id
        and p.user_id = (select auth.uid())
    )
  );

create policy profile_collection_items_delete
  on public.profile_collection_items for delete to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_collection_items.profile_id
        and p.user_id = (select auth.uid())
    )
  );

create policy profile_photos_select
  on public.profile_photos for select to anon, authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_photos.profile_id
        and (p.is_published = true or p.user_id = (select auth.uid()))
    )
  );

create policy profile_photos_insert
  on public.profile_photos for insert to authenticated
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = profile_photos.profile_id
        and p.user_id = (select auth.uid())
    )
  );

create policy profile_photos_update
  on public.profile_photos for update to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_photos.profile_id
        and p.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = profile_photos.profile_id
        and p.user_id = (select auth.uid())
    )
  );

create policy profile_photos_delete
  on public.profile_photos for delete to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_photos.profile_id
        and p.user_id = (select auth.uid())
    )
  );

create policy profile_videos_select
  on public.profile_videos for select to anon, authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_videos.profile_id
        and (p.is_published = true or p.user_id = (select auth.uid()))
    )
  );

create policy profile_videos_insert
  on public.profile_videos for insert to authenticated
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = profile_videos.profile_id
        and p.user_id = (select auth.uid())
    )
  );

create policy profile_videos_update
  on public.profile_videos for update to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_videos.profile_id
        and p.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = profile_videos.profile_id
        and p.user_id = (select auth.uid())
    )
  );

create policy profile_videos_delete
  on public.profile_videos for delete to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = profile_videos.profile_id
        and p.user_id = (select auth.uid())
    )
  );

-- Teams: public reads published; owner reads/writes own
create policy teams_select
  on public.teams for select to anon, authenticated
  using (is_published = true or owner_user_id = (select auth.uid()));

create policy teams_insert
  on public.teams for insert to authenticated
  with check (owner_user_id = (select auth.uid()));

create policy teams_update
  on public.teams for update to authenticated
  using (owner_user_id = (select auth.uid()))
  with check (owner_user_id = (select auth.uid()));

create policy teams_delete
  on public.teams for delete to authenticated
  using (owner_user_id = (select auth.uid()));

-- Team members: owner sees the full roster. Non-owners of a published team see
-- unlinked members and linked members whose profiles are published.
create policy team_members_select
  on public.team_members for select to anon, authenticated
  using (
    exists (
      select 1 from public.teams t
      where t.id = team_members.team_id
        and t.owner_user_id = (select auth.uid())
    )
    or (
      exists (
        select 1 from public.teams t
        where t.id = team_members.team_id
          and t.is_published = true
      )
      and (
        team_members.profile_id is null
        or exists (
          select 1 from public.profiles p
          where p.id = team_members.profile_id
            and p.is_published = true
        )
      )
    )
  );

create policy team_members_insert
  on public.team_members for insert to authenticated
  with check (
    exists (
      select 1 from public.teams t
      where t.id = team_members.team_id
        and t.owner_user_id = (select auth.uid())
    )
  );

create policy team_members_update
  on public.team_members for update to authenticated
  using (
    exists (
      select 1 from public.teams t
      where t.id = team_members.team_id
        and t.owner_user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.teams t
      where t.id = team_members.team_id
        and t.owner_user_id = (select auth.uid())
    )
  );

create policy team_members_delete
  on public.team_members for delete to authenticated
  using (
    exists (
      select 1 from public.teams t
      where t.id = team_members.team_id
        and t.owner_user_id = (select auth.uid())
    )
  );

-- ============================================================================
-- 10. STORAGE
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'public-media',
  'public-media',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy public_media_select
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'public-media');

create policy public_media_insert
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'public-media'
    and (storage.foldername(name))[1] in ('profiles', 'teams')
    and (storage.foldername(name))[2] = (select auth.uid())::text
  );

create policy public_media_update
  on storage.objects for update to authenticated
  using (
    bucket_id = 'public-media'
    and (storage.foldername(name))[1] in ('profiles', 'teams')
    and (storage.foldername(name))[2] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'public-media'
    and (storage.foldername(name))[1] in ('profiles', 'teams')
    and (storage.foldername(name))[2] = (select auth.uid())::text
  );

create policy public_media_delete
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'public-media'
    and (storage.foldername(name))[1] in ('profiles', 'teams')
    and (storage.foldername(name))[2] = (select auth.uid())::text
  );

-- RLS and availability checks for a throwaway local Postgres after applying
-- scripts/verify-migration.sql and supabase/migrations/0001_rostrkreds_v1.sql.

grant usage on schema public to anon, authenticated;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant execute on function public.is_handle_available(text) to authenticated;
grant execute on function public.is_team_slug_available(text) to authenticated;

insert into auth.users (id) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccccc')
on conflict do nothing;

-- Seed as table owner. FORCE RLS still applies, so set the owner JWT while inserting.
select set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', false);

insert into public.profiles (
  id, user_id, handle, display_name, age_confirmed_at, is_published
) values
  ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'alex-mercer', 'Alex Mercer', now(), true),
  ('33333333-3333-4333-8333-333333333333', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'jordan-hale', 'Jordan Hale', now(), false);

insert into public.teams (
  id, owner_user_id, slug, name, is_published
) values (
  '22222222-2222-4222-8222-222222222222',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  'apex-motorsport',
  'Apex Motorsport',
  true
);

insert into public.team_members (id, team_id, profile_id, display_name, role_group, sort_order) values
  ('f2111111-1111-4111-8111-111111111101', '22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111', 'Alex Mercer', 'Drivers', 0),
  ('f2111111-1111-4111-8111-111111111102', '22222222-2222-4222-8222-222222222222', '33333333-3333-4333-8333-333333333333', 'Jordan Hale', 'Drivers', 1),
  ('f2111111-1111-4111-8111-111111111103', '22222222-2222-4222-8222-222222222222', null, 'Samira Cole', 'Drivers', 2);

-- Anonymous / non-owner view of a published team
set role anon;
select set_config('request.jwt.claim.sub', '', false);

do $$
declare
  names text[];
begin
  select array_agg(display_name order by sort_order) into names from public.team_members;
  if names is distinct from array['Alex Mercer', 'Samira Cole'] then
    raise exception 'anon roster mismatch: %', names;
  end if;
end
$$;

reset role;

-- Team owner sees unpublished linked members too
set role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', false);

do $$
declare
  names text[];
begin
  select array_agg(display_name order by sort_order) into names from public.team_members;
  if names is distinct from array['Alex Mercer', 'Jordan Hale', 'Samira Cole'] then
    raise exception 'owner roster mismatch: %', names;
  end if;
end
$$;

-- Availability RPCs reject null, empty, and malformed values
do $$
begin
  if public.is_handle_available(null) is distinct from false then
    raise exception 'is_handle_available(null) should be false';
  end if;
  if public.is_handle_available('') is distinct from false then
    raise exception 'is_handle_available empty should be false';
  end if;
  if public.is_handle_available('NO') is distinct from false then
    raise exception 'is_handle_available malformed should be false';
  end if;
  if public.is_handle_available('alex--mercer') is distinct from false then
    raise exception 'is_handle_available consecutive hyphens should be false';
  end if;
  if public.is_handle_available('fresh-handle') is distinct from true then
    raise exception 'is_handle_available unused valid handle should be true';
  end if;
  if public.is_handle_available('alex-mercer') is distinct from false then
    raise exception 'is_handle_available taken handle should be false';
  end if;

  if public.is_team_slug_available(null) is distinct from false then
    raise exception 'is_team_slug_available(null) should be false';
  end if;
  if public.is_team_slug_available('') is distinct from false then
    raise exception 'is_team_slug_available empty should be false';
  end if;
  if public.is_team_slug_available('-bad') is distinct from false then
    raise exception 'is_team_slug_available malformed should be false';
  end if;
  if public.is_team_slug_available('fresh-team') is distinct from true then
    raise exception 'is_team_slug_available unused valid slug should be true';
  end if;
end
$$;

reset role;

select 'rls-and-rpc-ok' as result;

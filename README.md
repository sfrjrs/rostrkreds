# RostrKreds V1 (POC)

18+ multi-tenant self-promotion platform. Individuals publish `/p/[handle]`; teams and bands publish `/t/[slug]`.

Stack: Next.js (TypeScript, App Router) + Supabase (Auth, Postgres with forced RLS, Storage).

## Local development

1. Create a Supabase project. Do **not** put a service-role key in this app.
2. Copy environment variables:

```bash
cp .env.example .env.local
```

3. Fill in:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (legacy anon key also works) |
| `NEXT_PUBLIC_APP_URL` | Canonical origin, e.g. `http://localhost:3000` |

4. Install and run:

```bash
npm install
npm run dev
```

If Supabase env vars are missing, the app starts in sample-data mode so you can review `/p/alex-mercer`, `/t/apex-motorsport`, and `/dashboard` without a backend.

## Database migrations

The full V1 schema lives in `supabase/migrations/0001_rostrkreds_v1.sql`. Hero focal-point columns are added by `supabase/migrations/0002_hero_focal_point.sql`.

**Apply `0002_hero_focal_point.sql` before deploying the hero repositioning code.** The editor and public pages read `hero_focal_x` / `hero_focal_y` on `profiles` and `teams`.

With the [Supabase CLI](https://supabase.com/docs/guides/cli) linked to your project:

```bash
supabase db push
```

Or apply the SQL in the Supabase SQL editor. The migrations:

- Creates profiles, stats, collection items, photos, videos, teams, and team members
- Allows unlinked roster members (`team_members.profile_id` nullable + `display_name`)
- Enables and forces RLS on every table, using `(select auth.uid())` for initPlan caching
- Adds explicit table grants for the Data API
- Creates the `public-media` storage bucket and owner-scoped write policies
- Adds `is_handle_available` / `is_team_slug_available` RPCs
- `0002_hero_focal_point.sql` adds non-null `hero_focal_x` / `hero_focal_y` columns (default 50) with 0–100 check constraints on `profiles` and `teams`

To verify the SQL locally against Postgres (storage/auth stubs required outside Supabase):

```bash
# example using a throwaway database
createdb rostrkreds_v1
psql rostrkreds_v1 -f supabase/migrations/0001_rostrkreds_v1.sql
psql rostrkreds_v1 -f supabase/migrations/0002_hero_focal_point.sql
```

On a plain Postgres install, create stub `auth` and `storage` schemas first. See the verification notes in the pull request for the stub script used during development.

## Scripts

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Security notes

- Sessions use `@supabase/ssr` cookies. Authorization is enforced by Postgres RLS.
- Signup requires an 18+ confirmation checkbox. The server rejects `ageConfirmed !== true` and persists `profiles.age_confirmed_at`.
- Social links allow only `https://` (or `mailto:` for email). YouTube values are stored as 11-character ids and embedded from `youtube-nocookie.com`.
- Caps: 8 stats, 12 reels, 24 photos, 20 showcase items, 12 spec rows, 10 social links.

## Sample routes

- `/` landing
- `/login`, `/signup`, `/onboarding`
- `/p/alex-mercer` sample public profile (demo mode)
- `/t/apex-motorsport` sample team roster (demo mode)
- `/dashboard` light-mode editor

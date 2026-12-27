export const RESERVED_SLUGS = [
  "admin",
  "api",
  "app",
  "auth",
  "billing",
  "blog",
  "contact",
  "dashboard",
  "explore",
  "help",
  "home",
  "legal",
  "login",
  "logout",
  "new",
  "onboarding",
  "p",
  "pricing",
  "privacy",
  "profile",
  "profiles",
  "rostrkreds",
  "search",
  "settings",
  "signup",
  "status",
  "support",
  "t",
  "team",
  "teams",
  "terms",
  "www",
] as const;

const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;

export function normalizeSlug(value: string): string {
  return value.trim().toLowerCase();
}

export type SlugValidation =
  | { ok: true; value: string }
  | { ok: false; error: string };

export function validateSlug(raw: string, kind: "handle" | "slug" = "handle"): SlugValidation {
  const value = normalizeSlug(raw);
  const noun = kind === "handle" ? "Handle" : "Slug";

  if (value.length < 3 || value.length > 30) {
    return { ok: false, error: `${noun} must be 3–30 characters.` };
  }
  if (!SLUG_PATTERN.test(value)) {
    return {
      ok: false,
      error: `${noun} may use lowercase letters, numbers, and hyphens, and cannot start or end with a hyphen.`,
    };
  }
  if (value.includes("--")) {
    return { ok: false, error: `${noun} cannot contain consecutive hyphens.` };
  }
  if ((RESERVED_SLUGS as readonly string[]).includes(value)) {
    return { ok: false, error: `${noun} is reserved.` };
  }
  return { ok: true, value };
}

export function isReservedSlug(value: string): boolean {
  return (RESERVED_SLUGS as readonly string[]).includes(normalizeSlug(value));
}

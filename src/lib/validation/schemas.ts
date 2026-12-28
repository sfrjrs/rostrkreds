import { z } from "zod";
import { CAPS } from "@/lib/caps";
import { ROLE_PRESETS } from "@/lib/presets/role-presets";
import { SOCIAL_PLATFORMS, validateSocialUrl } from "@/lib/validation/links";
import { validateSlug } from "@/lib/validation/slugs";
import { extractYoutubeId } from "@/lib/validation/youtube";
import { normalizeHex } from "@/lib/theme/contrast";

export const handleSchema = z.string().transform((value, ctx) => {
  const result = validateSlug(value, "handle");
  if (!result.ok) {
    ctx.addIssue({ code: "custom", message: result.error });
    return z.NEVER;
  }
  return result.value;
});

export const teamSlugSchema = z.string().transform((value, ctx) => {
  const result = validateSlug(value, "slug");
  if (!result.ok) {
    ctx.addIssue({ code: "custom", message: result.error });
    return z.NEVER;
  }
  return result.value;
});

export const hexColorSchema = z.string().transform((value, ctx) => {
  const normalized = normalizeHex(value);
  if (!normalized) {
    ctx.addIssue({ code: "custom", message: "Enter a hex color like #E11D48." });
    return z.NEVER;
  }
  return normalized;
});

export const socialLinkSchema = z
  .object({
    id: z.string().min(1),
    platform: z.enum(SOCIAL_PLATFORMS),
    label: z.string().max(40),
    url: z.string().min(1),
  })
  .superRefine((link, ctx) => {
    const result = validateSocialUrl(link.platform, link.url);
    if (!result.ok) {
      ctx.addIssue({ code: "custom", message: result.error, path: ["url"] });
    }
  });

export const socialLinksSchema = z.array(socialLinkSchema).max(CAPS.socialLinks);

export const specRowSchema = z.object({
  label: z.string().trim().min(1).max(40),
  value: z.string().trim().min(1).max(80),
});

export const specsSchema = z.array(specRowSchema).max(CAPS.specRows);

export const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(72),
  ageConfirmed: z.literal(true, { error: "Confirm that you are 18 or older." }),
});

export const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const createProfileSchema = z.object({
  handle: handleSchema,
  displayName: z.string().trim().min(1, "Display name is required.").max(80),
  rolePreset: z.enum(ROLE_PRESETS),
  ageConfirmed: z.boolean().optional(),
});

export const updateProfileSchema = z.object({
  handle: handleSchema.optional(),
  displayName: z.string().trim().min(1, "Display name is required.").max(80),
  rolePreset: z.enum(ROLE_PRESETS),
  tagline: z.string().max(140).nullable(),
  location: z.string().max(80).nullable(),
  bio: z.string().max(1500).nullable(),
  collectionTitle: z.string().max(60).nullable().optional(),
});

export const themeSchema = z.object({
  themeMode: z.enum(["light", "dark"]),
  accentPreset: z.enum([
    "track-red",
    "emerald",
    "cobalt",
    "gold",
    "purple",
    "monochrome",
    "custom",
  ]),
  accentColor: hexColorSchema,
});

export const statSchema = z.object({
  id: z.string().uuid().optional(),
  label: z.string().trim().min(1).max(50),
  value: z.string().trim().min(1).max(80),
});

export const collectionItemSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(100),
  category: z.string().max(60).nullable(),
  note: z.string().max(500).nullable(),
  photoPath: z.string().nullable().optional(),
  specs: specsSchema,
});

export const videoInputSchema = z.object({
  urlOrId: z.string().min(1),
  title: z.string().trim().min(1).max(100),
  caption: z.string().max(240).nullable().optional(),
}).transform((value, ctx) => {
  const id = extractYoutubeId(value.urlOrId);
  if (!id) {
    ctx.addIssue({ code: "custom", message: "Enter a valid YouTube URL or 11-character video id." });
    return z.NEVER;
  }
  return { ...value, youtubeVideoId: id };
});

export const createTeamSchema = z.object({
  slug: teamSlugSchema,
  name: z.string().trim().min(1, "Team name is required.").max(80),
  category: z.string().max(60).nullable().optional(),
});

export const updateTeamSchema = z.object({
  slug: teamSlugSchema.optional(),
  name: z.string().trim().min(1, "Team name is required.").max(80),
  category: z.string().max(60).nullable(),
  tagline: z.string().max(140).nullable(),
  location: z.string().max(80).nullable(),
  description: z.string().max(1500).nullable(),
});

export const heroFocalSchema = z.object({
  x: z.number().finite().min(0, "Focal point must be between 0 and 100.").max(100, "Focal point must be between 0 and 100."),
  y: z.number().finite().min(0, "Focal point must be between 0 and 100.").max(100, "Focal point must be between 0 and 100."),
});

export const teamMemberSchema = z.object({
  teamId: z.string().uuid(),
  profileHandle: z.string().optional(),
  displayName: z.string().trim().max(80).optional(),
  roleGroup: z.string().trim().min(1).max(50),
  roleLabel: z.string().max(60).nullable().optional(),
});

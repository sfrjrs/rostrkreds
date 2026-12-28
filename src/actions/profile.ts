"use server";

import { revalidatePath } from "next/cache";
import { isDemoMode } from "@/lib/env";
import { requireProfile, requireUser } from "@/lib/auth";
import { ROLE_PRESET_META } from "@/lib/presets/role-presets";
import { createClient } from "@/lib/supabase/server";
import { emptyToNull } from "@/lib/utils";
import {
  createProfileSchema,
  heroFocalSchema,
  socialLinksSchema,
  themeSchema,
  updateProfileSchema,
} from "@/lib/validation/schemas";
import { centeredFocal } from "@/lib/hero-focal";
import { patchDemoProfile, setDemoHeroPath } from "@/lib/demo/store";
import type { ActionResult } from "@/types/domain";
import type { SocialLink } from "@/lib/validation/links";

export async function createProfile(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = createProfileSchema.safeParse({
    handle: String(formData.get("handle") ?? ""),
    displayName: String(formData.get("displayName") ?? ""),
    rolePreset: String(formData.get("rolePreset") ?? "general"),
    ageConfirmed: formData.get("ageConfirmed") === "on" || formData.get("ageConfirmed") === "true",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  }
  if (isDemoMode()) return { ok: true };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const meta = auth.user?.user_metadata ?? {};
  const confirmed = meta.age_confirmed === true || parsed.data.ageConfirmed === true;
  if (!confirmed) {
    return { ok: false, error: "Confirm that you are 18 or older." };
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .insert({
      user_id: user.id,
      handle: parsed.data.handle,
      display_name: parsed.data.displayName,
      role_preset: parsed.data.rolePreset,
      age_confirmed_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  if (error || !profile) return { ok: false, error: error?.message ?? "Could not create profile." };

  const seeds = ROLE_PRESET_META[parsed.data.rolePreset].stats.map((label, index) => ({
    profile_id: profile.id,
    label,
    value: "—",
    sort_order: index,
  }));
  await supabase.from("profile_stats").insert(seeds);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function updateProfile(input: {
  handle?: string;
  displayName: string;
  rolePreset: "racer" | "musician" | "athlete" | "general";
  tagline: string | null;
  location: string | null;
  bio: string | null;
  collectionTitle?: string | null;
}): Promise<ActionResult> {
  const { profile } = await requireProfile();
  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  if (isDemoMode()) return { ok: true };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      handle: parsed.data.handle ?? profile.handle,
      display_name: parsed.data.displayName,
      role_preset: parsed.data.rolePreset,
      tagline: emptyToNull(parsed.data.tagline),
      location: emptyToNull(parsed.data.location),
      bio: emptyToNull(parsed.data.bio),
      collection_title: emptyToNull(parsed.data.collectionTitle ?? profile.collection_title),
    })
    .eq("id", profile.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/p/${parsed.data.handle ?? profile.handle}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function togglePublish(next: boolean): Promise<ActionResult> {
  const { profile } = await requireProfile();
  if (!profile.display_name || !profile.handle) {
    return { ok: false, error: "Add a display name and handle before publishing." };
  }
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ is_published: next }).eq("id", profile.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/p/${profile.handle}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function updateTheme(input: {
  themeMode: "light" | "dark";
  accentPreset: string;
  accentColor: string;
}): Promise<ActionResult> {
  const { profile } = await requireProfile();
  const parsed = themeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the theme." };
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      theme_mode: parsed.data.themeMode,
      accent_preset: parsed.data.accentPreset,
      accent_color: parsed.data.accentColor,
    })
    .eq("id", profile.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true };
}

export async function updateSocialLinks(links: SocialLink[]): Promise<ActionResult> {
  const { profile } = await requireProfile();
  const parsed = socialLinksSchema.safeParse(links);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the links." };
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ social_links: parsed.data }).eq("id", profile.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true };
}

export async function saveMediaPath(
  field: "avatar_path" | "hero_path",
  path: string | null,
): Promise<ActionResult> {
  const { profile } = await requireProfile();
  const focal = centeredFocal();
  if (isDemoMode()) {
    if (field === "hero_path") {
      setDemoHeroPath("profile", path);
    } else {
      patchDemoProfile({ avatar_path: path });
    }
    return { ok: true };
  }
  const supabase = await createClient();
  const previous = profile[field];
  const patch =
    field === "hero_path"
      ? { hero_path: path, hero_focal_x: focal.x, hero_focal_y: focal.y }
      : { avatar_path: path };
  const { error } = await supabase.from("profiles").update(patch).eq("id", profile.id);
  if (error) return { ok: false, error: error.message };
  if (previous && previous !== path && !previous.startsWith("data:") && !previous.startsWith("/")) {
    await supabase.storage.from("public-media").remove([previous]);
  }
  revalidatePath(`/p/${profile.handle}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function updateHeroFocal(input: { x: number; y: number }): Promise<ActionResult> {
  const { profile } = await requireProfile();
  const parsed = heroFocalSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Focal point must be between 0 and 100." };
  }
  if (isDemoMode()) {
    patchDemoProfile({ hero_focal_x: parsed.data.x, hero_focal_y: parsed.data.y });
    return { ok: true };
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ hero_focal_x: parsed.data.x, hero_focal_y: parsed.data.y })
    .eq("id", profile.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/p/${profile.handle}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

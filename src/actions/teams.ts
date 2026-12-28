"use server";

import { revalidatePath } from "next/cache";
import { isDemoMode } from "@/lib/env";
import { requireUser } from "@/lib/auth";
import { DEMO_LINKED_PROFILES, DEMO_TEAM_MEMBERS } from "@/lib/demo/sample-data";
import { createClient } from "@/lib/supabase/server";
import { emptyToNull } from "@/lib/utils";
import { validateSlug } from "@/lib/validation/slugs";
import {
  createTeamSchema,
  heroFocalSchema,
  socialLinksSchema,
  teamMemberSchema,
  themeSchema,
  updateTeamSchema,
} from "@/lib/validation/schemas";
import { centeredFocal } from "@/lib/hero-focal";
import { getDemoTeam, patchDemoTeam, setDemoHeroPath } from "@/lib/demo/store";
import type { ActionResult, TeamMemberRecord } from "@/types/domain";
import type { SocialLink } from "@/lib/validation/links";

async function requireOwnedTeam(teamId: string) {
  const user = await requireUser();
  if (isDemoMode()) {
    const demoTeam = getDemoTeam();
    return {
      user,
      team: {
        id: teamId,
        slug: demoTeam.slug,
        owner_user_id: user.id,
        logo_path: demoTeam.logo_path,
        hero_path: demoTeam.hero_path,
      },
    };
  }
  const supabase = await createClient();
  const { data: team } = await supabase.from("teams").select("*").eq("id", teamId).maybeSingle();
  if (!team || team.owner_user_id !== user.id) {
    throw new Error("Team not found.");
  }
  return { user, team };
}

export async function createTeam(formData: FormData): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = createTeamSchema.safeParse({
    slug: String(formData.get("slug") ?? ""),
    name: String(formData.get("name") ?? ""),
    category: String(formData.get("category") ?? "") || null,
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  if (isDemoMode()) return { ok: true, data: { id: "demo-team" } };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("teams")
    .insert({
      owner_user_id: user.id,
      slug: parsed.data.slug,
      name: parsed.data.name,
      category: emptyToNull(parsed.data.category ?? null),
    })
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: error?.message ?? "Could not create team." };
  revalidatePath("/dashboard/teams");
  return { ok: true, data: { id: data.id } };
}

export async function updateTeam(
  teamId: string,
  input: {
    slug?: string;
    name: string;
    category: string | null;
    tagline: string | null;
    location: string | null;
    description: string | null;
  },
): Promise<ActionResult> {
  const { team } = await requireOwnedTeam(teamId);
  const parsed = updateTeamSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase
    .from("teams")
    .update({
      slug: parsed.data.slug ?? team.slug,
      name: parsed.data.name,
      category: emptyToNull(parsed.data.category),
      tagline: emptyToNull(parsed.data.tagline),
      location: emptyToNull(parsed.data.location),
      description: emptyToNull(parsed.data.description),
    })
    .eq("id", teamId);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/t/${parsed.data.slug ?? team.slug}`);
  return { ok: true };
}

export async function toggleTeamPublish(teamId: string, next: boolean): Promise<ActionResult> {
  const { team } = await requireOwnedTeam(teamId);
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase.from("teams").update({ is_published: next }).eq("id", teamId);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/t/${team.slug}`);
  return { ok: true };
}

export async function deleteTeam(teamId: string): Promise<ActionResult> {
  await requireOwnedTeam(teamId);
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase.from("teams").delete().eq("id", teamId);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard/teams");
  return { ok: true };
}

export async function updateTeamTheme(
  teamId: string,
  input: { themeMode: "light" | "dark"; accentPreset: string; accentColor: string },
): Promise<ActionResult> {
  const { team } = await requireOwnedTeam(teamId);
  const parsed = themeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the theme." };
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase
    .from("teams")
    .update({
      theme_mode: parsed.data.themeMode,
      accent_preset: parsed.data.accentPreset,
      accent_color: parsed.data.accentColor,
    })
    .eq("id", teamId);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/t/${team.slug}`);
  return { ok: true };
}

export async function updateTeamSocialLinks(teamId: string, links: SocialLink[]): Promise<ActionResult> {
  const { team } = await requireOwnedTeam(teamId);
  const parsed = socialLinksSchema.safeParse(links);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the links." };
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase.from("teams").update({ social_links: parsed.data }).eq("id", teamId);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/t/${team.slug}`);
  return { ok: true };
}

export async function addTeamMember(input: {
  teamId: string;
  profileHandle?: string;
  displayName?: string;
  roleGroup: string;
  roleLabel?: string | null;
}): Promise<ActionResult<TeamMemberRecord>> {
  await requireOwnedTeam(input.teamId);
  const parsed = teamMemberSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the member." };

  if (isDemoMode()) {
    let profileId: string | null = null;
    let displayName = parsed.data.displayName?.trim() || null;
    if (parsed.data.profileHandle) {
      const slug = validateSlug(parsed.data.profileHandle, "handle");
      if (!slug.ok) return { ok: false, error: slug.error };
      const match = Object.entries(DEMO_LINKED_PROFILES).find(([, profile]) => profile.handle === slug.value);
      if (!match) return { ok: false, error: "No published profile uses that handle." };
      profileId = match[0];
      displayName = match[1].display_name;
      if (DEMO_TEAM_MEMBERS.some((member) => member.profile_id === profileId)) {
        return { ok: false, error: "That profile is already on this roster." };
      }
    } else if (!displayName) {
      return { ok: false, error: "Enter a profile handle or a display name for an unlinked member." };
    }
    return {
      ok: true,
      data: {
        id: crypto.randomUUID(),
        team_id: input.teamId,
        profile_id: profileId,
        display_name: displayName,
        role_group: parsed.data.roleGroup,
        role_label: emptyToNull(parsed.data.roleLabel ?? null),
        sort_order: 0,
      },
    };
  }

  const supabase = await createClient();
  let profileId: string | null = null;
  let displayName = parsed.data.displayName?.trim() || null;

  if (parsed.data.profileHandle) {
    const slug = validateSlug(parsed.data.profileHandle, "handle");
    if (!slug.ok) return { ok: false, error: slug.error };
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, display_name, is_published")
      .eq("handle", slug.value)
      .maybeSingle();
    if (!profile) return { ok: false, error: "No published profile uses that handle." };
    profileId = profile.id;
    displayName = profile.display_name;
  } else if (!displayName) {
    return { ok: false, error: "Enter a profile handle or a display name for an unlinked member." };
  }

  const { count } = await supabase
    .from("team_members")
    .select("id", { count: "exact", head: true })
    .eq("team_id", input.teamId);

  const { data, error } = await supabase
    .from("team_members")
    .insert({
      team_id: input.teamId,
      profile_id: profileId,
      display_name: displayName,
      role_group: parsed.data.roleGroup,
      role_label: emptyToNull(parsed.data.roleLabel ?? null),
      sort_order: count ?? 0,
    })
    .select("*")
    .single();
  if (error || !data) return { ok: false, error: error?.message ?? "Could not add member." };
  revalidatePath("/dashboard/teams");
  return { ok: true, data: data as TeamMemberRecord };
}

export async function updateTeamMember(input: {
  id: string;
  teamId: string;
  roleGroup: string;
  roleLabel: string | null;
  displayName?: string | null;
}): Promise<ActionResult> {
  await requireOwnedTeam(input.teamId);
  if (!input.roleGroup.trim()) return { ok: false, error: "Role group is required." };
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase
    .from("team_members")
    .update({
      role_group: input.roleGroup.trim(),
      role_label: emptyToNull(input.roleLabel),
      display_name: emptyToNull(input.displayName ?? null),
    })
    .eq("id", input.id)
    .eq("team_id", input.teamId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function removeTeamMember(teamId: string, id: string): Promise<ActionResult> {
  await requireOwnedTeam(teamId);
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase.from("team_members").delete().eq("id", id).eq("team_id", teamId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function reorderTeamMembers(teamId: string, ids: string[]): Promise<ActionResult> {
  await requireOwnedTeam(teamId);
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  for (const [index, id] of ids.entries()) {
    const { error } = await supabase
      .from("team_members")
      .update({ sort_order: index })
      .eq("id", id)
      .eq("team_id", teamId);
    if (error) return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function saveTeamMediaPath(
  teamId: string,
  field: "logo_path" | "hero_path",
  path: string | null,
): Promise<ActionResult> {
  const { team } = await requireOwnedTeam(teamId);
  const focal = centeredFocal();
  if (isDemoMode()) {
    if (field === "hero_path") {
      setDemoHeroPath("team", path);
    } else {
      patchDemoTeam({ logo_path: path });
    }
    return { ok: true };
  }
  const supabase = await createClient();
  const previous = team[field as "logo_path" | "hero_path"];
  const patch =
    field === "hero_path"
      ? { hero_path: path, hero_focal_x: focal.x, hero_focal_y: focal.y }
      : { logo_path: path };
  const { error } = await supabase.from("teams").update(patch).eq("id", teamId);
  if (error) return { ok: false, error: error.message };
  if (previous && previous !== path && !previous.startsWith("data:") && !previous.startsWith("/")) {
    await supabase.storage.from("public-media").remove([previous]);
  }
  revalidatePath(`/t/${team.slug}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function updateTeamHeroFocal(
  teamId: string,
  input: { x: number; y: number },
): Promise<ActionResult> {
  const { team } = await requireOwnedTeam(teamId);
  const parsed = heroFocalSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Focal point must be between 0 and 100." };
  }
  if (isDemoMode()) {
    patchDemoTeam({ hero_focal_x: parsed.data.x, hero_focal_y: parsed.data.y });
    return { ok: true };
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("teams")
    .update({ hero_focal_x: parsed.data.x, hero_focal_y: parsed.data.y })
    .eq("id", teamId);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/t/${team.slug}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

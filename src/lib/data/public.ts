import { isDemoMode } from "@/lib/env";
import {
  DEMO_COLLECTION,
  DEMO_PHOTOS,
  DEMO_PUBLIC_MEMBERS,
  DEMO_STATS,
  DEMO_VIDEOS,
} from "@/lib/demo/sample-data";
import { getDemoProfile, getDemoTeam } from "@/lib/demo/store";
import { readFocal } from "@/lib/hero-focal";
import { createClient } from "@/lib/supabase/server";
import type {
  CollectionItem,
  ProfilePhoto,
  ProfileRecord,
  ProfileStat,
  ProfileVideo,
  PublicMember,
  PublicProfilePage,
  PublicTeamPage,
  TeamMemberRecord,
  TeamRecord,
} from "@/types/domain";
import type { SocialLink } from "@/lib/validation/links";

function asSocialLinks(value: unknown): SocialLink[] {
  return Array.isArray(value) ? (value as SocialLink[]) : [];
}

function asSpecs(value: unknown): CollectionItem["specs"] {
  return Array.isArray(value) ? (value as CollectionItem["specs"]) : [];
}

async function currentUserId(): Promise<string | null> {
  if (isDemoMode()) return getDemoProfile().user_id;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  return typeof sub === "string" ? sub : null;
}

export async function loadPublicProfile(handle: string): Promise<PublicProfilePage | null> {
  const normalized = handle.trim().toLowerCase();

  if (isDemoMode()) {
    const demoProfile = getDemoProfile();
    if (normalized !== demoProfile.handle) return null;
    return {
      profile: demoProfile,
      stats: DEMO_STATS,
      collection: DEMO_COLLECTION,
      photos: DEMO_PHOTOS,
      videos: DEMO_VIDEOS,
      isOwner: true,
      isDraftPreview: false,
    };
  }

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("handle", normalized)
    .maybeSingle();

  if (!profile) return null;

  const viewerId = await currentUserId();
  const isOwner = viewerId === profile.user_id;
  if (!profile.is_published && !isOwner) return null;

  const profileId = profile.id as string;
  const [{ data: stats }, { data: collection }, { data: photos }, { data: videos }] = await Promise.all([
    supabase.from("profile_stats").select("*").eq("profile_id", profileId).order("sort_order"),
    supabase.from("profile_collection_items").select("*").eq("profile_id", profileId).order("sort_order"),
    supabase.from("profile_photos").select("*").eq("profile_id", profileId).order("sort_order"),
    supabase.from("profile_videos").select("*").eq("profile_id", profileId).order("sort_order"),
  ]);

  return {
    profile: {
      ...(profile as ProfileRecord),
      social_links: asSocialLinks(profile.social_links),
      hero_focal_x: readFocal((profile as ProfileRecord).hero_focal_x),
      hero_focal_y: readFocal((profile as ProfileRecord).hero_focal_y),
    },
    stats: (stats ?? []) as ProfileStat[],
    collection: ((collection ?? []) as CollectionItem[]).map((item) => ({
      ...item,
      specs: asSpecs(item.specs),
    })),
    photos: (photos ?? []) as ProfilePhoto[],
    videos: (videos ?? []) as ProfileVideo[],
    isOwner,
    isDraftPreview: !profile.is_published && isOwner,
  };
}

export async function loadPublicTeam(slug: string): Promise<PublicTeamPage | null> {
  const normalized = slug.trim().toLowerCase();

  if (isDemoMode()) {
    const demoTeam = getDemoTeam();
    if (normalized !== demoTeam.slug) return null;
    return {
      team: demoTeam,
      members: DEMO_PUBLIC_MEMBERS,
      isOwner: true,
      isDraftPreview: false,
    };
  }

  const supabase = await createClient();
  const { data: team } = await supabase.from("teams").select("*").eq("slug", normalized).maybeSingle();
  if (!team) return null;

  const viewerId = await currentUserId();
  const isOwner = viewerId === team.owner_user_id;
  if (!team.is_published && !isOwner) return null;

  const { data: members } = await supabase
    .from("team_members")
    .select("*")
    .eq("team_id", team.id)
    .order("sort_order");

  const rows = (members ?? []) as TeamMemberRecord[];
  const profileIds = rows.map((row) => row.profile_id).filter((id): id is string => Boolean(id));
  const { data: profiles } = profileIds.length
    ? await supabase
        .from("profiles")
        .select("id, handle, display_name, tagline, avatar_path, is_published")
        .in("id", profileIds)
    : { data: [] };

  const profileMap = new Map(
    ((profiles ?? []) as Array<{
      id: string;
      handle: string;
      display_name: string;
      tagline: string | null;
      avatar_path: string | null;
      is_published: boolean;
    }>).map((profile) => [profile.id, profile]),
  );

  const publicMembers: PublicMember[] = [];
  for (const row of rows) {
    if (!row.profile_id) {
      publicMembers.push({
        id: row.id,
        displayName: row.display_name || "Member",
        handle: null,
        roleGroup: row.role_group,
        roleLabel: row.role_label,
        tagline: null,
        avatarPath: null,
        linked: false,
        published: false,
      });
      continue;
    }

    const profile = profileMap.get(row.profile_id);
    if (!profile) {
      // Linked unpublished profiles stay hidden for non-owners via RLS.
      continue;
    }
    if (!profile.is_published && !isOwner) continue;

    publicMembers.push({
      id: row.id,
      displayName: profile.display_name,
      handle: profile.is_published ? profile.handle : null,
      roleGroup: row.role_group,
      roleLabel: row.role_label,
      tagline: profile.tagline,
      avatarPath: profile.avatar_path,
      linked: profile.is_published,
      published: profile.is_published,
    });
  }

  return {
    team: {
      ...(team as TeamRecord),
      social_links: asSocialLinks(team.social_links),
      hero_focal_x: readFocal((team as TeamRecord).hero_focal_x),
      hero_focal_y: readFocal((team as TeamRecord).hero_focal_y),
    },
    members: publicMembers,
    isOwner,
    isDraftPreview: !team.is_published && isOwner,
  };
}

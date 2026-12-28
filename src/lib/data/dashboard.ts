import { isDemoMode } from "@/lib/env";
import { requireProfile, requireUser } from "@/lib/auth";
import {
  DEMO_COLLECTION,
  DEMO_PHOTOS,
  DEMO_STATS,
  DEMO_TEAM_MEMBERS,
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
  TeamMemberRecord,
  TeamRecord,
} from "@/types/domain";
import type { SocialLink } from "@/lib/validation/links";

export type DashboardProfileData = {
  profile: ProfileRecord;
  stats: ProfileStat[];
  collection: CollectionItem[];
  photos: ProfilePhoto[];
  videos: ProfileVideo[];
  teams: TeamRecord[];
};

export async function loadDashboardProfile(): Promise<DashboardProfileData> {
  const { profile } = await requireProfile();
  if (isDemoMode()) {
    return {
      profile: getDemoProfile(),
      stats: DEMO_STATS,
      collection: DEMO_COLLECTION,
      photos: DEMO_PHOTOS,
      videos: DEMO_VIDEOS,
      teams: [getDemoTeam()],
    };
  }

  const supabase = await createClient();
  const [{ data: stats }, { data: collection }, { data: photos }, { data: videos }, { data: teams }] =
    await Promise.all([
      supabase.from("profile_stats").select("*").eq("profile_id", profile.id).order("sort_order"),
      supabase.from("profile_collection_items").select("*").eq("profile_id", profile.id).order("sort_order"),
      supabase.from("profile_photos").select("*").eq("profile_id", profile.id).order("sort_order"),
      supabase.from("profile_videos").select("*").eq("profile_id", profile.id).order("sort_order"),
      supabase.from("teams").select("*").eq("owner_user_id", profile.user_id).order("created_at"),
    ]);

  return {
    profile: normalizeProfile(profile as ProfileRecord),
    stats: (stats ?? []) as ProfileStat[],
    collection: ((collection ?? []) as CollectionItem[]).map((item) => ({
      ...item,
      specs: Array.isArray(item.specs) ? item.specs : [],
    })),
    photos: (photos ?? []) as ProfilePhoto[],
    videos: (videos ?? []) as ProfileVideo[],
    teams: ((teams ?? []) as TeamRecord[]).map(normalizeTeam),
  };
}

export async function loadOwnedTeams(): Promise<TeamRecord[]> {
  const user = await requireUser();
  if (isDemoMode()) return [getDemoTeam()];
  const supabase = await createClient();
  const { data } = await supabase.from("teams").select("*").eq("owner_user_id", user.id).order("created_at");
  return ((data ?? []) as TeamRecord[]).map((team) => ({
    ...team,
    social_links: (team.social_links ?? []) as SocialLink[],
  }));
}

export async function loadTeamEditor(teamId: string): Promise<{ team: TeamRecord; members: TeamMemberRecord[] } | null> {
  const user = await requireUser();
  if (isDemoMode()) {
    const team = getDemoTeam();
    if (teamId !== team.id && teamId !== "demo-team") return { team, members: DEMO_TEAM_MEMBERS };
    return { team, members: DEMO_TEAM_MEMBERS };
  }
  const supabase = await createClient();
  const { data: team } = await supabase.from("teams").select("*").eq("id", teamId).maybeSingle();
  if (!team || team.owner_user_id !== user.id) return null;
  const { data: members } = await supabase
    .from("team_members")
    .select("*")
    .eq("team_id", teamId)
    .order("sort_order");
  return {
    team: normalizeTeam(team as TeamRecord),
    members: (members ?? []) as TeamMemberRecord[],
  };
}

function normalizeProfile(profile: ProfileRecord): ProfileRecord {
  return {
    ...profile,
    social_links: (profile.social_links ?? []) as SocialLink[],
    hero_focal_x: readFocal(profile.hero_focal_x),
    hero_focal_y: readFocal(profile.hero_focal_y),
  };
}

function normalizeTeam(team: TeamRecord): TeamRecord {
  return {
    ...team,
    social_links: (team.social_links ?? []) as SocialLink[],
    hero_focal_x: readFocal(team.hero_focal_x),
    hero_focal_y: readFocal(team.hero_focal_y),
  };
}

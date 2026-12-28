import type { SocialLink } from "@/lib/validation/links";
import type { RolePreset } from "@/lib/presets/role-presets";
import type { AccentPresetId, ThemeMode } from "@/lib/theme/presets";

export type SpecRow = { label: string; value: string };

export type ProfileRecord = {
  id: string;
  user_id: string;
  handle: string;
  display_name: string;
  role_preset: RolePreset;
  tagline: string | null;
  location: string | null;
  bio: string | null;
  avatar_path: string | null;
  hero_path: string | null;
  hero_focal_x: number;
  hero_focal_y: number;
  theme_mode: ThemeMode;
  accent_preset: AccentPresetId;
  accent_color: string;
  collection_title: string | null;
  social_links: SocialLink[];
  is_published: boolean;
  age_confirmed_at: string;
  created_at: string;
  updated_at: string;
};

export type ProfileStat = {
  id: string;
  profile_id: string;
  label: string;
  value: string;
  sort_order: number;
};

export type CollectionItem = {
  id: string;
  profile_id: string;
  title: string;
  category: string | null;
  note: string | null;
  photo_path: string | null;
  specs: SpecRow[];
  sort_order: number;
};

export type ProfilePhoto = {
  id: string;
  profile_id: string;
  storage_path: string;
  caption: string | null;
  width: number | null;
  height: number | null;
  sort_order: number;
};

export type ProfileVideo = {
  id: string;
  profile_id: string;
  youtube_video_id: string;
  title: string;
  caption: string | null;
  is_featured: boolean;
  sort_order: number;
};

export type TeamRecord = {
  id: string;
  owner_user_id: string;
  slug: string;
  name: string;
  category: string | null;
  tagline: string | null;
  location: string | null;
  description: string | null;
  logo_path: string | null;
  hero_path: string | null;
  hero_focal_x: number;
  hero_focal_y: number;
  theme_mode: ThemeMode;
  accent_preset: AccentPresetId;
  accent_color: string;
  social_links: SocialLink[];
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type TeamMemberRecord = {
  id: string;
  team_id: string;
  profile_id: string | null;
  display_name: string | null;
  role_group: string;
  role_label: string | null;
  sort_order: number;
};

export type PublicMember = {
  id: string;
  displayName: string;
  handle: string | null;
  roleGroup: string;
  roleLabel: string | null;
  tagline: string | null;
  avatarPath: string | null;
  linked: boolean;
  published: boolean;
};

export type PublicProfilePage = {
  profile: ProfileRecord;
  stats: ProfileStat[];
  collection: CollectionItem[];
  photos: ProfilePhoto[];
  videos: ProfileVideo[];
  isOwner: boolean;
  isDraftPreview: boolean;
};

export type PublicTeamPage = {
  team: TeamRecord;
  members: PublicMember[];
  isOwner: boolean;
  isDraftPreview: boolean;
};

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

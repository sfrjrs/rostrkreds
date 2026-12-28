import type {
  CollectionItem,
  ProfilePhoto,
  ProfileRecord,
  ProfileStat,
  ProfileVideo,
  PublicMember,
  TeamMemberRecord,
  TeamRecord,
} from "@/types/domain";

const now = "2026-04-12T12:00:00.000Z";

export const DEMO_PROFILE: ProfileRecord = {
  id: "11111111-1111-4111-8111-111111111111",
  user_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  handle: "alex-mercer",
  display_name: "Alex Mercer",
  role_preset: "racer",
  tagline: "Club racer · Spec Miata & time attack",
  location: "Austin, TX",
  bio: "Weekend club racer chasing cleaner laps. Onboards, garage notes, and results from Spec Miata and time-attack weekends.",
  avatar_path: null,
  hero_path: "/demo/alex-hero.svg",
  hero_focal_x: 50,
  hero_focal_y: 50,
  theme_mode: "dark",
  accent_preset: "track-red",
  accent_color: "#E11D48",
  collection_title: null,
  social_links: [
    { id: "a1111111-1111-4111-8111-111111111101", platform: "instagram", label: "Instagram", url: "https://instagram.com/alexmercer" },
    { id: "a1111111-1111-4111-8111-111111111102", platform: "youtube", label: "YouTube", url: "https://youtube.com/@alexmercer" },
    { id: "a1111111-1111-4111-8111-111111111103", platform: "x", label: "X", url: "https://x.com/alexmercer" },
    { id: "a1111111-1111-4111-8111-111111111104", platform: "website", label: "Website", url: "https://alexmercer.example" },
    { id: "a1111111-1111-4111-8111-111111111105", platform: "email", label: "Booking", url: "mailto:alex@example.com" },
  ],
  is_published: true,
  age_confirmed_at: now,
  created_at: now,
  updated_at: now,
};

export const DEMO_STATS: ProfileStat[] = [
  { id: "b1111111-1111-4111-8111-111111111101", profile_id: DEMO_PROFILE.id, label: "Best Lap", value: "1:42.318", sort_order: 0 },
  { id: "b1111111-1111-4111-8111-111111111102", profile_id: DEMO_PROFILE.id, label: "Class Wins", value: "7", sort_order: 1 },
  { id: "b1111111-1111-4111-8111-111111111103", profile_id: DEMO_PROFILE.id, label: "Starts", value: "18", sort_order: 2 },
  { id: "b1111111-1111-4111-8111-111111111104", profile_id: DEMO_PROFILE.id, label: "Track Days", value: "46", sort_order: 3 },
];

export const DEMO_VIDEOS: ProfileVideo[] = [
  {
    id: "c1111111-1111-4111-8111-111111111101",
    profile_id: DEMO_PROFILE.id,
    youtube_video_id: "aqz-KE-bpKQ",
    title: "COTA Weekend — Onboard Lap",
    caption: "Sample reel · full lap from the cockpit. Spec Miata.",
    is_featured: true,
    sort_order: 0,
  },
  {
    id: "c1111111-1111-4111-8111-111111111102",
    profile_id: DEMO_PROFILE.id,
    youtube_video_id: "oHg5SJYRHA0",
    title: "Spec Miata · Race 2 start",
    caption: "Additional reel",
    is_featured: false,
    sort_order: 1,
  },
  {
    id: "c1111111-1111-4111-8111-111111111103",
    profile_id: DEMO_PROFILE.id,
    youtube_video_id: "jNQXAC9IVRw",
    title: "Night session highlights",
    caption: "Additional reel",
    is_featured: false,
    sort_order: 2,
  },
  {
    id: "c1111111-1111-4111-8111-111111111104",
    profile_id: DEMO_PROFILE.id,
    youtube_video_id: "M7lc1UVf-VE",
    title: "Pit lane walkaround",
    caption: "Additional reel",
    is_featured: false,
    sort_order: 3,
  },
];

export const DEMO_COLLECTION: CollectionItem[] = [
  {
    id: "d1111111-1111-4111-8111-111111111101",
    profile_id: DEMO_PROFILE.id,
    title: "1994 Mazda MX-5",
    category: "Spec Miata",
    note: "Race-prepped NA. Weekend club car with a fresh alignment.",
    photo_path: "demo:car-red",
    specs: [
      { label: "Engine", value: "1.8L BP" },
      { label: "Power", value: "133 hp" },
      { label: "Weight", value: "2,180 lb" },
      { label: "Tires", value: "Toyo R888R" },
    ],
    sort_order: 0,
  },
  {
    id: "d1111111-1111-4111-8111-111111111102",
    profile_id: DEMO_PROFILE.id,
    title: "2018 Subaru BRZ",
    category: "Time Attack",
    note: "Aero package and coilovers for club time-attack events.",
    photo_path: "demo:car-blue",
    specs: [
      { label: "Engine", value: "2.0L FA20" },
      { label: "Power", value: "205 hp" },
      { label: "Weight", value: "2,780 lb" },
      { label: "Tires", value: "Hankook RS4" },
    ],
    sort_order: 1,
  },
];

export const DEMO_PHOTOS: ProfilePhoto[] = [
  { id: "e1111111-1111-4111-8111-111111111101", profile_id: DEMO_PROFILE.id, storage_path: "demo:photo-red", caption: "Grid at dusk", width: 1600, height: 1200, sort_order: 0 },
  { id: "e1111111-1111-4111-8111-111111111102", profile_id: DEMO_PROFILE.id, storage_path: "demo:photo-blue", caption: "Paddock morning", width: 1600, height: 1200, sort_order: 1 },
  { id: "e1111111-1111-4111-8111-111111111103", profile_id: DEMO_PROFILE.id, storage_path: "demo:photo-gold", caption: "Sunset session", width: 1600, height: 1200, sort_order: 2 },
  { id: "e1111111-1111-4111-8111-111111111104", profile_id: DEMO_PROFILE.id, storage_path: "demo:photo-green", caption: "Podium", width: 1600, height: 1200, sort_order: 3 },
  { id: "e1111111-1111-4111-8111-111111111105", profile_id: DEMO_PROFILE.id, storage_path: "demo:photo-purple", caption: "Night lights", width: 1600, height: 1200, sort_order: 4 },
  { id: "e1111111-1111-4111-8111-111111111106", profile_id: DEMO_PROFILE.id, storage_path: "demo:photo-gray", caption: "Wet practice", width: 1600, height: 1200, sort_order: 5 },
];

export const DEMO_TEAM: TeamRecord = {
  id: "22222222-2222-4222-8222-222222222222",
  owner_user_id: DEMO_PROFILE.user_id,
  slug: "apex-motorsport",
  name: "Apex Motorsport",
  category: "Racing team",
  tagline: "Club racing",
  location: "Austin, TX",
  description:
    "Sample team. Club racing program running Spec Miata and time-attack entries, with a small crew behind the drivers.",
  logo_path: null,
  hero_path: "/demo/team-hero.svg",
  hero_focal_x: 50,
  hero_focal_y: 50,
  theme_mode: "dark",
  accent_preset: "cobalt",
  accent_color: "#2563EB",
  social_links: [
    { id: "f1111111-1111-4111-8111-111111111101", platform: "instagram", label: "Instagram", url: "https://instagram.com/apexmotorsport" },
    { id: "f1111111-1111-4111-8111-111111111102", platform: "youtube", label: "YouTube", url: "https://youtube.com/@apexmotorsport" },
    { id: "f1111111-1111-4111-8111-111111111103", platform: "website", label: "Website", url: "https://apex.example" },
    { id: "f1111111-1111-4111-8111-111111111104", platform: "email", label: "Contact", url: "mailto:crew@apex.example" },
  ],
  is_published: true,
  created_at: now,
  updated_at: now,
};

export const DEMO_TEAM_MEMBERS: TeamMemberRecord[] = [
  { id: "f2111111-1111-4111-8111-111111111101", team_id: DEMO_TEAM.id, profile_id: DEMO_PROFILE.id, display_name: "Alex Mercer", role_group: "Drivers", role_label: "Driver · #27", sort_order: 0 },
  { id: "f2111111-1111-4111-8111-111111111102", team_id: DEMO_TEAM.id, profile_id: "33333333-3333-4333-8333-333333333333", display_name: "Jordan Hale", role_group: "Drivers", role_label: "Driver · #14", sort_order: 1 },
  { id: "f2111111-1111-4111-8111-111111111103", team_id: DEMO_TEAM.id, profile_id: null, display_name: "Samira Cole", role_group: "Drivers", role_label: "Driver · #8", sort_order: 2 },
  { id: "f2111111-1111-4111-8111-111111111104", team_id: DEMO_TEAM.id, profile_id: "44444444-4444-4444-8444-444444444444", display_name: "Priya Shah", role_group: "Crew & Engineering", role_label: "Race engineer", sort_order: 0 },
  { id: "f2111111-1111-4111-8111-111111111105", team_id: DEMO_TEAM.id, profile_id: null, display_name: "Luis Ortega", role_group: "Crew & Engineering", role_label: "Crew chief", sort_order: 1 },
];

export const DEMO_PUBLIC_MEMBERS: PublicMember[] = [
  {
    id: "f2111111-1111-4111-8111-111111111101",
    displayName: "Alex Mercer",
    handle: "alex-mercer",
    roleGroup: "Drivers",
    roleLabel: "Driver · #27",
    tagline: "Spec Miata",
    avatarPath: null,
    linked: true,
    published: true,
  },
  {
    id: "f2111111-1111-4111-8111-111111111102",
    displayName: "Jordan Hale",
    handle: "jordan-hale",
    roleGroup: "Drivers",
    roleLabel: "Driver · #14",
    tagline: "Time Attack",
    avatarPath: null,
    linked: true,
    published: true,
  },
  {
    id: "f2111111-1111-4111-8111-111111111103",
    displayName: "Samira Cole",
    handle: null,
    roleGroup: "Drivers",
    roleLabel: "Driver · #8",
    tagline: "Endurance",
    avatarPath: null,
    linked: false,
    published: false,
  },
  {
    id: "f2111111-1111-4111-8111-111111111104",
    displayName: "Priya Shah",
    handle: "priya-shah",
    roleGroup: "Crew & Engineering",
    roleLabel: "Race engineer",
    tagline: "Setup and data",
    avatarPath: null,
    linked: true,
    published: true,
  },
  {
    id: "f2111111-1111-4111-8111-111111111105",
    displayName: "Luis Ortega",
    handle: null,
    roleGroup: "Crew & Engineering",
    roleLabel: "Crew chief",
    tagline: "Pit and logistics",
    avatarPath: null,
    linked: false,
    published: false,
  },
];

export const DEMO_LINKED_PROFILES: Record<string, { handle: string; display_name: string; tagline: string | null; avatar_path: string | null; is_published: boolean }> = {
  [DEMO_PROFILE.id]: {
    handle: "alex-mercer",
    display_name: "Alex Mercer",
    tagline: "Spec Miata",
    avatar_path: null,
    is_published: true,
  },
  "33333333-3333-4333-8333-333333333333": {
    handle: "jordan-hale",
    display_name: "Jordan Hale",
    tagline: "Time Attack",
    avatar_path: null,
    is_published: true,
  },
  "44444444-4444-4444-8444-444444444444": {
    handle: "priya-shah",
    display_name: "Priya Shah",
    tagline: "Setup and data",
    avatar_path: null,
    is_published: true,
  },
};

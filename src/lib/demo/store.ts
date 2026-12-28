import { DEMO_PROFILE, DEMO_TEAM } from "@/lib/demo/sample-data";
import { centeredFocal, normalizeFocalPoint } from "@/lib/hero-focal";
import type { ProfileRecord, TeamRecord } from "@/types/domain";

type DemoState = {
  profile: ProfileRecord;
  team: TeamRecord;
};

const globalStore = globalThis as typeof globalThis & { __rostrkredsDemo?: DemoState };

function createState(): DemoState {
  return {
    profile: { ...DEMO_PROFILE, social_links: [...DEMO_PROFILE.social_links] },
    team: { ...DEMO_TEAM, social_links: [...DEMO_TEAM.social_links] },
  };
}

function state(): DemoState {
  if (!globalStore.__rostrkredsDemo) {
    globalStore.__rostrkredsDemo = createState();
  }
  return globalStore.__rostrkredsDemo;
}

export function resetDemoStore(): void {
  globalStore.__rostrkredsDemo = createState();
}

export function getDemoProfile(): ProfileRecord {
  const profile = state().profile;
  const focal = normalizeFocalPoint(profile.hero_focal_x, profile.hero_focal_y);
  return { ...profile, hero_focal_x: focal.x, hero_focal_y: focal.y };
}

export function getDemoTeam(): TeamRecord {
  const team = state().team;
  const focal = normalizeFocalPoint(team.hero_focal_x, team.hero_focal_y);
  return { ...team, hero_focal_x: focal.x, hero_focal_y: focal.y };
}

export function patchDemoProfile(patch: Partial<ProfileRecord>): ProfileRecord {
  const next = { ...state().profile, ...patch };
  state().profile = next;
  return getDemoProfile();
}

export function patchDemoTeam(patch: Partial<TeamRecord>): TeamRecord {
  const next = { ...state().team, ...patch };
  state().team = next;
  return getDemoTeam();
}

export function setDemoHeroPath(
  subject: "profile" | "team",
  path: string | null,
): void {
  const focal = centeredFocal();
  if (subject === "profile") {
    patchDemoProfile({
      hero_path: path,
      hero_focal_x: focal.x,
      hero_focal_y: focal.y,
    });
    return;
  }
  patchDemoTeam({
    hero_path: path,
    hero_focal_x: focal.x,
    hero_focal_y: focal.y,
  });
}

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/env", () => ({
  isDemoMode: () => true,
}));

vi.mock("@/lib/auth", () => ({
  requireProfile: async () => ({
    user: { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" },
    profile: { id: "11111111-1111-4111-8111-111111111111", handle: "alex-mercer", hero_path: "/demo/alex-hero.svg" },
  }),
  requireUser: async () => ({ id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" }),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { saveMediaPath, updateHeroFocal } from "@/actions/profile";
import { saveTeamMediaPath, updateTeamHeroFocal } from "@/actions/teams";
import { getDemoProfile, getDemoTeam, patchDemoProfile, resetDemoStore } from "@/lib/demo/store";

describe("hero focal server actions", () => {
  beforeEach(() => {
    resetDemoStore();
  });

  it("rejects out-of-range focal points", async () => {
    expect(await updateHeroFocal({ x: -4, y: 50 })).toEqual({
      ok: false,
      error: "Focal point must be between 0 and 100.",
    });
    expect(await updateTeamHeroFocal("22222222-2222-4222-8222-222222222222", { x: 40, y: 140 })).toMatchObject({
      ok: false,
    });
  });

  it("saves a valid focal point in demo mode", async () => {
    expect(await updateHeroFocal({ x: 24, y: 76 })).toEqual({ ok: true });
    expect(getDemoProfile().hero_focal_x).toBe(24);
    expect(getDemoProfile().hero_focal_y).toBe(76);
    expect(await updateTeamHeroFocal("22222222-2222-4222-8222-222222222222", { x: 80, y: 20 })).toEqual({ ok: true });
    expect(getDemoTeam().hero_focal_x).toBe(80);
  });

  it("resets the focal point when a hero is uploaded or removed", async () => {
    patchDemoProfile({ hero_focal_x: 10, hero_focal_y: 90 });
    expect(await saveMediaPath("hero_path", "/demo/team-hero.svg")).toEqual({ ok: true });
    expect(getDemoProfile().hero_focal_x).toBe(50);
    expect(getDemoProfile().hero_path).toBe("/demo/team-hero.svg");
    patchDemoProfile({ hero_focal_x: 12, hero_focal_y: 88 });
    expect(await saveMediaPath("hero_path", null)).toEqual({ ok: true });
    expect(getDemoProfile().hero_path).toBeNull();
    expect(getDemoProfile().hero_focal_y).toBe(50);
    expect(await saveTeamMediaPath("22222222-2222-4222-8222-222222222222", "hero_path", null)).toEqual({ ok: true });
    expect(getDemoTeam().hero_path).toBeNull();
    expect(getDemoTeam().hero_focal_x).toBe(50);
  });
});

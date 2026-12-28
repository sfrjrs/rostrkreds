import { beforeEach, describe, expect, it } from "vitest";
import { getDemoProfile, getDemoTeam, patchDemoProfile, resetDemoStore, setDemoHeroPath } from "@/lib/demo/store";

describe("demo hero store", () => {
  beforeEach(() => {
    resetDemoStore();
  });

  it("starts sample heroes at the center crop", () => {
    expect(getDemoProfile().hero_focal_x).toBe(50);
    expect(getDemoTeam().hero_focal_y).toBe(50);
    expect(getDemoProfile().hero_path).toBe("/demo/alex-hero.svg");
  });

  it("persists a saved focal point and resets it when the hero changes", () => {
    patchDemoProfile({ hero_focal_x: 18, hero_focal_y: 82 });
    expect(getDemoProfile().hero_focal_x).toBe(18);
    setDemoHeroPath("profile", "/demo/team-hero.svg");
    expect(getDemoProfile().hero_path).toBe("/demo/team-hero.svg");
    expect(getDemoProfile().hero_focal_x).toBe(50);
    expect(getDemoProfile().hero_focal_y).toBe(50);
    setDemoHeroPath("team", null);
    expect(getDemoTeam().hero_path).toBeNull();
    expect(getDemoTeam().hero_focal_x).toBe(50);
  });
});

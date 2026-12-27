import { describe, expect, it } from "vitest";
import {
  DEMO_COLLECTION,
  DEMO_PHOTOS,
  DEMO_PROFILE,
  DEMO_PUBLIC_MEMBERS,
  DEMO_STATS,
  DEMO_TEAM,
  DEMO_TEAM_MEMBERS,
  DEMO_VIDEOS,
} from "@/lib/demo/sample-data";
import { collectionItemSchema, statSchema } from "@/lib/validation/schemas";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function idsOf(rows: Array<{ id: string }>) {
  return rows.map((row) => row.id);
}

describe("sample data IDs", () => {
  it("uses RFC-4122 UUIDs for every sample row", () => {
    const ids = [
      DEMO_PROFILE.id,
      DEMO_PROFILE.user_id,
      DEMO_TEAM.id,
      ...DEMO_PROFILE.social_links.map((link) => link.id),
      ...DEMO_TEAM.social_links.map((link) => link.id),
      ...idsOf(DEMO_STATS),
      ...idsOf(DEMO_VIDEOS),
      ...idsOf(DEMO_COLLECTION),
      ...idsOf(DEMO_PHOTOS),
      ...idsOf(DEMO_TEAM_MEMBERS),
      ...idsOf(DEMO_PUBLIC_MEMBERS),
    ];
    for (const id of ids) {
      expect(id).toMatch(UUID);
    }
  });

  it("lets sample stats and garage items pass save schemas", () => {
    for (const stat of DEMO_STATS) {
      expect(statSchema.safeParse({ id: stat.id, label: stat.label, value: stat.value }).success).toBe(true);
    }
    for (const item of DEMO_COLLECTION) {
      expect(
        collectionItemSchema.safeParse({
          id: item.id,
          title: item.title,
          category: item.category,
          note: item.note,
          photoPath: item.photo_path,
          specs: item.specs,
        }).success,
      ).toBe(true);
    }
  });
});

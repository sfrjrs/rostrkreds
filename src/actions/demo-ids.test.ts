import { describe, expect, it } from "vitest";
import { upsertCollectionItem } from "@/actions/collection";
import { registerPhoto } from "@/actions/photos";
import { upsertStat } from "@/actions/stats";
import { DEMO_PROFILE } from "@/lib/demo/sample-data";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe("demo mode persisted ids", () => {
  it("returns a unique UUID when creating a stat or showcase item", async () => {
    const stat = await upsertStat({ label: "Poles", value: "3" });
    const item = await upsertCollectionItem({
      title: "Track bike",
      category: null,
      note: null,
      specs: [],
    });
    expect(stat.ok && stat.data?.id).toMatch(uuid);
    expect(item.ok && item.data?.id).toMatch(uuid);
    if (stat.ok && item.ok) {
      expect(stat.data?.id).not.toBe(item.data?.id);
      expect(item.data?.id).not.toBe("demo");
    }
  });

  it("returns a UUID when registering a gallery photo", async () => {
    const photo = await registerPhoto({
      storagePath: `profiles/${DEMO_PROFILE.user_id}/gallery/${crypto.randomUUID()}.webp`,
      width: 1600,
      height: 1200,
    });
    expect(photo.ok && photo.data?.id).toMatch(uuid);
  });
});

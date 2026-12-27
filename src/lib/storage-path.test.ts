import { describe, expect, it } from "vitest";
import { isOwnedProfileStoragePath } from "@/lib/storage-path";

describe("profile storage path ownership", () => {
  const userId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

  it("accepts paths under the signed-in user folder", () => {
    expect(isOwnedProfileStoragePath(`profiles/${userId}/gallery/photo.webp`, userId)).toBe(true);
  });

  it("rejects another user's folder and bare profiles/ prefixes", () => {
    expect(isOwnedProfileStoragePath("profiles/gallery/photo.webp", userId)).toBe(false);
    expect(isOwnedProfileStoragePath("profiles/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb/gallery/photo.webp", userId)).toBe(false);
    expect(isOwnedProfileStoragePath("demo:gallery", userId)).toBe(false);
  });
});

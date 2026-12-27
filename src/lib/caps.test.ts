import { describe, expect, it } from "vitest";
import { CAPS, remainingSlots } from "@/lib/caps";
import { signUpSchema, socialLinksSchema, specsSchema } from "@/lib/validation/schemas";

describe("scannability caps", () => {
  it("defines the V1 caps", () => {
    expect(CAPS.stats).toBe(8);
    expect(CAPS.videos).toBe(12);
    expect(CAPS.photos).toBe(24);
    expect(CAPS.collectionItems).toBe(20);
    expect(CAPS.specRows).toBe(12);
    expect(CAPS.socialLinks).toBe(10);
  });

  it("rejects oversized social and spec arrays", () => {
    const links = Array.from({ length: 11 }, (_, index) => ({
      id: String(index),
      platform: "website" as const,
      label: "Site",
      url: "https://example.com",
    }));
    expect(socialLinksSchema.safeParse(links).success).toBe(false);

    const specs = Array.from({ length: 13 }, (_, index) => ({
      label: `L${index}`,
      value: `V${index}`,
    }));
    expect(specsSchema.safeParse(specs).success).toBe(false);
    expect(remainingSlots(8, CAPS.stats)).toBe(0);
  });
});

describe("signup age gate schema", () => {
  it("requires ageConfirmed === true", () => {
    expect(
      signUpSchema.safeParse({
        email: "alex@example.com",
        password: "password1",
        ageConfirmed: true,
      }).success,
    ).toBe(true);
    expect(
      signUpSchema.safeParse({
        email: "alex@example.com",
        password: "password1",
        ageConfirmed: false,
      }).success,
    ).toBe(false);
  });
});

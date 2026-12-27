import { describe, expect, it } from "vitest";
import { signUpSchema } from "@/lib/validation/schemas";

describe("signup server validation", () => {
  it("rejects signup when the 18+ confirmation is missing", () => {
    const parsed = signUpSchema.safeParse({
      email: "alex@example.com",
      password: "password1",
      ageConfirmed: false,
    });
    expect(parsed.success).toBe(false);
  });
});

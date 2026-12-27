import { describe, expect, it } from "vitest";
import { isReservedSlug, validateSlug } from "@/lib/validation/slugs";

describe("handle and slug validation", () => {
  it("accepts lowercase handles in range", () => {
    expect(validateSlug("Alex-Mercer")).toEqual({ ok: true, value: "alex-mercer" });
    expect(validateSlug("ab1")).toMatchObject({ ok: true });
  });

  it("rejects reserved words, consecutive hyphens, and bad edges", () => {
    expect(validateSlug("dashboard").ok).toBe(false);
    expect(validateSlug("alex--mercer").ok).toBe(false);
    expect(validateSlug("-alex").ok).toBe(false);
    expect(validateSlug("alex-").ok).toBe(false);
    expect(validateSlug("ab").ok).toBe(false);
    expect(isReservedSlug("login")).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { validateSocialUrl } from "@/lib/validation/links";

describe("social link validation", () => {
  it("allows https URLs and mailto for email", () => {
    expect(validateSocialUrl("instagram", "https://instagram.com/alex")).toMatchObject({ ok: true });
    expect(validateSocialUrl("email", "alex@example.com")).toEqual({
      ok: true,
      url: "mailto:alex@example.com",
    });
  });

  it("rejects http, javascript, data, and vbscript", () => {
    expect(validateSocialUrl("website", "http://example.com").ok).toBe(false);
    expect(validateSocialUrl("website", "javascript:alert(1)").ok).toBe(false);
    expect(validateSocialUrl("website", "data:text/html,hi").ok).toBe(false);
    expect(validateSocialUrl("website", "vbscript:msgbox").ok).toBe(false);
  });
});

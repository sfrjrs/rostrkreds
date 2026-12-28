import { describe, expect, it } from "vitest";
import { firstFailure, isFailedResult, isNextControlFlowError, toErrorMessage } from "@/lib/save-feedback";

describe("save feedback helpers", () => {
  it("detects Next.js redirect and notFound control-flow errors", () => {
    expect(isNextControlFlowError({ digest: "NEXT_REDIRECT;replace;/dashboard;307;" })).toBe(true);
    expect(isNextControlFlowError({ digest: "NEXT_NOT_FOUND" })).toBe(true);
    expect(isNextControlFlowError(new Error("network down"))).toBe(false);
  });

  it("reads a useful message from thrown values", () => {
    expect(toErrorMessage(new Error("disk full"))).toBe("disk full");
    expect(toErrorMessage("nope")).toBe("nope");
    expect(toErrorMessage({})).toBe("Could not save. Try again.");
  });

  it("stops at the first returned action error", async () => {
    const result = await firstFailure([
      async () => ({ ok: true }),
      async () => ({ ok: false, error: "Handle is taken." }),
      async () => ({ ok: true }),
    ]);
    expect(result).toEqual({ ok: false, error: "Handle is taken." });
    expect(isFailedResult(result)).toBe(true);
  });
});

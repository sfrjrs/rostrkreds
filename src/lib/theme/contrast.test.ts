import { describe, expect, it } from "vitest";
import {
  computeThemeTokens,
  contrastRatio,
  formatContrastReadout,
  normalizeHex,
  relativeLuminance,
} from "@/lib/theme/contrast";
import { resolveAccentColor } from "@/lib/theme/presets";

describe("WCAG contrast math", () => {
  it("computes relative luminance for black and white", () => {
    expect(relativeLuminance("#000000")).toBeCloseTo(0, 5);
    expect(relativeLuminance("#FFFFFF")).toBeCloseTo(1, 5);
  });

  it("matches published Track Red contrast against white", () => {
    expect(contrastRatio("#E11D48", "#FFFFFF")).toBeCloseTo(4.7, 1);
  });

  it("selects ink on Emerald because white fails AA", () => {
    const tokens = computeThemeTokens("#10B981", "light");
    expect(tokens.accentFg).toBe("#0D0E11");
    expect(tokens.onAccentContrast).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#10B981", "#FFFFFF")).toBeLessThan(4.5);
  });

  it("adjusts dead-zone mid gray so on-accent text still passes AA", () => {
    const tokens = computeThemeTokens("#787878", "light");
    expect(Math.max(tokens.contrastWhite, tokens.contrastInk)).toBeLessThan(4.5);
    expect(tokens.adjustedSolid).toBe(true);
    expect(tokens.onAccentContrast).toBeGreaterThanOrEqual(4.5);
    expect(formatContrastReadout(tokens)).toContain("Fill adjusted slightly for contrast");
  });

  it("normalizes short and bare hex values", () => {
    expect(normalizeHex("#abc")).toBe("#AABBCC");
    expect(normalizeHex("e11d48")).toBe("#E11D48");
    expect(normalizeHex("nope")).toBeNull();
  });
});

describe("Monochrome resolution", () => {
  it("resolves Monochrome to near-black on light and near-white on dark", () => {
    expect(resolveAccentColor("monochrome", "#18181B", "light")).toBe("#18181B");
    expect(resolveAccentColor("monochrome", "#18181B", "dark")).toBe("#F4F4F5");
  });

  it("keeps custom hex when the preset is custom", () => {
    expect(resolveAccentColor("custom", "#123456", "dark")).toBe("#123456");
  });
});

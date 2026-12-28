import { describe, expect, it } from "vitest";
import {
  clampFocal,
  coverMetrics,
  focalFromDrag,
  focalFromKey,
  isValidFocalValue,
  normalizeFocalPoint,
  objectPosition,
  readFocal,
} from "@/lib/hero-focal";
import { heroFocalSchema } from "@/lib/validation/schemas";

describe("hero focal point helpers", () => {
  it("clamps values into the 0–100 range and falls back for non-finite input", () => {
    expect(clampFocal(-12)).toBe(0);
    expect(clampFocal(140)).toBe(100);
    expect(clampFocal(33.333)).toBe(33.33);
    expect(clampFocal(Number.NaN)).toBe(50);
    expect(readFocal("72.5")).toBe(72.5);
    expect(readFocal("nope")).toBe(50);
    expect(normalizeFocalPoint(undefined, null)).toEqual({ x: 50, y: 50 });
  });

  it("validates server-side focal points without clamping invalid input", () => {
    expect(isValidFocalValue(0)).toBe(true);
    expect(isValidFocalValue(100)).toBe(true);
    expect(isValidFocalValue(-0.1)).toBe(false);
    expect(isValidFocalValue(100.1)).toBe(false);
    expect(heroFocalSchema.safeParse({ x: 20, y: 80 }).success).toBe(true);
    expect(heroFocalSchema.safeParse({ x: -1, y: 50 }).success).toBe(false);
    expect(heroFocalSchema.safeParse({ x: 50, y: 101 }).success).toBe(false);
    expect(heroFocalSchema.safeParse({ x: Number.NaN, y: 50 }).success).toBe(false);
  });

  it("renders object-position from focal percentages", () => {
    expect(objectPosition(50, 50)).toBe("50% 50%");
    expect(objectPosition(12.5, 80)).toBe("12.5% 80%");
    expect(objectPosition(200, -4)).toBe("100% 0%");
  });

  it("maps drag deltas onto the covered overflow", () => {
    const wide = coverMetrics(400, 200, 2400, 900);
    expect(wide.overflowX).toBeGreaterThan(0);
    const draggedX = focalFromDrag({ x: 50, y: 50 }, 40, 0, wide);
    expect(draggedX.x).toBeLessThan(50);
    expect(focalFromDrag({ x: 2, y: 50 }, 4000, 0, wide).x).toBe(0);

    const tall = coverMetrics(400, 200, 900, 1600);
    expect(tall.overflowY).toBeGreaterThan(0);
    const draggedY = focalFromDrag({ x: 50, y: 50 }, 0, -20, tall);
    expect(draggedY.y).toBeGreaterThan(50);
    expect(focalFromDrag({ x: 50, y: 98 }, 0, -4000, tall).y).toBe(100);
  });

  it("adjusts the focal point with arrow keys and resets on Home", () => {
    expect(focalFromKey({ x: 50, y: 50 }, "ArrowRight")).toEqual({ x: 52, y: 50 });
    expect(focalFromKey({ x: 50, y: 50 }, "ArrowLeft")).toEqual({ x: 48, y: 50 });
    expect(focalFromKey({ x: 50, y: 50 }, "ArrowUp")).toEqual({ x: 50, y: 48 });
    expect(focalFromKey({ x: 50, y: 50 }, "ArrowDown", true)).toEqual({ x: 50, y: 60 });
    expect(focalFromKey({ x: 99, y: 1 }, "ArrowRight")).toEqual({ x: 100, y: 1 });
    expect(focalFromKey({ x: 20, y: 80 }, "Home")).toBe("reset");
    expect(focalFromKey({ x: 20, y: 80 }, "Enter")).toBeNull();
  });
});

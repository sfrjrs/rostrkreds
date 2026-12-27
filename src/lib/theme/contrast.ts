import {
  INK_DARK,
  WHITE,
  resolveAccentColor,
  type ThemeMode,
} from "@/lib/theme/presets";

export type ThemeTokens = {
  accent: string;
  accentSolid: string;
  accentFg: string;
  accentSoft: string;
  accentSoftFg: string;
  accentText: string;
  focusRing: string;
  adjustedSolid: boolean;
  contrastWhite: number;
  contrastInk: number;
  onAccentContrast: number;
  onAccentLabel: "White text" | "Ink text";
};

const HEX6 = /^#?[0-9A-Fa-f]{6}$/;
const HEX3 = /^#?[0-9A-Fa-f]{3}$/;

export function normalizeHex(input: string): string | null {
  const raw = input.trim();
  if (HEX3.test(raw)) {
    const hex = raw.replace("#", "");
    return `#${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`.toUpperCase();
  }
  if (HEX6.test(raw)) {
    return `#${raw.replace("#", "")}`.toUpperCase();
  }
  return null;
}

function channelToLinear(channel: number): number {
  const s = channel / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const normalized = normalizeHex(hex);
  if (!normalized) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const r = Number.parseInt(normalized.slice(1, 3), 16);
  const g = Number.parseInt(normalized.slice(3, 5), 16);
  const b = Number.parseInt(normalized.slice(5, 7), 16);
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b);
}

export function contrastRatio(a: string, b: string): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function parseRgb(hex: string): [number, number, number] {
  const normalized = normalizeHex(hex);
  if (!normalized) throw new Error(`Invalid hex color: ${hex}`);
  return [
    Number.parseInt(normalized.slice(1, 3), 16),
    Number.parseInt(normalized.slice(3, 5), 16),
    Number.parseInt(normalized.slice(5, 7), 16),
  ];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${[clamp(r), clamp(g), clamp(b)].map((n) => n.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

export function mixHex(from: string, toward: string, amount: number): string {
  const [r1, g1, b1] = parseRgb(from);
  const [r2, g2, b2] = parseRgb(toward);
  return toHex(r1 + (r2 - r1) * amount, g1 + (g2 - g1) * amount, b1 + (b2 - b1) * amount);
}

export function compositeOver(fg: string, bg: string, alpha: number): string {
  return mixHex(bg, fg, alpha);
}

function pickOnAccent(accent: string): { fg: string; cw: number; ck: number } {
  const cw = contrastRatio(accent, WHITE);
  const ck = contrastRatio(accent, INK_DARK);
  if (cw > ck) return { fg: WHITE, cw, ck };
  return { fg: INK_DARK, cw, ck };
}

function ensureSolidFill(accent: string): { solid: string; fg: string; adjusted: boolean; contrast: number } {
  const picked = pickOnAccent(accent);
  const best = Math.max(picked.cw, picked.ck);
  if (best >= 4.5) {
    return {
      solid: accent,
      fg: picked.fg,
      adjusted: false,
      contrast: picked.fg === WHITE ? picked.cw : picked.ck,
    };
  }

  const toward = picked.fg === WHITE ? "#000000" : WHITE;
  let solid = accent;
  for (let step = 1; step <= 25; step += 1) {
    solid = mixHex(accent, toward, Math.min(1, step * 0.04));
    const ratio = contrastRatio(solid, picked.fg);
    if (ratio >= 4.5) {
      return { solid, fg: picked.fg, adjusted: true, contrast: ratio };
    }
  }
  return { solid, fg: picked.fg, adjusted: true, contrast: contrastRatio(solid, picked.fg) };
}

function adjustForBackground(accent: string, background: string, mode: ThemeMode): string {
  if (contrastRatio(accent, background) >= 4.5) return accent;
  const toward = mode === "light" ? INK_DARK : WHITE;
  let current = accent;
  for (let step = 1; step <= 12; step += 1) {
    current = mixHex(accent, toward, Math.min(1, step * 0.08));
    if (contrastRatio(current, background) >= 4.5) return current;
  }
  return mode === "light" ? INK_DARK : "#F5F6F8";
}

export function computeThemeTokens(accentInput: string, mode: ThemeMode): ThemeTokens {
  const accent = normalizeHex(accentInput) ?? "#10B981";
  const surface = mode === "light" ? "#FFFFFF" : "#16181D";
  const canvas = mode === "light" ? "#F8F8F7" : "#0D0E11";
  const ink = mode === "light" ? "#141413" : "#F5F6F8";
  const solid = ensureSolidFill(accent);
  const accentSoft = compositeOver(accent, surface, 0.14);
  const accentSoftFg = adjustForBackground(accent, accentSoft, mode);
  const accentTextCanvas = adjustForBackground(accent, canvas, mode);
  const accentTextSurface = adjustForBackground(accent, surface, mode);
  const accentText =
    contrastRatio(accentTextCanvas, canvas) <= contrastRatio(accentTextSurface, surface)
      ? accentTextCanvas
      : accentTextSurface;
  const focusRing = contrastRatio(accent, surface) >= 3 ? accent : ink;

  return {
    accent,
    accentSolid: solid.solid,
    accentFg: solid.fg,
    accentSoft,
    accentSoftFg,
    accentText,
    focusRing,
    adjustedSolid: solid.adjusted,
    contrastWhite: contrastRatio(accent, WHITE),
    contrastInk: contrastRatio(accent, INK_DARK),
    onAccentContrast: solid.contrast,
    onAccentLabel: solid.fg === WHITE ? "White text" : "Ink text",
  };
}

export function tokensForTheme(
  preset: string | null | undefined,
  customHex: string | null | undefined,
  mode: ThemeMode,
): ThemeTokens {
  return computeThemeTokens(resolveAccentColor(preset, customHex, mode), mode);
}

export function themeStyleVars(tokens: ThemeTokens, mode: ThemeMode): Record<string, string> {
  const light = mode === "light";
  return {
    "--canvas": light ? "#F8F8F7" : "#0D0E11",
    "--surface": light ? "#FFFFFF" : "#16181D",
    "--surface-2": light ? "#F1F1EF" : "#1D2026",
    "--ink": light ? "#141413" : "#F5F6F8",
    "--ink-muted": light ? "#5C5B57" : "#A7ABB4",
    "--border": light ? "rgba(20,20,19,0.10)" : "rgba(255,255,255,0.08)",
    "--border-strong": light ? "rgba(20,20,19,0.18)" : "rgba(255,255,255,0.14)",
    "--rk-accent": tokens.accent,
    "--accent": tokens.accent,
    "--accent-solid": tokens.accentSolid,
    "--rk-accent-fg": tokens.accentFg,
    "--accent-fg": tokens.accentFg,
    "--accent-soft": tokens.accentSoft,
    "--accent-soft-fg": tokens.accentSoftFg,
    "--accent-text": tokens.accentText,
    "--focus-ring": tokens.focusRing,
  };
}

export function formatContrastReadout(tokens: ThemeTokens): string {
  const ratio = tokens.onAccentContrast.toFixed(1);
  const pass = tokens.onAccentContrast >= 4.5 ? "AA pass" : "AA fail";
  const adjusted = tokens.adjustedSolid ? " · Fill adjusted slightly for contrast" : "";
  return `${tokens.onAccentLabel} · ${ratio}:1 · ${pass}${adjusted}`;
}

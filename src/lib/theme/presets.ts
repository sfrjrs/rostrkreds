export const ACCENT_PRESETS = [
  { id: "track-red", name: "Track Red", hex: "#E11D48" },
  { id: "emerald", name: "Emerald", hex: "#10B981" },
  { id: "cobalt", name: "Cobalt", hex: "#2563EB" },
  { id: "gold", name: "Gold", hex: "#D97706" },
  { id: "purple", name: "Purple", hex: "#7C3AED" },
  { id: "monochrome", name: "Monochrome", hex: "#18181B" },
] as const;

export type AccentPresetId = (typeof ACCENT_PRESETS)[number]["id"] | "custom";
export type ThemeMode = "light" | "dark";

export const MONOCHROME_LIGHT = "#18181B";
export const MONOCHROME_DARK = "#F4F4F5";
export const INK_DARK = "#0D0E11";
export const WHITE = "#FFFFFF";

export function resolveAccentColor(
  preset: string | null | undefined,
  customHex: string | null | undefined,
  mode: ThemeMode,
): string {
  if (preset === "custom" && customHex) {
    return customHex.toUpperCase();
  }
  if (preset === "monochrome") {
    return mode === "dark" ? MONOCHROME_DARK : MONOCHROME_LIGHT;
  }
  const match = ACCENT_PRESETS.find((item) => item.id === preset);
  if (match) return match.hex;
  if (customHex) return customHex.toUpperCase();
  return "#10B981";
}

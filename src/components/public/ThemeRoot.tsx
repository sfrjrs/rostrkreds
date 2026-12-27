import type { CSSProperties, ReactNode } from "react";
import { themeStyleVars, tokensForTheme } from "@/lib/theme/contrast";
import type { ThemeMode } from "@/lib/theme/presets";

export function ThemeRoot({
  mode,
  preset,
  accentColor,
  children,
}: {
  mode: ThemeMode;
  preset: string;
  accentColor: string;
  children: ReactNode;
}) {
  const tokens = tokensForTheme(preset, accentColor, mode);
  const style = themeStyleVars(tokens, mode) as CSSProperties;
  return (
    <div className="rk-page" data-theme={mode} style={{ ...style, background: "var(--canvas)", minHeight: "100vh" }}>
      {children}
    </div>
  );
}

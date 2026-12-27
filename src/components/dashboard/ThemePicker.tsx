"use client";

import React, { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { ACCENT_PRESETS, type ThemeMode } from "@/lib/theme/presets";
import { computeThemeTokens, formatContrastReadout, normalizeHex } from "@/lib/theme/contrast";
import { resolveAccentColor } from "@/lib/theme/presets";

export function ThemePicker({
  mode,
  preset,
  color,
  onChange,
}: {
  mode: ThemeMode;
  preset: string;
  color: string;
  onChange: (next: { mode: ThemeMode; preset: string; color: string }) => void;
}) {
  const [hexInput, setHexInput] = useState(color);
  const [hexError, setHexError] = useState<string | null>(null);
  const resolved = resolveAccentColor(preset, color, mode);
  const tokens = useMemo(() => computeThemeTokens(resolved, mode), [resolved, mode]);

  function applyHex(value: string) {
    setHexInput(value);
    const normalized = normalizeHex(value);
    if (!normalized) {
      setHexError("Enter a hex color like #E11D48.");
      return;
    }
    setHexError(null);
    onChange({ mode, preset: "custom", color: normalized });
  }

  return (
    <div className="rk-card" style={{ padding: 16, borderRadius: 12 }}>
      <h2 className="rk-section-title">Theme</h2>
      <p className="rk-help">Applies to the public profile after save.</p>
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        {(["light", "dark"] as const).map((item) => (
          <button
            key={item}
            type="button"
            className="rk-btn"
            onClick={() => onChange({ mode: item, preset, color })}
            style={{
              flex: 1,
              background: mode === item ? "var(--ink)" : "var(--surface-2)",
              color: mode === item ? "#fff" : "var(--ink)",
            }}
          >
            {item === "light" ? "Light" : "Dark"}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
        {ACCENT_PRESETS.map((item) => {
          const selected = preset === item.id;
          const swatch = item.id === "monochrome" ? (mode === "dark" ? "#F4F4F5" : "#18181B") : item.hex;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={item.name}
              aria-pressed={selected}
              onClick={() => onChange({ mode, preset: item.id, color: item.hex })}
              style={{
                width: 44,
                height: 44,
                borderRadius: 999,
                border: selected ? "2px solid #141413" : "1px solid rgba(20,20,19,0.18)",
                background: swatch,
                color: item.id === "monochrome" && mode === "dark" ? "#0D0E11" : "#fff",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              {selected ? <Check size={16} /> : null}
            </button>
          );
        })}
      </div>
      <label style={{ display: "block", marginTop: 16 }}>
        <span className="rk-label">Custom hex</span>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span>#</span>
          <input
            className="rk-input"
            value={hexInput.replace(/^#/, "")}
            onChange={(event) => applyHex(event.target.value)}
            aria-invalid={Boolean(hexError)}
          />
          <span
            aria-hidden
            style={{ width: 28, height: 28, borderRadius: 8, background: resolved, border: "1px solid var(--border)" }}
          />
        </div>
        {hexError ? <div className="rk-error">{hexError}</div> : <div className="rk-help">{resolved}</div>}
      </label>
      <div style={{ marginTop: 16, padding: 12, borderRadius: 12, background: "var(--surface-2)" }}>
        <div className="rk-help" style={{ textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Contrast preview
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
          <span
            className="rk-btn rk-btn-primary"
            style={{ background: tokens.accentSolid, color: tokens.accentFg, pointerEvents: "none" }}
          >
            Share profile
          </span>
          <span className="rk-pill" style={{ background: tokens.accentSoft, color: tokens.accentSoftFg }}>
            Racer
          </span>
        </div>
        <p className="tabular rk-help">{formatContrastReadout(tokens)}</p>
      </div>
    </div>
  );
}

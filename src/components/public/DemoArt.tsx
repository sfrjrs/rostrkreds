import React from "react";

const PALETTES: Record<string, [string, string, string]> = {
  "demo:car-red": ["#3a1218", "#e11d48", "#1a0b0e"],
  "demo:car-blue": ["#10203a", "#2563eb", "#0b1220"],
  "demo:photo-red": ["#4a1520", "#fb7185", "#1f0b10"],
  "demo:photo-blue": ["#12243f", "#60a5fa", "#0b1424"],
  "demo:photo-gold": ["#3f2a10", "#f59e0b", "#1c1408"],
  "demo:photo-green": ["#0f2f24", "#34d399", "#081812"],
  "demo:photo-purple": ["#24143f", "#a78bfa", "#120a20"],
  "demo:photo-gray": ["#2a2d33", "#d4d4d8", "#141518"],
  "demo:hero": ["#2a0d14", "#e11d48", "#0d0e11"],
  "demo:team-hero": ["#0d1730", "#2563eb", "#0d0e11"],
};

export function isDemoArt(path: string | null | undefined): boolean {
  return Boolean(path?.startsWith("demo:"));
}

export function DemoArt({
  path,
  kind = "photo",
  label,
  focalX = 50,
  focalY = 50,
}: {
  path: string;
  kind?: "photo" | "car" | "hero";
  label?: string;
  focalX?: number | null;
  focalY?: number | null;
}) {
  const [from, accent, to] = PALETTES[path] ?? PALETTES["demo:photo-gray"];
  const x = typeof focalX === "number" ? focalX : 50;
  const y = typeof focalY === "number" ? focalY : 50;
  return (
    <div
      aria-hidden={kind === "hero"}
      role={kind === "hero" ? undefined : "img"}
      aria-label={kind === "hero" ? undefined : label}
      style={{
        width: "100%",
        height: "100%",
        background: `linear-gradient(160deg, ${from}, ${to})`,
        backgroundPosition: `${x}% ${y}%`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "46%",
          height: "46%",
          borderRadius: "999px",
          background: accent,
          opacity: 0.85,
          top: "12%",
          right: "10%",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "-8%",
          right: "-8%",
          bottom: "-18%",
          height: "58%",
          background: accent,
          opacity: 0.55,
          borderRadius: "50% 50% 0 0",
        }}
      />
      {kind === "car" ? (
        <svg viewBox="0 0 320 140" style={{ position: "absolute", inset: "18% 8% 12%", width: "84%", height: "70%" }}>
          <path
            d="M28 92c8-28 38-46 78-50 28-18 86-20 122-4 28 6 52 22 64 42v16H28V92z"
            fill={accent}
          />
          <circle cx="86" cy="104" r="16" fill="#111" />
          <circle cx="230" cy="104" r="16" fill="#111" />
          <circle cx="86" cy="104" r="7" fill="#444" />
          <circle cx="230" cy="104" r="7" fill="#444" />
        </svg>
      ) : null}
    </div>
  );
}

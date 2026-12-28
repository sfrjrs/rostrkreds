import React, { type CSSProperties } from "react";
import { publicMediaUrl } from "@/lib/supabase/storage";
import { DemoArt, isDemoArt } from "@/components/public/DemoArt";
import { objectPosition } from "@/lib/hero-focal";

export function HeroBanner({
  path,
  demoPath,
  focalX,
  focalY,
  variant = "page",
}: {
  path: string | null;
  demoPath?: string;
  focalX?: number | null;
  focalY?: number | null;
  variant?: "page" | "mobile" | "desktop";
}) {
  const src = publicMediaUrl(path);
  const position = objectPosition(focalX, focalY);
  const mediaStyle = { objectPosition: position } as CSSProperties;
  const className =
    variant === "mobile" ? "rk-hero rk-hero-preview-mobile" : variant === "desktop" ? "rk-hero rk-hero-preview-desktop" : "rk-hero";

  return (
    <div className={className}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" style={mediaStyle} />
      ) : isDemoArt(path) ? (
        <DemoArt path={path!} kind="hero" focalX={focalX} focalY={focalY} />
      ) : demoPath ? (
        <DemoArt path={demoPath} kind="hero" focalX={focalX} focalY={focalY} />
      ) : null}
      <div className="rk-hero-gradient" />
    </div>
  );
}

import { MapPin } from "lucide-react";
import { Avatar } from "@/components/public/Avatar";
import { BioBlock } from "@/components/public/BioBlock";
import { HeroBanner } from "@/components/public/HeroBanner";
import { LinkStrip } from "@/components/public/LinkStrip";
import { PhotoGallery } from "@/components/public/PhotoGallery";
import { ReelsSection } from "@/components/public/ReelsSection";
import { ShareActions } from "@/components/public/ShareActions";
import { ShowcaseGrid } from "@/components/public/ShowcaseGrid";
import { StatsStrip } from "@/components/public/StatsStrip";
import { ThemeRoot } from "@/components/public/ThemeRoot";
import { collectionTitleFor, ROLE_PRESET_META } from "@/lib/presets/role-presets";
import { getAppUrl } from "@/lib/env";
import type { PublicProfilePage } from "@/types/domain";

export function ProfileView({ data }: { data: PublicProfilePage }) {
  const { profile } = data;
  const url = `${getAppUrl()}/p/${profile.handle}`;
  const stats = data.stats.filter((stat) => stat.label && stat.value).slice(0, 8);
  const videos = data.videos.slice(0, 12);
  const photos = data.photos.slice(0, 24);
  const collection = data.collection.slice(0, 20);

  return (
    <ThemeRoot mode={profile.theme_mode} preset={profile.accent_preset} accentColor={profile.accent_color}>
      <a className="rk-skip" href="#main">
        Skip to content
      </a>
      {data.isDraftPreview ? (
        <div style={{ background: "#111", color: "#fff", textAlign: "center", padding: "10px 16px", fontSize: 13 }}>
          Draft Preview — Only visible to you
        </div>
      ) : null}
      <HeroBanner
        path={profile.hero_path}
        demoPath={profile.handle === "alex-mercer" ? "demo:hero" : undefined}
        focalX={profile.hero_focal_x}
        focalY={profile.hero_focal_y}
      />
      <main id="main" className="rk-shell" style={{ paddingBottom: 64 }}>
        <div className="rk-avatar-overlap">
          <Avatar name={profile.display_name} path={profile.avatar_path} size={88} />
        </div>
        <div
          className="rk-identity"
          style={{ display: "grid", gap: 16, marginTop: 16 }}
        >
          <div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <h1 className="rk-display">{profile.display_name}</h1>
              <span className="rk-pill rk-soft-pill">{ROLE_PRESET_META[profile.role_preset].label}</span>
            </div>
            {profile.tagline ? <p style={{ margin: "8px 0 0" }}>{profile.tagline}</p> : null}
            {profile.location ? (
              <p style={{ margin: "6px 0 0", color: "var(--ink-muted)", display: "flex", gap: 6, alignItems: "center" }}>
                <MapPin size={14} /> {profile.location}
              </p>
            ) : null}
            {profile.bio ? (
              <div style={{ marginTop: 12 }}>
                <BioBlock bio={profile.bio} />
              </div>
            ) : null}
          </div>
          <div className="rk-actions">
            <ShareActions url={url} />
          </div>
        </div>
        <div style={{ display: "grid", gap: 32, marginTop: 32 }}>
          <LinkStrip links={profile.social_links.slice(0, 10)} />
          <StatsStrip stats={stats} />
          <ReelsSection videos={videos} />
          <ShowcaseGrid title={collectionTitleFor(profile.role_preset, profile.collection_title)} items={collection} />
          <PhotoGallery photos={photos} />
        </div>
        <footer style={{ marginTop: 48, color: "var(--ink-muted)", fontSize: 13 }}>RostrKreds</footer>
      </main>
      <style>{`
        @media (min-width: 768px) {
          .rk-identity { grid-template-columns: 1fr auto; align-items: start; }
          .rk-actions { justify-self: end; }
        }
      `}</style>
    </ThemeRoot>
  );
}

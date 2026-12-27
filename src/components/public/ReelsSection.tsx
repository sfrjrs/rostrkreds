"use client";

import { useMemo, useState } from "react";
import { Play } from "lucide-react";
import type { ProfileVideo } from "@/types/domain";
import { youtubeEmbedUrl, youtubePosterUrl } from "@/lib/validation/youtube";

export function ReelsSection({ videos }: { videos: ProfileVideo[] }) {
  const ordered = useMemo(() => {
    const featured = videos.find((video) => video.is_featured) ?? videos[0];
    const rest = videos.filter((video) => video.id !== featured?.id);
    return { featured, rest };
  }, [videos]);

  const [activeId, setActiveId] = useState(ordered.featured?.id ?? "");
  const [playing, setPlaying] = useState(false);

  if (videos.length === 0 || !ordered.featured) return null;

  const active = videos.find((video) => video.id === activeId) ?? ordered.featured;
  const others = videos.filter((video) => video.id !== active.id);

  function select(video: ProfileVideo) {
    setActiveId(video.id);
    setPlaying(false);
  }

  return (
    <section>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
        <h2 className="rk-section-title">Highlight reels</h2>
        <span style={{ color: "var(--ink-muted)", fontSize: 13 }}>{videos.length} videos</span>
      </div>
      <div className="rk-reels" style={{ display: "grid", gap: 16 }}>
        <div>
          <div style={{ position: "relative", borderRadius: 16, overflow: "hidden", aspectRatio: "16 / 9", background: "#111" }}>
            {playing ? (
              <iframe
                title={active.title}
                src={`${youtubeEmbedUrl(active.youtube_video_id)}?autoplay=1`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
                loading="lazy"
                style={{ width: "100%", height: "100%", border: 0 }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                aria-label={`Play ${active.title}`}
                style={{
                  width: "100%",
                  height: "100%",
                  border: 0,
                  padding: 0,
                  cursor: "pointer",
                  background: "#111",
                  position: "relative",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={youtubePosterUrl(active.youtube_video_id)}
                  alt=""
                  style={{ width: "100%", height: "100%", objectFit: "cover", background: "#1a1c22" }}
                />
                <span
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <span
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 999,
                      background: "var(--accent-solid)",
                      color: "var(--accent-fg)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Play size={22} fill="currentColor" />
                  </span>
                </span>
              </button>
            )}
          </div>
          <h3 style={{ margin: "12px 0 4px", fontSize: 16, lineHeight: "22px", fontWeight: 650 }}>{active.title}</h3>
          {active.caption ? <p style={{ margin: 0, color: "var(--ink-muted)" }}>{active.caption}</p> : null}
        </div>
        {others.length > 0 ? (
          <div className="rk-reel-list">
            {others.map((video) => (
              <button
                key={video.id}
                type="button"
                onClick={() => select(video)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "120px 1fr",
                  gap: 12,
                  width: "100%",
                  textAlign: "left",
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  padding: 8,
                  color: "inherit",
                  cursor: "pointer",
                  minHeight: 44,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={youtubePosterUrl(video.youtube_video_id)}
                  alt=""
                  style={{ width: 120, height: 68, objectFit: "cover", borderRadius: 8 }}
                />
                <span>
                  <strong style={{ display: "block", fontSize: 14 }}>{video.title}</strong>
                  {video.caption ? (
                    <span style={{ color: "var(--ink-muted)", fontSize: 13 }}>{video.caption}</span>
                  ) : null}
                </span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <style>{`
        .rk-reel-list { display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; }
        .rk-reel-list button { min-width: 220px; scroll-snap-align: start; }
        @media (min-width: 768px) {
          .rk-reels { grid-template-columns: ${others.length >= 2 ? "1.9fr 1fr" : "1fr"}; }
          .rk-reel-list { display: grid; overflow: visible; }
          .rk-reel-list button { min-width: 0; }
        }
      `}</style>
    </section>
  );
}

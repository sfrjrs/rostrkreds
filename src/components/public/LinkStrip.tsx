import { Globe, Mail, Music2, Play, Camera } from "lucide-react";
import type { SocialLink } from "@/lib/validation/links";

function iconFor(platform: SocialLink["platform"]) {
  switch (platform) {
    case "instagram":
      return <Camera size={16} />;
    case "youtube":
      return <Play size={16} />;
    case "email":
      return <Mail size={16} />;
    case "spotify":
    case "soundcloud":
      return <Music2 size={16} />;
    default:
      return <Globe size={16} />;
  }
}

export function LinkStrip({ links }: { links: SocialLink[] }) {
  const filled = links.filter((link) => link.url);
  if (filled.length === 0) return null;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
      {filled.map((link) => {
        const email = link.platform === "email" || link.url.startsWith("mailto:");
        return (
          <a
            key={link.id}
            href={link.url}
            className="rk-pill"
            style={{
              minHeight: 44,
              background: "var(--surface)",
              border: "1px solid var(--border)",
              textDecoration: "none",
            }}
            {...(email ? {} : { target: "_blank", rel: "noopener noreferrer" })}
          >
            {iconFor(link.platform)}
            {link.label}
          </a>
        );
      })}
    </div>
  );
}

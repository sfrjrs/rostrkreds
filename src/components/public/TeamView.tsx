import Link from "next/link";
import { ChevronRight, MapPin } from "lucide-react";
import { Avatar } from "@/components/public/Avatar";
import { HeroBanner } from "@/components/public/HeroBanner";
import { LinkStrip } from "@/components/public/LinkStrip";
import { ShareActions } from "@/components/public/ShareActions";
import { ThemeRoot } from "@/components/public/ThemeRoot";
import { getAppUrl } from "@/lib/env";
import type { PublicMember, PublicTeamPage } from "@/types/domain";

export function TeamView({ data }: { data: PublicTeamPage }) {
  const { team } = data;
  const url = `${getAppUrl()}/t/${team.slug}`;
  const groups = groupMembers(data.members);

  return (
    <ThemeRoot mode={team.theme_mode} preset={team.accent_preset} accentColor={team.accent_color}>
      <a className="rk-skip" href="#main">
        Skip to content
      </a>
      {data.isDraftPreview ? (
        <div style={{ background: "#111", color: "#fff", textAlign: "center", padding: "10px 16px", fontSize: 13 }}>
          Draft Preview — Only visible to you
        </div>
      ) : null}
      <HeroBanner
        path={team.hero_path}
        demoPath={team.slug === "apex-motorsport" ? "demo:team-hero" : undefined}
        focalX={team.hero_focal_x}
        focalY={team.hero_focal_y}
      />
      <main id="main" className="rk-shell" style={{ paddingBottom: 64 }}>
        <div className="rk-avatar-overlap">
          <Avatar name={team.name} path={team.logo_path} size={80} rounded="logo" />
        </div>
        <div className="rk-identity" style={{ display: "grid", gap: 16, marginTop: 16 }}>
          <div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <h1 className="rk-display">{team.name}</h1>
              {team.category ? <span className="rk-pill rk-soft-pill">{team.category}</span> : null}
            </div>
            {team.location || team.tagline ? (
              <p style={{ margin: "8px 0 0", color: "var(--ink-muted)", display: "flex", gap: 6, alignItems: "center" }}>
                {team.location ? (
                  <>
                    <MapPin size={14} /> {team.location}
                  </>
                ) : null}
                {team.location && team.tagline ? " · " : null}
                {team.tagline}
              </p>
            ) : null}
            {team.description ? <p style={{ margin: "12px 0 0", maxWidth: 640 }}>{team.description}</p> : null}
          </div>
          <div className="rk-actions">
            <ShareActions url={url} />
          </div>
        </div>
        <div style={{ marginTop: 24 }}>
          <LinkStrip links={team.social_links.slice(0, 10)} />
        </div>
        <div style={{ display: "grid", gap: 28, marginTop: 32 }}>
          {groups.map((group) => (
            <section key={group.name}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 13,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "var(--ink-muted)",
                  }}
                >
                  {group.name}
                </h2>
                <span style={{ color: "var(--ink-muted)", fontSize: 13 }}>{group.members.length} members</span>
              </div>
              <div className="rk-roster" style={{ display: "grid", gap: 12 }}>
                {group.members.map((member) => (
                  <MemberCard key={member.id} member={member} />
                ))}
              </div>
            </section>
          ))}
        </div>
        <footer style={{ marginTop: 48, color: "var(--ink-muted)", fontSize: 13 }}>
          RostrKreds
        </footer>
      </main>
      <style>{`
        @media (min-width: 768px) {
          .rk-identity { grid-template-columns: 1fr auto; }
          .rk-roster { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (min-width: 1100px) {
          .rk-roster { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
      `}</style>
    </ThemeRoot>
  );
}

function MemberCard({ member }: { member: PublicMember }) {
  const body = (
    <>
      <Avatar name={member.displayName} path={member.avatarPath} size={56} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 650 }}>{member.displayName}</div>
        {member.roleLabel ? <div style={{ color: "var(--ink-muted)", fontSize: 13 }}>{member.roleLabel}</div> : null}
        {member.tagline ? <div style={{ color: "var(--ink-muted)", fontSize: 13 }}>{member.tagline}</div> : null}
        {member.linked && member.handle ? (
          <div style={{ color: "var(--ink-muted)", fontSize: 12 }}>/p/{member.handle}</div>
        ) : (
          <div style={{ color: "var(--ink-muted)", fontSize: 12 }}>No public profile yet</div>
        )}
      </div>
      {member.linked ? <ChevronRight size={18} /> : null}
    </>
  );

  const style = {
    display: "flex",
    gap: 12,
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    border: "1px solid var(--border)",
    background: "var(--surface)",
    textDecoration: "none",
    minHeight: 44,
  } as const;

  if (member.linked && member.handle) {
    return (
      <Link href={`/p/${member.handle}`} aria-label={`View ${member.displayName} profile`} style={style}>
        {body}
      </Link>
    );
  }

  return <div style={style}>{body}</div>;
}

function groupMembers(members: PublicMember[]) {
  const groups: Array<{ name: string; members: PublicMember[] }> = [];
  for (const member of members) {
    const existing = groups.find((group) => group.name === member.roleGroup);
    if (existing) existing.members.push(member);
    else groups.push({ name: member.roleGroup, members: [member] });
  }
  return groups.filter((group) => group.members.length > 0);
}

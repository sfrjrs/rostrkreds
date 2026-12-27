"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { togglePublish } from "@/actions/profile";
import type { ProfileRecord, TeamRecord } from "@/types/domain";

export function DashboardChrome({
  profile,
  teams,
  subject,
}: {
  profile: ProfileRecord;
  teams: TeamRecord[];
  subject: { type: "profile" | "team"; name: string; href: string; published: boolean };
}) {
  const pathname = usePathname();
  const teamMatch = pathname.match(/^\/dashboard\/teams\/([^/]+)/);
  const activeTeam = teamMatch ? teams.find((team) => team.id === teamMatch[1]) : undefined;
  const current = activeTeam
    ? { type: "team" as const, name: activeTeam.name, href: `/t/${activeTeam.slug}`, published: activeTeam.is_published }
    : subject;
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const publicUrl = current.href;

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        background: "#fff",
        borderBottom: "1px solid rgba(20,20,19,0.10)",
        padding: "8px 16px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ position: "relative" }}>
          <button type="button" className="rk-btn rk-btn-secondary" onClick={() => setOpen((value) => !value)}>
            {current.name} · {current.type === "profile" ? "Profile" : "Team"}
          </button>
          {open ? (
            <div className="rk-card" style={{ position: "absolute", top: 48, left: 0, minWidth: 220, padding: 8, zIndex: 30 }}>
              <Link href="/dashboard" style={{ display: "block", padding: 10 }}>{profile.display_name} · Profile</Link>
              {teams.map((team) => (
                <Link key={team.id} href={`/dashboard/teams/${team.id}`} style={{ display: "block", padding: 10 }}>
                  {team.name} · Team
                </Link>
              ))}
              <Link href="/dashboard/teams" style={{ display: "block", padding: 10 }}>Create team</Link>
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <span className="rk-pill" style={{ background: subject.published ? "#dcfce7" : "#f1f1ef" }}>
            {current.published ? "Published" : "Draft"}
          </span>
          {current.type === "profile" ? (
            <button
              type="button"
              className="rk-btn rk-btn-secondary"
              onClick={() => togglePublish(!current.published)}
            >
              {current.published ? "Unpublish" : "Publish"}
            </button>
          ) : null}
          <a className="rk-btn rk-btn-secondary" href={publicUrl} target="_blank" rel="noreferrer">
            Live preview
          </a>
          <button
            type="button"
            className="rk-btn rk-btn-secondary"
            onClick={async () => {
              await navigator.clipboard.writeText(`${window.location.origin}${publicUrl}`);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? "Copied!" : "Copy URL"}
          </button>
        </div>
      </div>
    </header>
  );
}

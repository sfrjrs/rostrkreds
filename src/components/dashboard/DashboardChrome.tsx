"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { togglePublish } from "@/actions/profile";
import { toggleTeamPublish } from "@/actions/teams";
import { InlineSaveStatus, SaveButton } from "@/components/dashboard/SaveFeedback";
import { useSaveFeedback } from "@/hooks/useSaveFeedback";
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
  const [published, setPublished] = useState(current.published);
  const publish = useSaveFeedback({ errorFallback: "Could not update publish status." });
  const publicUrl = current.href;
  const isPublished = published;

  useEffect(() => {
    setPublished(current.published);
  }, [current.published, current.type, activeTeam?.id]);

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
          <span className="rk-pill" style={{ background: isPublished ? "#dcfce7" : "#f1f1ef" }}>
            {isPublished ? "Published" : "Draft"}
          </span>
          <SaveButton
            type="button"
            className="rk-btn rk-btn-secondary"
            pending={publish.pending}
            pendingLabel={isPublished ? "Unpublishing…" : "Publishing…"}
            idleLabel={isPublished ? "Unpublish" : "Publish"}
            onClick={() => {
              if (publish.pending) return;
              const next = !isPublished;
              const action = current.type === "team" && activeTeam
                ? () => toggleTeamPublish(activeTeam.id, next)
                : () => togglePublish(next);
              void publish.run(action, { successMessage: next ? "Published" : "Saved as draft" }).then((result) => {
                if (result.ok) setPublished(next);
              });
            }}
          />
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
          <InlineSaveStatus
            status={publish.status}
            error={publish.error}
            announcement={publish.announcement}
            successLabel={isPublished ? "Published" : "Saved as draft"}
          />
        </div>
      </div>
    </header>
  );
}

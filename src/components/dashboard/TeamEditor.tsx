"use client";

import { useState } from "react";
import { addTeamMember, removeTeamMember, toggleTeamPublish, updateTeam, updateTeamMember, updateTeamSocialLinks, updateTeamTheme } from "@/actions/teams";
import { SaveBar, type SaveState } from "@/components/dashboard/SaveBar";
import { ThemePicker } from "@/components/dashboard/ThemePicker";
import { SOCIAL_PLATFORMS, defaultSocialLabel, type SocialLink } from "@/lib/validation/links";
import { moveItem } from "@/lib/utils";
import type { TeamMemberRecord, TeamRecord } from "@/types/domain";

export function TeamEditor({ team, members }: { team: TeamRecord; members: TeamMemberRecord[] }) {
  const [tab, setTab] = useState<"team" | "roster" | "theme">("team");
  return (
    <div>
      <div role="tablist" style={{ display: "flex", gap: 16, borderBottom: "1px solid var(--border)" }}>
        {(["team", "roster", "theme"] as const).map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            onClick={() => setTab(item)}
            style={{
              minHeight: 44,
              background: "none",
              border: 0,
              borderBottom: tab === item ? "2px solid var(--accent)" : "2px solid transparent",
              cursor: "pointer",
              textTransform: "capitalize",
            }}
          >
            {item}
          </button>
        ))}
      </div>
      <div style={{ marginTop: 20 }}>
        {tab === "team" ? <TeamTab team={team} /> : null}
        {tab === "roster" ? <RosterTab team={team} members={members} /> : null}
        {tab === "theme" ? <ThemeTab team={team} /> : null}
      </div>
    </div>
  );
}

function TeamTab({ team }: { team: TeamRecord }) {
  const [name, setName] = useState(team.name);
  const [slug, setSlug] = useState(team.slug);
  const [category, setCategory] = useState(team.category ?? "");
  const [location, setLocation] = useState(team.location ?? "");
  const [tagline, setTagline] = useState(team.tagline ?? "");
  const [description, setDescription] = useState(team.description ?? "");
  const [links, setLinks] = useState<SocialLink[]>(() =>
    SOCIAL_PLATFORMS.map((platform) => team.social_links.find((link) => link.platform === platform) ?? {
      id: platform,
      platform,
      label: defaultSocialLabel(platform),
      url: "",
    }),
  );
  const [state, setState] = useState<SaveState>("idle");
  const [error, setError] = useState<string | null>(null);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <label><span className="rk-label">Team name</span><input className="rk-input" value={name} onChange={(e) => { setName(e.target.value); setState("dirty"); }} /></label>
      <label><span className="rk-label">Slug</span><input className="rk-input" value={slug} onChange={(e) => { setSlug(e.target.value); setState("dirty"); }} /></label>
      <label><span className="rk-label">Category</span><input className="rk-input" value={category} maxLength={60} onChange={(e) => { setCategory(e.target.value); setState("dirty"); }} /></label>
      <label><span className="rk-label">Location</span><input className="rk-input" value={location} onChange={(e) => { setLocation(e.target.value); setState("dirty"); }} /></label>
      <label><span className="rk-label">Tagline</span><input className="rk-input" value={tagline} onChange={(e) => { setTagline(e.target.value); setState("dirty"); }} /></label>
      <label><span className="rk-label">Description</span><textarea className="rk-textarea" value={description} onChange={(e) => { setDescription(e.target.value); setState("dirty"); }} /></label>
      {links.map((link, index) => (
        <label key={link.platform}>
          <span className="rk-label">{defaultSocialLabel(link.platform)}</span>
          <input className="rk-input" value={link.url} onChange={(e) => {
            const next = [...links];
            next[index] = { ...link, url: e.target.value };
            setLinks(next);
            setState("dirty");
          }} />
        </label>
      ))}
      <button type="button" className="rk-btn rk-btn-secondary" onClick={() => toggleTeamPublish(team.id, !team.is_published)}>
        {team.is_published ? "Switch to draft" : "Publish team"}
      </button>
      <SaveBar
        state={state}
        error={error}
        onSave={async () => {
          setState("saving");
          const result = await updateTeam(team.id, { slug, name, category, tagline, location, description });
          const social = await updateTeamSocialLinks(team.id, links.filter((link) => link.url.trim()));
          if (!result.ok || !social.ok) {
            setError((!result.ok && result.error) || (!social.ok && social.error) || "Save failed");
            setState("error");
            return;
          }
          setState("saved");
        }}
      />
    </div>
  );
}

function RosterTab({ team, members: initial }: { team: TeamRecord; members: TeamMemberRecord[] }) {
  const [members, setMembers] = useState(initial);
  const [handle, setHandle] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [roleGroup, setRoleGroup] = useState("Drivers");
  const [roleLabel, setRoleLabel] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div className="rk-card" style={{ padding: 16, borderRadius: 12, display: "grid", gap: 8 }}>
        <h2 className="rk-section-title">Add member</h2>
        <input className="rk-input" placeholder="Profile handle" value={handle} onChange={(e) => setHandle(e.target.value)} />
        <input className="rk-input" placeholder="Or unlinked display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        <input className="rk-input" placeholder="Role group" value={roleGroup} onChange={(e) => setRoleGroup(e.target.value)} />
        <input className="rk-input" placeholder="Role label, e.g. Driver · #27" value={roleLabel} onChange={(e) => setRoleLabel(e.target.value)} />
        <button
          type="button"
          className="rk-btn rk-btn-primary"
          onClick={async () => {
            const result = await addTeamMember({
              teamId: team.id,
              profileHandle: handle || undefined,
              displayName: displayName || undefined,
              roleGroup,
              roleLabel,
            });
            if (!result.ok || !result.data) {
              setError(result.ok ? "Could not add member." : result.error);
              return;
            }
            setMembers((current) => [...current, result.data!]);
            setError(null);
            setHandle("");
            setDisplayName("");
            setRoleLabel("");
          }}
        >
          Add member
        </button>
        {error ? <div className="rk-error">{error}</div> : null}
      </div>
      {members.map((member, index) => (
        <div key={member.id} className="rk-card" style={{ padding: 12, borderRadius: 12 }}>
          <strong>{member.display_name || "Linked profile"}</strong>
          <div className="rk-help">{member.profile_id ? "Linked" : "No public profile"} · {member.role_group}</div>
          <input
            className="rk-input"
            value={member.role_label ?? ""}
            onChange={(e) => {
              const next = [...members];
              next[index] = { ...member, role_label: e.target.value };
              setMembers(next);
            }}
            onBlur={() => updateTeamMember({ id: member.id, teamId: team.id, roleGroup: member.role_group, roleLabel: member.role_label, displayName: member.display_name })}
          />
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button type="button" className="rk-btn rk-btn-secondary" onClick={() => setMembers(moveItem(members, index, -1))}>Move up</button>
            <button type="button" className="rk-btn rk-btn-secondary" onClick={() => setMembers(moveItem(members, index, 1))}>Move down</button>
            <button type="button" className="rk-btn rk-btn-secondary" onClick={() => { void removeTeamMember(team.id, member.id); setMembers(members.filter((item) => item.id !== member.id)); }}>Remove</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function ThemeTab({ team }: { team: TeamRecord }) {
  const [mode, setMode] = useState(team.theme_mode);
  const [preset, setPreset] = useState(team.accent_preset);
  const [color, setColor] = useState(team.accent_color);
  const [state, setState] = useState<SaveState>("idle");
  return (
    <div>
      <ThemePicker
        mode={mode}
        preset={preset}
        color={color}
        onChange={(next) => {
          setMode(next.mode);
          setPreset(next.preset as typeof preset);
          setColor(next.color);
          setState("dirty");
        }}
      />
      <SaveBar
        state={state}
        onSave={async () => {
          await updateTeamTheme(team.id, { themeMode: mode, accentPreset: preset, accentColor: color });
          setState("saved");
        }}
      />
    </div>
  );
}

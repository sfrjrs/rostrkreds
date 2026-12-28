"use client";

import React, { useState, type FormEvent } from "react";
import {
  addTeamMember,
  removeTeamMember,
  reorderTeamMembers,
  toggleTeamPublish,
  saveTeamMediaPath,
  updateTeam,
  updateTeamHeroFocal,
  updateTeamMember,
  updateTeamSocialLinks,
  updateTeamTheme,
} from "@/actions/teams";
import { HeroRepositioner } from "@/components/dashboard/HeroRepositioner";
import { MediaUploader } from "@/components/dashboard/MediaUploader";
import { SaveBar } from "@/components/dashboard/SaveBar";
import { InlineSaveStatus, SaveButton } from "@/components/dashboard/SaveFeedback";
import { ThemePicker } from "@/components/dashboard/ThemePicker";
import { useSaveFeedback } from "@/hooks/useSaveFeedback";
import { firstFailure } from "@/lib/save-feedback";
import { SOCIAL_PLATFORMS, defaultSocialLabel, type SocialLink } from "@/lib/validation/links";
import { centeredFocal, normalizeFocalPoint } from "@/lib/hero-focal";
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
  const [heroPath, setHeroPath] = useState(team.hero_path);
  const [focal, setFocal] = useState(() => normalizeFocalPoint(team.hero_focal_x, team.hero_focal_y));
  const [published, setPublished] = useState(team.is_published);
  const [links, setLinks] = useState<SocialLink[]>(() =>
    SOCIAL_PLATFORMS.map((platform) => team.social_links.find((link) => link.platform === platform) ?? {
      id: platform,
      platform,
      label: defaultSocialLabel(platform),
      url: "",
    }),
  );
  const save = useSaveFeedback();
  const publish = useSaveFeedback({
    successMessage: published ? "Saved as draft" : "Published",
    errorFallback: "Could not update publish status.",
  });

  async function persist() {
    return save.run(() =>
      firstFailure([
        () => updateTeam(team.id, { slug, name, category, tagline, location, description }),
        () => updateTeamSocialLinks(team.id, links.filter((link) => link.url.trim())),
        () => updateTeamHeroFocal(team.id, focal),
      ]),
    );
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.pending) return;
    void persist();
  }

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
      <div className="rk-card" style={{ padding: 16, borderRadius: 12, display: "grid", gap: 12 }}>
        <h2 className="rk-section-title">Team banner</h2>
        <MediaUploader
          label="Banner — keep faces and cars near the center"
          kind="hero"
          path={heroPath ?? ""}
          userId={team.owner_user_id}
          teamId={team.id}
          onUploaded={async (path) => {
            const result = await saveTeamMediaPath(team.id, "hero_path", path);
            if (result.ok) {
              setHeroPath(path);
              setFocal(centeredFocal());
            }
            return result;
          }}
        />
        <HeroRepositioner
          path={heroPath}
          demoPath={team.slug === "apex-motorsport" ? "demo:team-hero" : undefined}
          focal={focal}
          onChange={(next) => {
            setFocal(next);
            save.markDirty();
          }}
          onRemove={() => {
            void saveTeamMediaPath(team.id, "hero_path", null).then((result) => {
              if (!result.ok) return;
              setHeroPath(null);
              setFocal(centeredFocal());
            });
          }}
        />
      </div>
      <label><span className="rk-label">Team name</span><input className="rk-input" value={name} onChange={(e) => { setName(e.target.value); save.markDirty(); }} /></label>
      <label><span className="rk-label">Slug</span><input className="rk-input" value={slug} onChange={(e) => { setSlug(e.target.value); save.markDirty(); }} /></label>
      <label><span className="rk-label">Category</span><input className="rk-input" value={category} maxLength={60} onChange={(e) => { setCategory(e.target.value); save.markDirty(); }} /></label>
      <label><span className="rk-label">Location</span><input className="rk-input" value={location} onChange={(e) => { setLocation(e.target.value); save.markDirty(); }} /></label>
      <label><span className="rk-label">Tagline</span><input className="rk-input" value={tagline} onChange={(e) => { setTagline(e.target.value); save.markDirty(); }} /></label>
      <label><span className="rk-label">Description</span><textarea className="rk-textarea" value={description} onChange={(e) => { setDescription(e.target.value); save.markDirty(); }} /></label>
      {links.map((link, index) => (
        <label key={link.platform}>
          <span className="rk-label">{defaultSocialLabel(link.platform)}</span>
          <input className="rk-input" value={link.url} onChange={(e) => {
            const next = [...links];
            next[index] = { ...link, url: e.target.value };
            setLinks(next);
            save.markDirty();
          }} />
        </label>
      ))}
      <SaveButton
        type="button"
        className="rk-btn rk-btn-secondary"
        pending={publish.pending}
        pendingLabel={published ? "Unpublishing…" : "Publishing…"}
        idleLabel={published ? "Switch to draft" : "Publish team"}
        onClick={() => {
          if (publish.pending) return;
          const next = !published;
          void publish.run(() => toggleTeamPublish(team.id, next), {
            successMessage: next ? "Published" : "Saved as draft",
          }).then((result) => {
            if (result.ok) setPublished(next);
          });
        }}
      />
      <InlineSaveStatus
        status={publish.status}
        error={publish.error}
        announcement={publish.announcement}
        successLabel={published ? "Published" : "Saved as draft"}
      />
      <SaveBar state={save.status} error={save.error} announcement={save.announcement} />
    </form>
  );
}

function RosterTab({ team, members: initial }: { team: TeamRecord; members: TeamMemberRecord[] }) {
  const [members, setMembers] = useState(initial);
  const [handle, setHandle] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [roleGroup, setRoleGroup] = useState("Drivers");
  const [roleLabel, setRoleLabel] = useState("");
  const add = useSaveFeedback({ successMessage: "Added", errorFallback: "Could not add that member." });
  const save = useSaveFeedback();
  const remove = useSaveFeedback({ successMessage: "Removed", errorFallback: "Could not remove that member." });

  async function persist() {
    return save.run(() =>
      firstFailure([
        ...members.map((member) => () =>
          updateTeamMember({
            id: member.id,
            teamId: team.id,
            roleGroup: member.role_group,
            roleLabel: member.role_label,
            displayName: member.display_name,
          }),
        ),
        () => reorderTeamMembers(team.id, members.map((member) => member.id)),
      ]),
    );
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.pending) return;
    void persist();
  }

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <form
        className="rk-card"
        style={{ padding: 16, borderRadius: 12, display: "grid", gap: 8 }}
        onSubmit={(event) => {
          event.preventDefault();
          if (add.pending) return;
          void add.run(async () => {
            const result = await addTeamMember({
              teamId: team.id,
              profileHandle: handle || undefined,
              displayName: displayName || undefined,
              roleGroup,
              roleLabel,
            });
            if (!result.ok || !result.data) {
              return { ok: false, error: result.ok ? "Could not add member." : result.error };
            }
            setMembers((current) => [...current, result.data!]);
            setHandle("");
            setDisplayName("");
            setRoleLabel("");
            return { ok: true };
          });
        }}
      >
        <h2 className="rk-section-title">Add member</h2>
        <input className="rk-input" placeholder="Profile handle" value={handle} onChange={(e) => { setHandle(e.target.value); if (add.status === "error") add.markDirty(); }} />
        <input className="rk-input" placeholder="Or unlinked display name" value={displayName} onChange={(e) => { setDisplayName(e.target.value); if (add.status === "error") add.markDirty(); }} />
        <input className="rk-input" placeholder="Role group" value={roleGroup} onChange={(e) => { setRoleGroup(e.target.value); if (add.status === "error") add.markDirty(); }} />
        <input className="rk-input" placeholder="Role label, e.g. Driver · #27" value={roleLabel} onChange={(e) => { setRoleLabel(e.target.value); if (add.status === "error") add.markDirty(); }} />
        <SaveButton type="submit" pending={add.pending} pendingLabel="Adding…" idleLabel="Add member" />
        <InlineSaveStatus status={add.status} error={add.error} announcement={add.announcement} successLabel="Added" />
      </form>
      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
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
                save.markDirty();
              }}
            />
            <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
              <button type="button" className="rk-btn rk-btn-secondary" onClick={() => { setMembers(moveItem(members, index, -1)); save.markDirty(); }}>Move up</button>
              <button type="button" className="rk-btn rk-btn-secondary" onClick={() => { setMembers(moveItem(members, index, 1)); save.markDirty(); }}>Move down</button>
              <SaveButton
                type="button"
                className="rk-btn rk-btn-secondary"
                pending={remove.pending}
                pendingLabel="Removing…"
                idleLabel="Remove"
                onClick={() => {
                  void remove.run(async () => {
                    const result = await removeTeamMember(team.id, member.id);
                    if (!result.ok) return result;
                    setMembers((current) => current.filter((item) => item.id !== member.id));
                    return result;
                  });
                }}
              />
            </div>
          </div>
        ))}
        <InlineSaveStatus status={remove.status} error={remove.error} announcement={remove.announcement} successLabel="Removed" />
        <SaveBar state={save.status} error={save.error} announcement={save.announcement} />
      </form>
    </div>
  );
}

function ThemeTab({ team }: { team: TeamRecord }) {
  const [mode, setMode] = useState(team.theme_mode);
  const [preset, setPreset] = useState(team.accent_preset);
  const [color, setColor] = useState(team.accent_color);
  const save = useSaveFeedback();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.pending) return;
    void save.run(() => updateTeamTheme(team.id, { themeMode: mode, accentPreset: preset, accentColor: color }));
  }

  return (
    <form onSubmit={onSubmit}>
      <ThemePicker
        mode={mode}
        preset={preset}
        color={color}
        onChange={(next) => {
          setMode(next.mode);
          setPreset(next.preset as typeof preset);
          setColor(next.color);
          save.markDirty();
        }}
      />
      <SaveBar state={save.status} error={save.error} announcement={save.announcement} />
    </form>
  );
}

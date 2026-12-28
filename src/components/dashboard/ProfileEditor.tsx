"use client";

import React, { useState, type FormEvent } from "react";
import Link from "next/link";
import { CAPS } from "@/lib/caps";
import { collectionTitleFor, ROLE_PRESET_META, ROLE_PRESETS } from "@/lib/presets/role-presets";
import { SOCIAL_PLATFORMS, defaultSocialLabel, type SocialLink } from "@/lib/validation/links";
import { moveItem } from "@/lib/utils";
import { firstFailure } from "@/lib/save-feedback";
import { updateProfile, updateSocialLinks, updateTheme, saveMediaPath, updateHeroFocal } from "@/actions/profile";
import { deleteStat, reorderStats, upsertStat } from "@/actions/stats";
import {
  deleteCollectionItem,
  reorderCollectionItems,
  updateCollectionTitle,
  upsertCollectionItem,
} from "@/actions/collection";
import { deletePhoto, registerPhoto, reorderPhotos, updatePhotoCaption } from "@/actions/photos";
import { addVideo, deleteVideo, reorderVideos, setFeaturedVideo, updateVideo } from "@/actions/videos";
import { HeroRepositioner } from "@/components/dashboard/HeroRepositioner";
import { MediaUploader } from "@/components/dashboard/MediaUploader";
import { SaveBar } from "@/components/dashboard/SaveBar";
import { InlineSaveStatus, SaveButton } from "@/components/dashboard/SaveFeedback";
import { ThemePicker } from "@/components/dashboard/ThemePicker";
import { PhotoVisual } from "@/components/public/PhotoVisual";
import { useSaveFeedback } from "@/hooks/useSaveFeedback";
import type { DashboardProfileData } from "@/lib/data/dashboard";
import { centeredFocal, normalizeFocalPoint } from "@/lib/hero-focal";
import type { CollectionItem, SpecRow } from "@/types/domain";

const TABS = [
  { id: "identity", href: "/dashboard/profile", label: "Identity" },
  { id: "stats", href: "/dashboard/stats", label: "Stats" },
  { id: "showcase", href: "/dashboard/showcase", label: "Showcase" },
  { id: "photos", href: "/dashboard/gallery", label: "Photos" },
  { id: "reels", href: "/dashboard/videos", label: "Reels" },
] as const;

export function ProfileEditor({
  data,
  tab,
}: {
  data: DashboardProfileData;
  tab: (typeof TABS)[number]["id"];
}) {
  const showcaseLabel = collectionTitleFor(data.profile.role_preset, data.profile.collection_title);

  return (
    <div>
      <div role="tablist" aria-label="Profile editor" style={{ display: "flex", gap: 16, overflowX: "auto", borderBottom: "1px solid var(--border)" }}>
        {TABS.map((item) => {
          const selected = item.id === tab;
          const label = item.id === "showcase" ? showcaseLabel : item.label;
          return (
            <Link
              key={item.id}
              href={item.href}
              role="tab"
              aria-selected={selected}
              style={{
                minHeight: 44,
                display: "inline-flex",
                alignItems: "center",
                textDecoration: "none",
                borderBottom: selected ? "2px solid var(--accent)" : "2px solid transparent",
                fontWeight: selected ? 650 : 500,
                whiteSpace: "nowrap",
              }}
            >
              {label}
            </Link>
          );
        })}
      </div>
      <div style={{ marginTop: 20 }}>
        {tab === "identity" ? <IdentityTab data={data} /> : null}
        {tab === "stats" ? <StatsTab data={data} /> : null}
        {tab === "showcase" ? <ShowcaseTab data={data} /> : null}
        {tab === "photos" ? <PhotosTab data={data} /> : null}
        {tab === "reels" ? <ReelsTab data={data} /> : null}
      </div>
    </div>
  );
}

function IdentityTab({ data }: { data: DashboardProfileData }) {
  const [displayName, setDisplayName] = useState(data.profile.display_name);
  const [handle, setHandle] = useState(data.profile.handle);
  const [rolePreset, setRolePreset] = useState(data.profile.role_preset);
  const [tagline, setTagline] = useState(data.profile.tagline ?? "");
  const [location, setLocation] = useState(data.profile.location ?? "");
  const [bio, setBio] = useState(data.profile.bio ?? "");
  const [heroPath, setHeroPath] = useState(data.profile.hero_path);
  const [focal, setFocal] = useState(() => normalizeFocalPoint(data.profile.hero_focal_x, data.profile.hero_focal_y));
  const [mode, setMode] = useState(data.profile.theme_mode);
  const [preset, setPreset] = useState(data.profile.accent_preset);
  const [color, setColor] = useState(data.profile.accent_color);
  const [links, setLinks] = useState<SocialLink[]>(() =>
    SOCIAL_PLATFORMS.map((platform) => {
      const existing = data.profile.social_links.find((link) => link.platform === platform);
      return existing ?? { id: platform, platform, label: defaultSocialLabel(platform), url: "" };
    }),
  );
  const save = useSaveFeedback();

  async function persist() {
    return save.run(() =>
      firstFailure([
        () =>
          updateProfile({
            handle,
            displayName,
            rolePreset,
            tagline,
            location,
            bio,
          }),
        () => updateTheme({ themeMode: mode, accentPreset: preset, accentColor: color }),
        () => updateSocialLinks(links.filter((link) => link.url.trim())),
        () => updateHeroFocal(focal),
      ]),
    );
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.pending) return;
    void persist();
  }

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 16 }}>
      <div className="rk-card" style={{ padding: 16, borderRadius: 12, display: "grid", gap: 12 }}>
        <h2 className="rk-section-title">Identity</h2>
        <MediaUploader
          label="Banner — keep faces and cars near the center"
          kind="hero"
          path={heroPath ?? ""}
          userId={data.profile.user_id}
          onUploaded={async (path) => {
            const result = await saveMediaPath("hero_path", path);
            if (result.ok) {
              setHeroPath(path);
              setFocal(centeredFocal());
            }
            return result;
          }}
        />
        <HeroRepositioner
          path={heroPath}
          demoPath={data.profile.handle === "alex-mercer" ? "demo:hero" : undefined}
          focal={focal}
          onChange={(next) => {
            setFocal(next);
            save.markDirty();
          }}
          onRemove={() => {
            void saveMediaPath("hero_path", null).then((result) => {
              if (!result.ok) return;
              setHeroPath(null);
              setFocal(centeredFocal());
            });
          }}
        />
        <MediaUploader
          label="Avatar"
          kind="avatar"
          path={data.profile.avatar_path ?? ""}
          userId={data.profile.user_id}
          onUploaded={(path) => saveMediaPath("avatar_path", path)}
        />
        <label>
          <span className="rk-label">Display name</span>
          <input className="rk-input" value={displayName} onChange={(e) => { setDisplayName(e.target.value); save.markDirty(); }} />
        </label>
        <label>
          <span className="rk-label">Handle</span>
          <input className="rk-input" value={handle} onChange={(e) => { setHandle(e.target.value); save.markDirty(); }} />
          <div className="rk-help">Public URL: /p/{handle || "your-handle"}</div>
        </label>
        <label>
          <span className="rk-label">Role preset</span>
          <select className="rk-select" value={rolePreset} onChange={(e) => { setRolePreset(e.target.value as typeof rolePreset); save.markDirty(); }}>
            {ROLE_PRESETS.map((presetId) => (
              <option key={presetId} value={presetId}>
                {ROLE_PRESET_META[presetId].label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="rk-label">Tagline</span>
          <input className="rk-input" value={tagline} maxLength={140} onChange={(e) => { setTagline(e.target.value); save.markDirty(); }} />
        </label>
        <label>
          <span className="rk-label">Location</span>
          <input className="rk-input" value={location} maxLength={80} onChange={(e) => { setLocation(e.target.value); save.markDirty(); }} />
        </label>
        <label>
          <span className="rk-label">Bio</span>
          <textarea className="rk-textarea" value={bio} maxLength={1500} onChange={(e) => { setBio(e.target.value); save.markDirty(); }} />
          <div className="rk-help tabular">{bio.length} / 1500</div>
        </label>
      </div>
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
      <div className="rk-card" style={{ padding: 16, borderRadius: 12, display: "grid", gap: 12 }}>
        <h2 className="rk-section-title">Social & contact</h2>
        {links.map((link, index) => (
          <label key={link.platform}>
            <span className="rk-label">{defaultSocialLabel(link.platform)}</span>
            <input
              className="rk-input"
              value={link.url}
              placeholder={link.platform === "email" ? "name@example.com" : "https://"}
              onChange={(e) => {
                const next = [...links];
                next[index] = { ...link, url: e.target.value };
                setLinks(next);
                save.markDirty();
              }}
            />
          </label>
        ))}
      </div>
      <SaveBar state={save.status} error={save.error} announcement={save.announcement} />
    </form>
  );
}

function StatsTab({ data }: { data: DashboardProfileData }) {
  const [stats, setStats] = useState(data.stats);
  const save = useSaveFeedback();
  const remove = useSaveFeedback({ successMessage: "Deleted", errorFallback: "Could not delete that stat." });

  async function persist() {
    return save.run(async () => {
      const orderedIds: string[] = [];
      for (const stat of stats) {
        const tempId = stat.id;
        const result = await upsertStat({
          id: tempId.startsWith("new-") ? undefined : tempId,
          label: stat.label,
          value: stat.value,
        });
        if (!result.ok) return result;
        const realId = result.data?.id;
        if (!realId) return { ok: false, error: "Could not save stat." };
        orderedIds.push(realId);
        if (realId !== tempId) {
          setStats((current) => current.map((row) => (row.id === tempId ? { ...row, id: realId } : row)));
        }
      }
      return reorderStats(orderedIds);
    });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.pending) return;
    void persist();
  }

  return (
    <form onSubmit={onSubmit}>
      {stats.length === 0 ? <EmptyCard text="No stats yet." action="Add a stat" onClick={() => add()} /> : null}
      <div style={{ display: "grid", gap: 8 }}>
        {stats.map((stat, index) => (
          <div key={stat.id} className="rk-card" style={{ padding: 12, borderRadius: 12, display: "grid", gap: 8 }}>
            <input className="rk-input" value={stat.label} onChange={(e) => update(index, { label: e.target.value })} />
            <input className="rk-input" value={stat.value} onChange={(e) => update(index, { value: e.target.value })} />
            <RowActions
              onUp={() => { setStats(moveItem(stats, index, -1)); save.markDirty(); }}
              onDown={() => { setStats(moveItem(stats, index, 1)); save.markDirty(); }}
              onDelete={() => {
                void remove.run(async () => {
                  if (!stat.id.startsWith("new-")) {
                    const result = await deleteStat(stat.id);
                    if (!result.ok) return result;
                  }
                  setStats((current) => current.filter((item) => item.id !== stat.id));
                  return { ok: true };
                });
              }}
              deletePending={remove.pending}
            />
          </div>
        ))}
      </div>
      <InlineSaveStatus status={remove.status} error={remove.error} announcement={remove.announcement} successLabel="Deleted" />
      <button type="button" className="rk-btn rk-btn-secondary" disabled={stats.length >= CAPS.stats} onClick={add} style={{ marginTop: 12 }}>
        Add stat ({stats.length} of {CAPS.stats})
      </button>
      <SaveBar state={save.status} error={save.error} announcement={save.announcement} />
    </form>
  );

  function update(index: number, patch: Partial<(typeof stats)[number]>) {
    const next = [...stats];
    next[index] = { ...next[index], ...patch };
    setStats(next);
    save.markDirty();
  }
  function add() {
    if (stats.length >= CAPS.stats) return;
    setStats([...stats, { id: `new-${crypto.randomUUID()}`, profile_id: data.profile.id, label: "", value: "", sort_order: stats.length }]);
    save.markDirty();
  }
}

function ShowcaseTab({ data }: { data: DashboardProfileData }) {
  const [title, setTitle] = useState(data.profile.collection_title ?? "");
  const [items, setItems] = useState(data.collection);
  const [editing, setEditing] = useState<CollectionItem | null>(items[0] ?? null);
  const save = useSaveFeedback();
  const remove = useSaveFeedback({ successMessage: "Deleted", errorFallback: "Could not delete that item." });
  const noun = ROLE_PRESET_META[data.profile.role_preset].collectionNoun;

  async function persist() {
    return save.run(async () => {
      const titleResult = await updateCollectionTitle(title || null);
      if (!titleResult.ok) return titleResult;
      const orderedIds: string[] = [];
      for (const item of items) {
        const tempId = item.id;
        const result = await upsertCollectionItem({
          id: tempId.startsWith("new-") ? undefined : tempId,
          title: item.title,
          category: item.category,
          note: item.note,
          photoPath: item.photo_path,
          specs: item.specs,
        });
        if (!result.ok) return result;
        const realId = result.data?.id;
        if (!realId) return { ok: false, error: "Could not save item." };
        orderedIds.push(realId);
        if (realId !== tempId) {
          setItems((current) => current.map((row) => (row.id === tempId ? { ...row, id: realId } : row)));
          setEditing((current) => (current?.id === tempId ? { ...current, id: realId } : current));
        }
      }
      return reorderCollectionItems(orderedIds);
    });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.pending) return;
    void persist();
  }

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 16 }}>
      <label>
        <span className="rk-label">Custom section title</span>
        <input className="rk-input" value={title} maxLength={60} onChange={(e) => { setTitle(e.target.value); save.markDirty(); }} />
        <div className="rk-help">Empty uses {collectionTitleFor(data.profile.role_preset, null)}.</div>
      </label>
      {items.length === 0 ? (
        <EmptyCard text={`No ${noun}s in your ${collectionTitleFor(data.profile.role_preset, title)} yet.`} action={`Add a ${noun}`} onClick={add} />
      ) : null}
      {items.map((item, index) => (
        <div
          key={item.id}
          className="rk-card"
          style={{
            padding: 12,
            borderRadius: 12,
            textAlign: "left",
            borderColor: editing?.id === item.id ? "var(--accent)" : "var(--border)",
          }}
        >
          <button type="button" className="rk-btn rk-btn-ghost" onClick={() => setEditing(item)} style={{ paddingLeft: 0 }}>
            <strong>{item.title || "Untitled"}</strong>
          </button>
          <div className="rk-help">{item.category} · {item.specs.length} specs</div>
          <RowActions
            onUp={() => { setItems(moveItem(items, index, -1)); save.markDirty(); }}
            onDown={() => { setItems(moveItem(items, index, 1)); save.markDirty(); }}
            onDelete={() => {
              void remove.run(async () => {
                if (!item.id.startsWith("new-")) {
                  const result = await deleteCollectionItem(item.id);
                  if (!result.ok) return result;
                }
                setItems((current) => current.filter((row) => row.id !== item.id));
                setEditing((current) => (current?.id === item.id ? null : current));
                return { ok: true };
              });
            }}
            deletePending={remove.pending}
          />
        </div>
      ))}
      <InlineSaveStatus status={remove.status} error={remove.error} announcement={remove.announcement} successLabel="Deleted" />
      <button type="button" className="rk-btn rk-btn-secondary" disabled={items.length >= CAPS.collectionItems} onClick={add}>
        Add item ({items.length} of {CAPS.collectionItems})
      </button>
      {editing ? (
        <ItemEditor
          item={editing}
          userId={data.profile.user_id}
          onChange={(next) => {
            setEditing(next);
            setItems(items.map((item) => (item.id === next.id ? next : item)));
            save.markDirty();
          }}
        />
      ) : null}
      <SaveBar
        state={save.status}
        error={save.error}
        announcement={save.announcement}
        label={`Save ${collectionTitleFor(data.profile.role_preset, title)}`}
      />
    </form>
  );

  function add() {
    if (items.length >= CAPS.collectionItems) return;
    const item: CollectionItem = {
      id: `new-${crypto.randomUUID()}`,
      profile_id: data.profile.id,
      title: "",
      category: null,
      note: null,
      photo_path: null,
      specs: [],
      sort_order: items.length,
    };
    setItems([...items, item]);
    setEditing(item);
    save.markDirty();
  }
}

function ItemEditor({
  item,
  userId,
  onChange,
}: {
  item: CollectionItem;
  userId: string;
  onChange: (item: CollectionItem) => void;
}) {
  return (
    <div className="rk-card" style={{ padding: 16, borderRadius: 12, display: "grid", gap: 12 }}>
      <h3 style={{ margin: 0 }}>Editing</h3>
      <MediaUploader
        label="Photo"
        kind="collection"
        path={item.photo_path ?? ""}
        userId={userId}
        onUploaded={(path) => onChange({ ...item, photo_path: path })}
      />
      <label>
        <span className="rk-label">Title</span>
        <input className="rk-input" value={item.title} onChange={(e) => onChange({ ...item, title: e.target.value })} />
      </label>
      <label>
        <span className="rk-label">Category / class</span>
        <input className="rk-input" value={item.category ?? ""} onChange={(e) => onChange({ ...item, category: e.target.value })} />
      </label>
      <label>
        <span className="rk-label">Short note</span>
        <textarea className="rk-textarea" value={item.note ?? ""} onChange={(e) => onChange({ ...item, note: e.target.value })} />
      </label>
      <div>
        <div className="rk-label">Spec rows</div>
        {item.specs.map((spec, index) => (
          <div key={index} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8, marginBottom: 8 }}>
            <input className="rk-input" value={spec.label} onChange={(e) => updateSpec(index, { label: e.target.value })} />
            <input className="rk-input" value={spec.value} onChange={(e) => updateSpec(index, { value: e.target.value })} />
            <button type="button" className="rk-icon-btn" onClick={() => onChange({ ...item, specs: item.specs.filter((_, i) => i !== index) })}>
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          className="rk-btn rk-btn-secondary"
          disabled={item.specs.length >= CAPS.specRows}
          onClick={() => onChange({ ...item, specs: [...item.specs, { label: "", value: "" }] })}
        >
          Add spec ({item.specs.length} of {CAPS.specRows})
        </button>
      </div>
    </div>
  );

  function updateSpec(index: number, patch: Partial<SpecRow>) {
    const specs = item.specs.map((spec, i) => (i === index ? { ...spec, ...patch } : spec));
    onChange({ ...item, specs });
  }
}

function PhotosTab({ data }: { data: DashboardProfileData }) {
  const [photos, setPhotos] = useState(data.photos);
  const save = useSaveFeedback();
  const remove = useSaveFeedback({ successMessage: "Deleted", errorFallback: "Could not delete that photo." });

  async function persist() {
    return save.run(() =>
      firstFailure([
        ...photos.map((photo) => () => updatePhotoCaption(photo.id, photo.caption)),
        () => reorderPhotos(photos.map((photo) => photo.id)),
      ]),
    );
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.pending) return;
    void persist();
  }

  return (
    <form onSubmit={onSubmit}>
      <p className="rk-help tabular">{photos.length} of {CAPS.photos}</p>
      <MediaUploader
        label="Add photos"
        kind="gallery"
        path=""
        userId={data.profile.user_id}
        onUploaded={async (path, width, height) => {
          if (photos.length >= CAPS.photos) return { ok: false, error: `Gallery photos are limited to ${CAPS.photos}.` };
          const result = await registerPhoto({ storagePath: path, width, height });
          if (!result.ok) return result;
          const photoId = result.data?.id;
          if (!photoId) return { ok: false, error: "Could not add photo." };
          setPhotos((current) => [
            ...current,
            { id: photoId, profile_id: data.profile.id, storage_path: path, caption: null, width, height, sort_order: current.length },
          ]);
          return result;
        }}
      />
      <div className="rk-gallery" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8, marginTop: 16 }}>
        {photos.map((photo, index) => (
          <div key={photo.id} className="rk-card" style={{ padding: 8, borderRadius: 12 }}>
            <div style={{ aspectRatio: "4 / 3", background: "var(--surface-2)", borderRadius: 8, overflow: "hidden" }}>
              <PhotoVisual photo={photo} loading="lazy" decoding="async" />
            </div>
            <input
              className="rk-input"
              placeholder="Caption"
              value={photo.caption ?? ""}
              onChange={(e) => {
                const next = [...photos];
                next[index] = { ...photo, caption: e.target.value };
                setPhotos(next);
                save.markDirty();
              }}
            />
            <RowActions
              onUp={() => { setPhotos(moveItem(photos, index, -1)); save.markDirty(); }}
              onDown={() => { setPhotos(moveItem(photos, index, 1)); save.markDirty(); }}
              onDelete={() => {
                void remove.run(async () => {
                  const result = await deletePhoto(photo.id);
                  if (!result.ok) return result;
                  setPhotos((current) => current.filter((item) => item.id !== photo.id));
                  return result;
                });
              }}
              deletePending={remove.pending}
            />
          </div>
        ))}
      </div>
      <InlineSaveStatus status={remove.status} error={remove.error} announcement={remove.announcement} successLabel="Deleted" />
      <SaveBar state={save.status} error={save.error} announcement={save.announcement} />
    </form>
  );
}

function ReelsTab({ data }: { data: DashboardProfileData }) {
  const [videos, setVideos] = useState(data.videos);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const save = useSaveFeedback();
  const add = useSaveFeedback({ successMessage: "Added", errorFallback: "Could not add that reel." });
  const feature = useSaveFeedback({ successMessage: "Saved", errorFallback: "Could not update the featured reel." });
  const remove = useSaveFeedback({ successMessage: "Deleted", errorFallback: "Could not delete that reel." });

  async function persist() {
    return save.run(() =>
      firstFailure([
        ...videos.map((video) => () => updateVideo({ id: video.id, title: video.title, caption: video.caption })),
        () => reorderVideos(videos.map((video) => video.id)),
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
      <label>
        <span className="rk-label">YouTube URL</span>
        <input
          className="rk-input"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            if (add.status === "error") add.markDirty();
          }}
          placeholder="https://www.youtube.com/watch?v="
        />
      </label>
      <label>
        <span className="rk-label">Title</span>
        <input className="rk-input" value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <SaveButton
        type="button"
        className="rk-btn rk-btn-secondary"
        pending={add.pending}
        pendingLabel="Adding…"
        idleLabel={`Add reel (${videos.length} of ${CAPS.videos})`}
        disabled={videos.length >= CAPS.videos}
        onClick={() => {
          if (add.pending) return;
          void add.run(async () => {
            const result = await addVideo({ urlOrId: url, title: title || "Highlight reel" });
            if (!result.ok || !result.data) {
              return { ok: false, error: result.ok ? "Could not add reel." : result.error };
            }
            setVideos((current) => [
              ...current,
              {
                ...result.data!,
                is_featured: current.length === 0,
                sort_order: current.length,
              },
            ]);
            setUrl("");
            setTitle("");
            return { ok: true };
          });
        }}
      >
        Add reel ({videos.length} of {CAPS.videos})
      </SaveButton>
      <InlineSaveStatus status={add.status} error={add.error} announcement={add.announcement} successLabel="Added" />
      {videos.map((video, index) => (
        <div key={video.id} className="rk-card" style={{ padding: 12, borderRadius: 12 }}>
          <input className="rk-input" value={video.title} onChange={(e) => {
            const next = [...videos];
            next[index] = { ...video, title: e.target.value };
            setVideos(next);
            save.markDirty();
          }} />
          <label style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 44 }}>
            <input
              type="radio"
              name="featured"
              checked={video.is_featured}
              disabled={feature.pending}
              onChange={() => {
                const previous = videos;
                setVideos(videos.map((item) => ({ ...item, is_featured: item.id === video.id })));
                void feature.run(async () => {
                  const result = await setFeaturedVideo(video.id);
                  if (!result.ok) {
                    setVideos(previous);
                    return result;
                  }
                  return result;
                });
              }}
            />
            Featured
          </label>
          <RowActions
            onUp={() => { setVideos(moveItem(videos, index, -1)); save.markDirty(); }}
            onDown={() => { setVideos(moveItem(videos, index, 1)); save.markDirty(); }}
            onDelete={() => {
              void remove.run(async () => {
                const result = await deleteVideo(video.id);
                if (!result.ok) return result;
                setVideos((current) => current.filter((item) => item.id !== video.id));
                return result;
              });
            }}
            deletePending={remove.pending}
          />
        </div>
      ))}
      <InlineSaveStatus status={feature.status} error={feature.error} announcement={feature.announcement} />
      <InlineSaveStatus status={remove.status} error={remove.error} announcement={remove.announcement} successLabel="Deleted" />
      <SaveBar state={save.status} error={save.error} announcement={save.announcement} />
    </form>
  );
}

function RowActions({
  onUp,
  onDown,
  onDelete,
  deletePending = false,
}: {
  onUp: () => void;
  onDown: () => void;
  onDelete: () => void;
  deletePending?: boolean;
}) {
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <button type="button" className="rk-btn rk-btn-secondary" onClick={onUp}>Move up</button>
      <button type="button" className="rk-btn rk-btn-secondary" onClick={onDown}>Move down</button>
      <SaveButton
        type="button"
        className="rk-btn rk-btn-secondary"
        pending={deletePending}
        pendingLabel="Deleting…"
        idleLabel="Delete"
        onClick={onDelete}
      />
    </div>
  );
}

function EmptyCard({ text, action, onClick }: { text: string; action: string; onClick: () => void }) {
  return (
    <div className="rk-card" style={{ padding: 16, borderRadius: 12 }}>
      <p>{text}</p>
      <button type="button" className="rk-btn rk-btn-primary" onClick={onClick}>{action}</button>
    </div>
  );
}

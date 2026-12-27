"use client";

import { useState } from "react";
import Link from "next/link";
import { CAPS } from "@/lib/caps";
import { collectionTitleFor, ROLE_PRESET_META, ROLE_PRESETS } from "@/lib/presets/role-presets";
import { SOCIAL_PLATFORMS, defaultSocialLabel, type SocialLink } from "@/lib/validation/links";
import { moveItem } from "@/lib/utils";
import { updateProfile, updateSocialLinks, updateTheme, saveMediaPath } from "@/actions/profile";
import { deleteStat, reorderStats, upsertStat } from "@/actions/stats";
import {
  deleteCollectionItem,
  reorderCollectionItems,
  updateCollectionTitle,
  upsertCollectionItem,
} from "@/actions/collection";
import { deletePhoto, registerPhoto, reorderPhotos, updatePhotoCaption } from "@/actions/photos";
import { addVideo, deleteVideo, reorderVideos, setFeaturedVideo, updateVideo } from "@/actions/videos";
import { MediaUploader } from "@/components/dashboard/MediaUploader";
import { SaveBar, type SaveState } from "@/components/dashboard/SaveBar";
import { ThemePicker } from "@/components/dashboard/ThemePicker";
import type { DashboardProfileData } from "@/lib/data/dashboard";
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
  const [mode, setMode] = useState(data.profile.theme_mode);
  const [preset, setPreset] = useState(data.profile.accent_preset);
  const [color, setColor] = useState(data.profile.accent_color);
  const [links, setLinks] = useState<SocialLink[]>(() =>
    SOCIAL_PLATFORMS.map((platform) => {
      const existing = data.profile.social_links.find((link) => link.platform === platform);
      return existing ?? { id: platform, platform, label: defaultSocialLabel(platform), url: "" };
    }),
  );
  const [state, setState] = useState<SaveState>("idle");
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setState("saving");
    const identity = await updateProfile({
      handle,
      displayName,
      rolePreset,
      tagline,
      location,
      bio,
    });
    const theme = await updateTheme({ themeMode: mode, accentPreset: preset, accentColor: color });
    const filled = links.filter((link) => link.url.trim());
    const social = await updateSocialLinks(filled);
    if (!identity.ok || !theme.ok || !social.ok) {
      setError((!identity.ok && identity.error) || (!theme.ok && theme.error) || (!social.ok && social.error) || "Save failed");
      setState("error");
      return;
    }
    setState("saved");
    window.setTimeout(() => setState("idle"), 2000);
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="rk-card" style={{ padding: 16, borderRadius: 12, display: "grid", gap: 12 }}>
        <h2 className="rk-section-title">Identity</h2>
        <MediaUploader
          label="Banner — keep faces and cars near the center"
          kind="hero"
          path={data.profile.hero_path ?? ""}
          userId={data.profile.user_id}
          onUploaded={(path) => saveMediaPath("hero_path", path)}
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
          <input className="rk-input" value={displayName} onChange={(e) => { setDisplayName(e.target.value); setState("dirty"); }} />
        </label>
        <label>
          <span className="rk-label">Handle</span>
          <input className="rk-input" value={handle} onChange={(e) => { setHandle(e.target.value); setState("dirty"); }} />
          <div className="rk-help">Public URL: /p/{handle || "your-handle"}</div>
        </label>
        <label>
          <span className="rk-label">Role preset</span>
          <select className="rk-select" value={rolePreset} onChange={(e) => { setRolePreset(e.target.value as typeof rolePreset); setState("dirty"); }}>
            {ROLE_PRESETS.map((presetId) => (
              <option key={presetId} value={presetId}>
                {ROLE_PRESET_META[presetId].label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="rk-label">Tagline</span>
          <input className="rk-input" value={tagline} maxLength={140} onChange={(e) => { setTagline(e.target.value); setState("dirty"); }} />
        </label>
        <label>
          <span className="rk-label">Location</span>
          <input className="rk-input" value={location} maxLength={80} onChange={(e) => { setLocation(e.target.value); setState("dirty"); }} />
        </label>
        <label>
          <span className="rk-label">Bio</span>
          <textarea className="rk-textarea" value={bio} maxLength={1500} onChange={(e) => { setBio(e.target.value); setState("dirty"); }} />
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
          setState("dirty");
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
                setState("dirty");
              }}
            />
          </label>
        ))}
      </div>
      <SaveBar state={state} error={error} onSave={save} />
    </div>
  );
}

function StatsTab({ data }: { data: DashboardProfileData }) {
  const [stats, setStats] = useState(data.stats);
  const [state, setState] = useState<SaveState>("idle");
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setState("saving");
    for (const stat of stats) {
      const result = await upsertStat({ id: stat.id.startsWith("new-") ? undefined : stat.id, label: stat.label, value: stat.value });
      if (!result.ok) {
        setError(result.error);
        setState("error");
        return;
      }
    }
    const reorder = await reorderStats(stats.filter((stat) => !stat.id.startsWith("new-")).map((stat) => stat.id));
    if (!reorder.ok) {
      setError(reorder.error);
      setState("error");
      return;
    }
    setState("saved");
  }

  return (
    <div>
      {stats.length === 0 ? <EmptyCard text="No stats yet." action="Add a stat" onClick={() => add()} /> : null}
      <div style={{ display: "grid", gap: 8 }}>
        {stats.map((stat, index) => (
          <div key={stat.id} className="rk-card" style={{ padding: 12, borderRadius: 12, display: "grid", gap: 8 }}>
            <input className="rk-input" value={stat.label} onChange={(e) => update(index, { label: e.target.value })} />
            <input className="rk-input" value={stat.value} onChange={(e) => update(index, { value: e.target.value })} />
            <RowActions
              onUp={() => { setStats(moveItem(stats, index, -1)); setState("dirty"); }}
              onDown={() => { setStats(moveItem(stats, index, 1)); setState("dirty"); }}
              onDelete={async () => {
                if (!stat.id.startsWith("new-")) await deleteStat(stat.id);
                setStats(stats.filter((item) => item.id !== stat.id));
              }}
            />
          </div>
        ))}
      </div>
      <button type="button" className="rk-btn rk-btn-secondary" disabled={stats.length >= CAPS.stats} onClick={add} style={{ marginTop: 12 }}>
        Add stat ({stats.length} of {CAPS.stats})
      </button>
      <SaveBar state={state} error={error} onSave={save} />
    </div>
  );

  function update(index: number, patch: Partial<(typeof stats)[number]>) {
    const next = [...stats];
    next[index] = { ...next[index], ...patch };
    setStats(next);
    setState("dirty");
  }
  function add() {
    if (stats.length >= CAPS.stats) return;
    setStats([...stats, { id: `new-${crypto.randomUUID()}`, profile_id: data.profile.id, label: "", value: "", sort_order: stats.length }]);
    setState("dirty");
  }
}

function ShowcaseTab({ data }: { data: DashboardProfileData }) {
  const [title, setTitle] = useState(data.profile.collection_title ?? "");
  const [items, setItems] = useState(data.collection);
  const [editing, setEditing] = useState<CollectionItem | null>(items[0] ?? null);
  const [state, setState] = useState<SaveState>("idle");
  const [error, setError] = useState<string | null>(null);
  const noun = ROLE_PRESET_META[data.profile.role_preset].collectionNoun;

  async function save() {
    setState("saving");
    const titleResult = await updateCollectionTitle(title || null);
    if (!titleResult.ok) {
      setError(titleResult.error);
      setState("error");
      return;
    }
    for (const item of items) {
      const result = await upsertCollectionItem({
        id: item.id.startsWith("new-") ? undefined : item.id,
        title: item.title,
        category: item.category,
        note: item.note,
        photoPath: item.photo_path,
        specs: item.specs,
      });
      if (!result.ok) {
        setError(result.error);
        setState("error");
        return;
      }
    }
    await reorderCollectionItems(items.filter((item) => !item.id.startsWith("new-")).map((item) => item.id));
    setState("saved");
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <label>
        <span className="rk-label">Custom section title</span>
        <input className="rk-input" value={title} maxLength={60} onChange={(e) => { setTitle(e.target.value); setState("dirty"); }} />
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
            onUp={() => { setItems(moveItem(items, index, -1)); setState("dirty"); }}
            onDown={() => { setItems(moveItem(items, index, 1)); setState("dirty"); }}
            onDelete={async () => {
              if (!item.id.startsWith("new-")) await deleteCollectionItem(item.id);
              setItems(items.filter((row) => row.id !== item.id));
            }}
          />
        </div>
      ))}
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
            setState("dirty");
          }}
        />
      ) : null}
      <SaveBar state={state} error={error} onSave={save} label={`Save ${collectionTitleFor(data.profile.role_preset, title)}`} />
    </div>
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
    setState("dirty");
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
  const [state, setState] = useState<SaveState>("idle");

  return (
    <div>
      <p className="rk-help tabular">{photos.length} of {CAPS.photos}</p>
      <MediaUploader
        label="Add photos"
        kind="gallery"
        path=""
        userId={data.profile.user_id}
        onUploaded={async (path, width, height) => {
          if (photos.length >= CAPS.photos) return;
          await registerPhoto({ storagePath: path, width, height });
          setPhotos([...photos, { id: crypto.randomUUID(), profile_id: data.profile.id, storage_path: path, caption: null, width, height, sort_order: photos.length }]);
        }}
      />
      <div className="rk-gallery" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8, marginTop: 16 }}>
        {photos.map((photo, index) => (
          <div key={photo.id} className="rk-card" style={{ padding: 8, borderRadius: 12 }}>
            <div style={{ aspectRatio: "4 / 3", background: "var(--surface-2)", borderRadius: 8 }} />
            <input
              className="rk-input"
              placeholder="Caption"
              value={photo.caption ?? ""}
              onChange={(e) => {
                const next = [...photos];
                next[index] = { ...photo, caption: e.target.value };
                setPhotos(next);
                setState("dirty");
              }}
            />
            <RowActions
              onUp={() => setPhotos(moveItem(photos, index, -1))}
              onDown={() => setPhotos(moveItem(photos, index, 1))}
              onDelete={async () => {
                await deletePhoto(photo.id);
                setPhotos(photos.filter((item) => item.id !== photo.id));
              }}
            />
          </div>
        ))}
      </div>
      <SaveBar
        state={state}
        onSave={async () => {
          for (const photo of photos) await updatePhotoCaption(photo.id, photo.caption);
          await reorderPhotos(photos.map((photo) => photo.id));
          setState("saved");
        }}
      />
    </div>
  );
}

function ReelsTab({ data }: { data: DashboardProfileData }) {
  const [videos, setVideos] = useState(data.videos);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [state, setState] = useState<SaveState>("idle");
  const [error, setError] = useState<string | null>(null);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <label>
        <span className="rk-label">YouTube URL</span>
        <input
          className="rk-input"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            if (error) {
              setError(null);
              setState("idle");
            }
          }}
          placeholder="https://www.youtube.com/watch?v="
        />
      </label>
      <label>
        <span className="rk-label">Title</span>
        <input className="rk-input" value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <button
        type="button"
        className="rk-btn rk-btn-secondary"
        disabled={videos.length >= CAPS.videos}
        onClick={async () => {
          const result = await addVideo({ urlOrId: url, title: title || "Highlight reel" });
          if (!result.ok || !result.data) {
            setError(result.ok ? "Could not add reel." : result.error);
            setState("error");
            return;
          }
          setVideos((current) => [
            ...current,
            {
              ...result.data!,
              is_featured: current.length === 0,
              sort_order: current.length,
            },
          ]);
          setError(null);
          setState("idle");
          setUrl("");
          setTitle("");
        }}
      >
        Add reel ({videos.length} of {CAPS.videos})
      </button>
      {videos.map((video, index) => (
        <div key={video.id} className="rk-card" style={{ padding: 12, borderRadius: 12 }}>
          <input className="rk-input" value={video.title} onChange={(e) => {
            const next = [...videos];
            next[index] = { ...video, title: e.target.value };
            setVideos(next);
            setState("dirty");
          }} />
          <label style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 44 }}>
            <input
              type="radio"
              name="featured"
              checked={video.is_featured}
              onChange={() => {
                setVideos(videos.map((item) => ({ ...item, is_featured: item.id === video.id })));
                void setFeaturedVideo(video.id);
              }}
            />
            Featured
          </label>
          <RowActions
            onUp={() => setVideos(moveItem(videos, index, -1))}
            onDown={() => setVideos(moveItem(videos, index, 1))}
            onDelete={async () => {
              await deleteVideo(video.id);
              setVideos(videos.filter((item) => item.id !== video.id));
            }}
          />
        </div>
      ))}
      <SaveBar
        state={state}
        error={error}
        onSave={async () => {
          for (const video of videos) await updateVideo({ id: video.id, title: video.title, caption: video.caption });
          await reorderVideos(videos.map((video) => video.id));
          setState("saved");
        }}
      />
    </div>
  );
}

function RowActions({ onUp, onDown, onDelete }: { onUp: () => void; onDown: () => void; onDelete: () => void }) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <button type="button" className="rk-btn rk-btn-secondary" onClick={onUp}>Move up</button>
      <button type="button" className="rk-btn rk-btn-secondary" onClick={onDown}>Move down</button>
      <button type="button" className="rk-btn rk-btn-secondary" onClick={onDelete}>Delete</button>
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

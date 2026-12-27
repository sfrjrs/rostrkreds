"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { prepareImage } from "@/lib/media/prepare-image";
import { isDemoMode } from "@/lib/env";

export function MediaUploader({
  label,
  kind,
  path,
  userId,
  teamId,
  onUploaded,
}: {
  label: string;
  kind: "avatar" | "logo" | "hero" | "gallery" | "collection";
  path: string;
  userId: string;
  teamId?: string;
  onUploaded: (storagePath: string, width: number, height: number) => Promise<unknown> | unknown;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const prepared = await prepareImage(file, kind);
      if (isDemoMode()) {
        await onUploaded(`demo:${kind}`, prepared.width, prepared.height);
        return;
      }
      const supabase = createClient();
      const ext = prepared.mimeType === "image/webp" ? "webp" : "jpg";
      const id = crypto.randomUUID();
      const storagePath = teamId
        ? `teams/${userId}/${teamId}/${kind === "logo" ? "logo" : "hero"}/${id}.${ext}`
        : `profiles/${userId}/${kind === "avatar" ? "avatar" : kind}/${id}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("public-media").upload(storagePath, prepared.blob, {
        contentType: prepared.mimeType,
        upsert: false,
      });
      if (uploadError) throw uploadError;
      await onUploaded(storagePath, prepared.width, prepared.height);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <label style={{ display: "block" }}>
      <span className="rk-label">{label}</span>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        disabled={busy}
        onChange={(event) => onFile(event.target.files?.[0])}
      />
      <div className="rk-help">{busy ? "Uploading…" : path ? "Replace image" : "PNG, JPEG, or WebP up to 5 MB"}</div>
      {error ? <div className="rk-error">{error}</div> : null}
    </label>
  );
}

"use client";

import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { prepareImage } from "@/lib/media/prepare-image";
import { isDemoMode } from "@/lib/env";
import { isFailedResult, type SaveActionResult } from "@/lib/save-feedback";
import { InlineSaveStatus } from "@/components/dashboard/SaveFeedback";
import { useSaveFeedback } from "@/hooks/useSaveFeedback";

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
  onUploaded: (storagePath: string, width: number, height: number) => Promise<SaveActionResult> | SaveActionResult;
}) {
  const upload = useSaveFeedback({ successMessage: "Uploaded", errorFallback: "Upload failed." });
  const [previewPath, setPreviewPath] = useState(path);

  async function onFile(file: File | undefined) {
    if (!file || upload.pending) return;
    await upload.run(async () => {
      const prepared = await prepareImage(file, kind);
      let storagePath: string;
      if (isDemoMode()) {
        storagePath = await blobToDataUrl(prepared.blob, prepared.mimeType);
      } else {
        const supabase = createClient();
        const ext = prepared.mimeType === "image/webp" ? "webp" : "jpg";
        const id = crypto.randomUUID();
        storagePath = teamId
          ? `teams/${userId}/${teamId}/${kind === "logo" ? "logo" : "hero"}/${id}.${ext}`
          : `profiles/${userId}/${kind === "avatar" ? "avatar" : kind}/${id}.${ext}`;
        const { error: uploadError } = await supabase.storage.from("public-media").upload(storagePath, prepared.blob, {
          contentType: prepared.mimeType,
          upsert: false,
        });
        if (uploadError) throw uploadError;
      }
      const saved = await onUploaded(storagePath, prepared.width, prepared.height);
      if (isFailedResult(saved)) return saved;
      setPreviewPath(storagePath);
      return { ok: true };
    }, { successMessage: "Uploaded" });
  }

  return (
    <label style={{ display: "block" }}>
      <span className="rk-label">{label}</span>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        disabled={upload.pending}
        aria-busy={upload.pending}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void onFile(file);
        }}
      />
      <div className="rk-help">
        {upload.pending ? "Uploading…" : previewPath ? "Replace image" : "PNG, JPEG, or WebP up to 5 MB"}
      </div>
      <InlineSaveStatus
        status={upload.status}
        error={upload.error}
        announcement={upload.announcement}
        successLabel="Uploaded"
      />
    </label>
  );
}

function blobToDataUrl(blob: Blob, mimeType: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read image."));
    };
    reader.onerror = () => reject(new Error("Could not read image."));
    reader.readAsDataURL(blob.type ? blob : new Blob([blob], { type: mimeType }));
  });
}

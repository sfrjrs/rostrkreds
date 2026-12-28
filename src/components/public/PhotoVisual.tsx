import React from "react";
import { publicMediaUrl } from "@/lib/supabase/storage";
import { DemoArt, isDemoArt } from "@/components/public/DemoArt";
import type { ProfilePhoto } from "@/types/domain";

export function PhotoVisual({
  photo,
  loading,
  decoding,
}: {
  photo: ProfilePhoto;
  loading?: "lazy" | "eager";
  decoding?: "async" | "sync" | "auto";
}) {
  if (isDemoArt(photo.storage_path)) {
    return <DemoArt path={photo.storage_path} label={photo.caption || "Gallery photo"} />;
  }
  const src = publicMediaUrl(photo.storage_path);
  if (!src) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={photo.caption || ""}
      loading={loading}
      decoding={decoding}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
}

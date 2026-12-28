import { getSupabaseUrl } from "@/lib/env";

export function publicMediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("/") ||
    path.startsWith("data:") ||
    path.startsWith("blob:")
  ) {
    return path;
  }
  const base = getSupabaseUrl();
  if (!base) return null;
  return `${base.replace(/\/$/, "")}/storage/v1/object/public/public-media/${path}`;
}

export function profileMediaPath(
  userId: string,
  kind: "avatar" | "hero" | "gallery" | "collection",
  id: string,
  ext = "webp",
): string {
  return `profiles/${userId}/${kind}/${id}.${ext}`;
}

export function teamMediaPath(
  userId: string,
  teamId: string,
  kind: "logo" | "hero",
  id: string,
  ext = "webp",
): string {
  return `teams/${userId}/${teamId}/${kind}/${id}.${ext}`;
}

"use server";

import { revalidatePath } from "next/cache";
import { CAPS } from "@/lib/caps";
import { isDemoMode } from "@/lib/env";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isOwnedProfileStoragePath } from "@/lib/storage-path";
import type { ActionResult } from "@/types/domain";

export async function registerPhoto(input: {
  storagePath: string;
  width: number;
  height: number;
  caption?: string | null;
}): Promise<ActionResult<{ id: string }>> {
  const { user, profile } = await requireProfile();
  if (!isOwnedProfileStoragePath(input.storagePath, user.id)) {
    return { ok: false, error: "Invalid storage path." };
  }
  if (isDemoMode()) return { ok: true, data: { id: crypto.randomUUID() } };
  const supabase = await createClient();
  const { count } = await supabase
    .from("profile_photos")
    .select("id", { count: "exact", head: true })
    .eq("profile_id", profile.id);
  if ((count ?? 0) >= CAPS.photos) {
    return { ok: false, error: `Gallery photos are limited to ${CAPS.photos}.` };
  }
  const { data, error } = await supabase
    .from("profile_photos")
    .insert({
      profile_id: profile.id,
      storage_path: input.storagePath,
      width: input.width,
      height: input.height,
      caption: input.caption ?? null,
      sort_order: count ?? 0,
    })
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: error?.message ?? "Could not add photo." };
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true, data: { id: data.id } };
}

export async function updatePhotoCaption(id: string, caption: string | null): Promise<ActionResult> {
  const { profile } = await requireProfile();
  if (caption && caption.length > 160) return { ok: false, error: "Caption is limited to 160 characters." };
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase
    .from("profile_photos")
    .update({ caption: caption?.trim() || null })
    .eq("id", id)
    .eq("profile_id", profile.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true };
}

export async function deletePhoto(id: string): Promise<ActionResult> {
  const { profile } = await requireProfile();
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { data } = await supabase
    .from("profile_photos")
    .select("storage_path")
    .eq("id", id)
    .eq("profile_id", profile.id)
    .maybeSingle();
  const { error } = await supabase.from("profile_photos").delete().eq("id", id).eq("profile_id", profile.id);
  if (error) return { ok: false, error: error.message };
  if (data?.storage_path) await supabase.storage.from("public-media").remove([data.storage_path]);
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true };
}

export async function reorderPhotos(ids: string[]): Promise<ActionResult> {
  const { profile } = await requireProfile();
  if (ids.length > CAPS.photos) return { ok: false, error: `Gallery photos are limited to ${CAPS.photos}.` };
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  for (const [index, id] of ids.entries()) {
    const { error } = await supabase
      .from("profile_photos")
      .update({ sort_order: index })
      .eq("id", id)
      .eq("profile_id", profile.id);
    if (error) return { ok: false, error: error.message };
  }
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true };
}

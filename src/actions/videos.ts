"use server";

import { revalidatePath } from "next/cache";
import { CAPS } from "@/lib/caps";
import { isDemoMode } from "@/lib/env";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { videoInputSchema } from "@/lib/validation/schemas";
import type { ActionResult, ProfileVideo } from "@/types/domain";

export async function addVideo(input: {
  urlOrId: string;
  title: string;
  caption?: string | null;
}): Promise<ActionResult<ProfileVideo>> {
  const { profile } = await requireProfile();
  const parsed = videoInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the video." };

  if (isDemoMode()) {
    return {
      ok: true,
      data: {
        id: crypto.randomUUID(),
        profile_id: profile.id,
        youtube_video_id: parsed.data.youtubeVideoId,
        title: parsed.data.title,
        caption: parsed.data.caption ?? null,
        is_featured: false,
        sort_order: 0,
      },
    };
  }

  const supabase = await createClient();
  const { count } = await supabase
    .from("profile_videos")
    .select("id", { count: "exact", head: true })
    .eq("profile_id", profile.id);
  if ((count ?? 0) >= CAPS.videos) {
    return { ok: false, error: `Highlight reels are limited to ${CAPS.videos}.` };
  }
  const { data, error } = await supabase
    .from("profile_videos")
    .insert({
      profile_id: profile.id,
      youtube_video_id: parsed.data.youtubeVideoId,
      title: parsed.data.title,
      caption: parsed.data.caption ?? null,
      is_featured: (count ?? 0) === 0,
      sort_order: count ?? 0,
    })
    .select("*")
    .single();
  if (error || !data) return { ok: false, error: error?.message ?? "Could not add reel." };
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true, data: data as ProfileVideo };
}

export async function updateVideo(input: {
  id: string;
  title: string;
  caption: string | null;
}): Promise<ActionResult> {
  const { profile } = await requireProfile();
  if (!input.title.trim() || input.title.length > 100) {
    return { ok: false, error: "Title must be 1–100 characters." };
  }
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase
    .from("profile_videos")
    .update({ title: input.title.trim(), caption: input.caption?.trim() || null })
    .eq("id", input.id)
    .eq("profile_id", profile.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true };
}

export async function setFeaturedVideo(id: string): Promise<ActionResult> {
  const { profile } = await requireProfile();
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error: clearError } = await supabase
    .from("profile_videos")
    .update({ is_featured: false })
    .eq("profile_id", profile.id)
    .eq("is_featured", true);
  if (clearError) return { ok: false, error: clearError.message };
  const { error } = await supabase
    .from("profile_videos")
    .update({ is_featured: true })
    .eq("id", id)
    .eq("profile_id", profile.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true };
}

export async function deleteVideo(id: string): Promise<ActionResult> {
  const { profile } = await requireProfile();
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase.from("profile_videos").delete().eq("id", id).eq("profile_id", profile.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true };
}

export async function reorderVideos(ids: string[]): Promise<ActionResult> {
  const { profile } = await requireProfile();
  if (ids.length > CAPS.videos) return { ok: false, error: `Highlight reels are limited to ${CAPS.videos}.` };
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  for (const [index, id] of ids.entries()) {
    const { error } = await supabase
      .from("profile_videos")
      .update({ sort_order: index })
      .eq("id", id)
      .eq("profile_id", profile.id);
    if (error) return { ok: false, error: error.message };
  }
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true };
}

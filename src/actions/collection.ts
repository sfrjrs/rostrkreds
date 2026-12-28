"use server";

import { revalidatePath } from "next/cache";
import { CAPS } from "@/lib/caps";
import { isDemoMode } from "@/lib/env";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { collectionItemSchema } from "@/lib/validation/schemas";
import type { ActionResult, SpecRow } from "@/types/domain";

export async function upsertCollectionItem(input: {
  id?: string;
  title: string;
  category: string | null;
  note: string | null;
  photoPath?: string | null;
  specs: SpecRow[];
}): Promise<ActionResult<{ id: string }>> {
  const { profile } = await requireProfile();
  const parsed = collectionItemSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the item." };
  if (parsed.data.specs.length > CAPS.specRows) {
    return { ok: false, error: `Spec rows are limited to ${CAPS.specRows}.` };
  }
  if (isDemoMode()) return { ok: true, data: { id: parsed.data.id ?? crypto.randomUUID() } };

  const supabase = await createClient();
  if (!parsed.data.id) {
    const { count } = await supabase
      .from("profile_collection_items")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", profile.id);
    if ((count ?? 0) >= CAPS.collectionItems) {
      return { ok: false, error: `Showcase items are limited to ${CAPS.collectionItems}.` };
    }
    const { data, error } = await supabase
      .from("profile_collection_items")
      .insert({
        profile_id: profile.id,
        title: parsed.data.title,
        category: parsed.data.category,
        note: parsed.data.note,
        photo_path: parsed.data.photoPath ?? null,
        specs: parsed.data.specs,
        sort_order: count ?? 0,
      })
      .select("id")
      .single();
    if (error || !data) return { ok: false, error: error?.message ?? "Could not save item." };
    revalidatePath(`/p/${profile.handle}`);
    return { ok: true, data: { id: data.id } };
  }

  const { error } = await supabase
    .from("profile_collection_items")
    .update({
      title: parsed.data.title,
      category: parsed.data.category,
      note: parsed.data.note,
      photo_path: parsed.data.photoPath ?? null,
      specs: parsed.data.specs,
    })
    .eq("id", parsed.data.id)
    .eq("profile_id", profile.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true, data: { id: parsed.data.id } };
}

export async function deleteCollectionItem(id: string): Promise<ActionResult> {
  const { profile } = await requireProfile();
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { data } = await supabase
    .from("profile_collection_items")
    .select("photo_path")
    .eq("id", id)
    .eq("profile_id", profile.id)
    .maybeSingle();
  const { error } = await supabase
    .from("profile_collection_items")
    .delete()
    .eq("id", id)
    .eq("profile_id", profile.id);
  if (error) return { ok: false, error: error.message };
  if (data?.photo_path) await supabase.storage.from("public-media").remove([data.photo_path]);
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true };
}

export async function reorderCollectionItems(ids: string[]): Promise<ActionResult> {
  const { profile } = await requireProfile();
  if (ids.length > CAPS.collectionItems) {
    return { ok: false, error: `Showcase items are limited to ${CAPS.collectionItems}.` };
  }
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  for (const [index, id] of ids.entries()) {
    const { error } = await supabase
      .from("profile_collection_items")
      .update({ sort_order: index })
      .eq("id", id)
      .eq("profile_id", profile.id);
    if (error) return { ok: false, error: error.message };
  }
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true };
}

export async function updateCollectionTitle(title: string | null): Promise<ActionResult> {
  const { profile } = await requireProfile();
  if (title && title.length > 60) return { ok: false, error: "Custom title is limited to 60 characters." };
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ collection_title: title?.trim() || null })
    .eq("id", profile.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true };
}

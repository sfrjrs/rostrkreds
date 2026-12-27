"use server";

import { revalidatePath } from "next/cache";
import { CAPS } from "@/lib/caps";
import { isDemoMode } from "@/lib/env";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { statSchema } from "@/lib/validation/schemas";
import type { ActionResult } from "@/types/domain";

export async function upsertStat(input: { id?: string; label: string; value: string }): Promise<ActionResult> {
  const { profile } = await requireProfile();
  const parsed = statSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the stat." };
  if (isDemoMode()) return { ok: true };

  const supabase = await createClient();
  if (!parsed.data.id) {
    const { count } = await supabase
      .from("profile_stats")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", profile.id);
    if ((count ?? 0) >= CAPS.stats) {
      return { ok: false, error: `Stats are limited to ${CAPS.stats}.` };
    }
    const { error } = await supabase.from("profile_stats").insert({
      profile_id: profile.id,
      label: parsed.data.label,
      value: parsed.data.value,
      sort_order: count ?? 0,
    });
    if (error) return { ok: false, error: error.message };
  } else {
    const { error } = await supabase
      .from("profile_stats")
      .update({ label: parsed.data.label, value: parsed.data.value })
      .eq("id", parsed.data.id)
      .eq("profile_id", profile.id);
    if (error) return { ok: false, error: error.message };
  }
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true };
}

export async function deleteStat(id: string): Promise<ActionResult> {
  const { profile } = await requireProfile();
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase.from("profile_stats").delete().eq("id", id).eq("profile_id", profile.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true };
}

export async function reorderStats(ids: string[]): Promise<ActionResult> {
  const { profile } = await requireProfile();
  if (ids.length > CAPS.stats) return { ok: false, error: `Stats are limited to ${CAPS.stats}.` };
  if (isDemoMode()) return { ok: true };
  const supabase = await createClient();
  for (const [index, id] of ids.entries()) {
    const { error } = await supabase
      .from("profile_stats")
      .update({ sort_order: index })
      .eq("id", id)
      .eq("profile_id", profile.id);
    if (error) return { ok: false, error: error.message };
  }
  revalidatePath(`/p/${profile.handle}`);
  return { ok: true };
}

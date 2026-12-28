import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { getDemoProfile } from "@/lib/demo/store";
import { DEMO_PROFILE } from "@/lib/demo/sample-data";

export async function getSessionUser() {
  if (isDemoMode()) {
    return { id: DEMO_PROFILE.user_id, email: "alex@example.com" };
  }
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  if (typeof sub !== "string") return null;
  const email = typeof data?.claims?.email === "string" ? data.claims.email : null;
  return { id: sub, email };
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireProfile() {
  const user = await requireUser();
  if (isDemoMode()) {
    return { user, profile: getDemoProfile() };
  }
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle();
  if (!profile) redirect("/onboarding");
  return { user, profile };
}

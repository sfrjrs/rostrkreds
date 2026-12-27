"use server";

import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { signInSchema, signUpSchema } from "@/lib/validation/schemas";
import type { ActionResult } from "@/types/domain";

export async function signUpWithAgeGate(formData: FormData): Promise<ActionResult> {
  const parsed = signUpSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    ageConfirmed: formData.get("ageConfirmed") === "on" || formData.get("ageConfirmed") === "true",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  if (parsed.data.ageConfirmed !== true) {
    return { ok: false, error: "Confirm that you are 18 or older." };
  }
  if (isDemoMode()) {
    redirect("/onboarding");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { age_confirmed: true, age_confirmed_at: new Date().toISOString() },
    },
  });
  if (error) return { ok: false, error: error.message };
  redirect("/onboarding");
}

export async function signIn(formData: FormData): Promise<ActionResult> {
  const parsed = signInSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, error: "Enter a valid email and password." };
  }
  if (isDemoMode()) redirect("/dashboard");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { ok: false, error: error.message };
  redirect("/dashboard");
}

export async function signOut() {
  if (!isDemoMode()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}

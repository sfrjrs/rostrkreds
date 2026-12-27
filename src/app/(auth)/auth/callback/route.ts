import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/dashboard";

  if (isDemoMode()) {
    return NextResponse.redirect(new URL("/dashboard", url.origin));
  }

  if (code) {
    const supabase = await createClient();
    await supabase.auth.exchangeCodeForSession(code);
    const { data } = await supabase.auth.getClaims();
    const userId = data?.claims?.sub;
    if (typeof userId === "string") {
      const { data: profile } = await supabase.from("profiles").select("id").eq("user_id", userId).maybeSingle();
      if (!profile) {
        return NextResponse.redirect(new URL("/onboarding", url.origin));
      }
    }
  }

  return NextResponse.redirect(new URL(next, url.origin));
}

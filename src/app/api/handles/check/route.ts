import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { validateSlug } from "@/lib/validation/slugs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const type = url.searchParams.get("type") === "team" ? "team" : "profile";
  const value = url.searchParams.get("value") ?? "";
  const parsed = validateSlug(value, type === "team" ? "slug" : "handle");
  if (!parsed.ok) {
    return NextResponse.json({ available: false, error: parsed.error }, { status: 400 });
  }

  if (isDemoMode()) {
    const taken = type === "team" ? parsed.value === "apex-motorsport" : parsed.value === "alex-mercer";
    return NextResponse.json({ available: !taken, value: parsed.value });
  }

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const rpc = type === "team" ? "is_team_slug_available" : "is_handle_available";
  const arg = type === "team" ? { p_slug: parsed.value } : { p_handle: parsed.value };
  const { data, error } = await supabase.rpc(rpc, arg);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ available: Boolean(data), value: parsed.value });
}

import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/onboarding/OnboardingForm";
import { getSessionUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export default async function OnboardingPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  if (!isDemoMode()) {
    const supabase = await createClient();
    const { data: profile } = await supabase.from("profiles").select("id").eq("user_id", user.id).maybeSingle();
    if (profile) redirect("/dashboard");
  }

  return (
    <main className="rk-page" style={{ padding: 32 }}>
      <div className="rk-shell" style={{ maxWidth: 520 }}>
        <h1 className="rk-display">Claim your handle</h1>
        <OnboardingForm />
      </div>
    </main>
  );
}

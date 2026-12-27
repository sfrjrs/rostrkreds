import { redirect } from "next/navigation";
import { createProfile } from "@/actions/profile";
import { getSessionUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { ROLE_PRESET_META, ROLE_PRESETS } from "@/lib/presets/role-presets";

export default async function OnboardingPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  if (!isDemoMode()) {
    const supabase = await createClient();
    const { data: profile } = await supabase.from("profiles").select("id").eq("user_id", user.id).maybeSingle();
    if (profile) redirect("/dashboard");
  }

  async function action(formData: FormData) {
    "use server";
    const result = await createProfile(formData);
    if (result.ok) redirect("/dashboard");
  }

  return (
    <main className="rk-page" style={{ padding: 32 }}>
      <div className="rk-shell" style={{ maxWidth: 520 }}>
        <h1 className="rk-display">Claim your handle</h1>
        <form action={action} className="rk-card" style={{ padding: 20, borderRadius: 16, display: "grid", gap: 12, marginTop: 20 }}>
          <label>
            <span className="rk-label">Display name</span>
            <input className="rk-input" name="displayName" required maxLength={80} />
          </label>
          <label>
            <span className="rk-label">Handle</span>
            <input className="rk-input" name="handle" required minLength={3} maxLength={30} />
          </label>
          <label>
            <span className="rk-label">Role preset</span>
            <select className="rk-select" name="rolePreset" defaultValue="racer">
              {ROLE_PRESETS.map((preset) => (
                <option key={preset} value={preset}>
                  {ROLE_PRESET_META[preset].label}
                </option>
              ))}
            </select>
          </label>
          <label style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 44 }}>
            <input type="checkbox" name="ageConfirmed" />
            I confirm I am 18 or older
          </label>
          <button className="rk-btn rk-btn-primary" type="submit">
            Create profile
          </button>
        </form>
      </div>
    </main>
  );
}

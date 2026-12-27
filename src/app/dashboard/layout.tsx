import type { CSSProperties } from "react";
import { redirect } from "next/navigation";
import { DashboardChrome } from "@/components/dashboard/DashboardChrome";
import { requireProfile } from "@/lib/auth";
import { loadOwnedTeams } from "@/lib/data/dashboard";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireProfile();
  if (!profile) redirect("/onboarding");
  const teams = await loadOwnedTeams();

  return (
    <div
      className="rk-page"
      data-theme="light"
      style={
        {
          "--canvas": "#F8F8F7",
          "--surface": "#FFFFFF",
          "--surface-2": "#F1F1EF",
          "--ink": "#141413",
          "--ink-muted": "#5C5B57",
          "--border": "rgba(20,20,19,0.10)",
          "--border-strong": "rgba(20,20,19,0.18)",
          "--accent": "#E11D48",
          "--accent-solid": "#E11D48",
          "--accent-fg": "#FFFFFF",
        } as CSSProperties
      }
    >
      <DashboardChrome
        profile={profile}
        teams={teams}
        subject={{
          type: "profile",
          name: profile.display_name,
          href: `/p/${profile.handle}`,
          published: profile.is_published,
        }}
      />
      <div className="rk-shell" style={{ padding: "24px 0 120px" }}>
        {children}
      </div>
    </div>
  );
}

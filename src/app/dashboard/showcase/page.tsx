import { ProfileEditor } from "@/components/dashboard/ProfileEditor";
import { loadDashboardProfile } from "@/lib/data/dashboard";

export default async function DashboardShowcasePage() {
  const data = await loadDashboardProfile();
  return <ProfileEditor data={data} tab="showcase" />;
}

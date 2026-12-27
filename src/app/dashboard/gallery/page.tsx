import { ProfileEditor } from "@/components/dashboard/ProfileEditor";
import { loadDashboardProfile } from "@/lib/data/dashboard";

export default async function DashboardGalleryPage() {
  const data = await loadDashboardProfile();
  return <ProfileEditor data={data} tab="photos" />;
}

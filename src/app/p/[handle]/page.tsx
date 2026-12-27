import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfileView } from "@/components/public/ProfileView";
import { loadPublicProfile } from "@/lib/data/public";
import { publicMediaUrl } from "@/lib/supabase/storage";
import { truncate } from "@/lib/utils";

type Props = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const data = await loadPublicProfile(handle);
  if (!data || !data.profile.is_published) {
    return { title: "Draft Preview | RostrKreds", robots: { index: false, follow: false } };
  }
  const image =
    publicMediaUrl(data.profile.hero_path) ||
    publicMediaUrl(data.profile.avatar_path) ||
    `/api/og/profile/${data.profile.handle}`;
  return {
    title: `${data.profile.display_name} (@${data.profile.handle}) | RostrKreds`,
    description: data.profile.tagline || truncate(data.profile.bio || "", 155) || "View profile on RostrKreds",
    openGraph: { images: [image] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function ProfilePage({ params }: Props) {
  const { handle } = await params;
  const data = await loadPublicProfile(handle);
  if (!data) notFound();
  return <ProfileView data={data} />;
}

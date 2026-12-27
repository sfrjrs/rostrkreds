import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TeamView } from "@/components/public/TeamView";
import { loadPublicTeam } from "@/lib/data/public";
import { publicMediaUrl } from "@/lib/supabase/storage";
import { truncate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadPublicTeam(slug);
  if (!data || !data.team.is_published) {
    return { title: "Draft Preview | RostrKreds", robots: { index: false, follow: false } };
  }
  const image =
    publicMediaUrl(data.team.hero_path) ||
    publicMediaUrl(data.team.logo_path) ||
    `/api/og/team/${data.team.slug}`;
  return {
    title: `${data.team.name} | RostrKreds`,
    description: data.team.tagline || truncate(data.team.description || "", 155) || "View team on RostrKreds",
    openGraph: { images: [image] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function TeamPage({ params }: Props) {
  const { slug } = await params;
  const data = await loadPublicTeam(slug);
  if (!data) notFound();
  return <TeamView data={data} />;
}

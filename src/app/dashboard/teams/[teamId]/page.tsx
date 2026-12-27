import { notFound } from "next/navigation";
import { TeamEditor } from "@/components/dashboard/TeamEditor";
import { loadTeamEditor } from "@/lib/data/dashboard";

export default async function TeamEditorPage({ params }: { params: Promise<{ teamId: string }> }) {
  const { teamId } = await params;
  const data = await loadTeamEditor(teamId);
  if (!data) notFound();
  return <TeamEditor team={data.team} members={data.members} />;
}

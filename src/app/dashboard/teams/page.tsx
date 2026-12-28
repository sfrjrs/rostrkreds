import Link from "next/link";
import { CreateTeamForm } from "@/components/dashboard/CreateTeamForm";
import { loadOwnedTeams } from "@/lib/data/dashboard";

export default async function TeamsPage() {
  const teams = await loadOwnedTeams();

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <h1 className="rk-display">Teams</h1>
      {teams.map((team) => (
        <Link key={team.id} href={`/dashboard/teams/${team.id}`} className="rk-card" style={{ padding: 16, borderRadius: 12, textDecoration: "none" }}>
          <strong>{team.name}</strong>
          <div className="rk-help">/t/{team.slug}</div>
        </Link>
      ))}
      <CreateTeamForm />
    </div>
  );
}

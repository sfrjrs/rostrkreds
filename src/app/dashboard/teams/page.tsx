import Link from "next/link";
import { createTeam } from "@/actions/teams";
import { loadOwnedTeams } from "@/lib/data/dashboard";
import { redirect } from "next/navigation";

export default async function TeamsPage() {
  const teams = await loadOwnedTeams();

  async function action(formData: FormData) {
    "use server";
    const result = await createTeam(formData);
    if (result.ok && result.data?.id) redirect(`/dashboard/teams/${result.data.id}`);
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <h1 className="rk-display">Teams</h1>
      {teams.map((team) => (
        <Link key={team.id} href={`/dashboard/teams/${team.id}`} className="rk-card" style={{ padding: 16, borderRadius: 12, textDecoration: "none" }}>
          <strong>{team.name}</strong>
          <div className="rk-help">/t/{team.slug}</div>
        </Link>
      ))}
      <form action={action} className="rk-card" style={{ padding: 16, borderRadius: 12, display: "grid", gap: 12 }}>
        <h2 className="rk-section-title">Create team</h2>
        <label>
          <span className="rk-label">Name</span>
          <input className="rk-input" name="name" required />
        </label>
        <label>
          <span className="rk-label">Slug</span>
          <input className="rk-input" name="slug" required />
        </label>
        <label>
          <span className="rk-label">Category</span>
          <input className="rk-input" name="category" maxLength={60} placeholder="Racing team" />
        </label>
        <button className="rk-btn rk-btn-primary" type="submit">
          Create team
        </button>
      </form>
    </div>
  );
}

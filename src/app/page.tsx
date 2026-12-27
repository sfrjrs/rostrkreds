import Link from "next/link";
import { isDemoMode } from "@/lib/env";

export default function HomePage() {
  const demo = isDemoMode();
  return (
    <main className="rk-page" style={{ padding: "48px 16px" }}>
      <div className="rk-shell" style={{ maxWidth: 720 }}>
        <p className="rk-help" style={{ letterSpacing: "0.08em", textTransform: "uppercase" }}>
          RostrKreds
        </p>
        <h1 className="rk-display">A public page for the work, the crew, and the proof.</h1>
        <p style={{ marginTop: 16, maxWidth: 560 }}>
          Build an 18+ profile or team roster with stats, reels, a showcase, and photos. Share one link.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
          <Link className="rk-btn rk-btn-primary" href="/signup">
            Create account
          </Link>
          <Link className="rk-btn rk-btn-secondary" href="/login">
            Sign in
          </Link>
          {demo ? (
            <>
              <Link className="rk-btn rk-btn-secondary" href="/p/alex-mercer">
                Sample profile
              </Link>
              <Link className="rk-btn rk-btn-secondary" href="/t/apex-motorsport">
                Sample team
              </Link>
              <Link className="rk-btn rk-btn-secondary" href="/dashboard">
                Sample dashboard
              </Link>
            </>
          ) : null}
        </div>
      </div>
    </main>
  );
}

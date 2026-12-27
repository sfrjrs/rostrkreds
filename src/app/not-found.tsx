import Link from "next/link";

export default function NotFound() {
  return (
    <main className="rk-page" style={{ padding: 48 }}>
      <div className="rk-shell">
        <h1 className="rk-display">Page not found</h1>
        <p>This profile or team is unpublished or does not exist.</p>
        <Link className="rk-btn rk-btn-secondary" href="/">
          Back home
        </Link>
      </div>
    </main>
  );
}

import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";

export default function LoginPage() {
  return (
    <main className="rk-page" style={{ padding: 32 }}>
      <div className="rk-shell">
        <h1 className="rk-display">Sign in</h1>
        <div style={{ marginTop: 20 }}>
          <AuthForm mode="login" />
        </div>
        <p>
          Need an account? <Link href="/signup">Create one</Link>
        </p>
      </div>
    </main>
  );
}

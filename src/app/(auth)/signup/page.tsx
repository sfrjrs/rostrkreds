import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";

export default function SignupPage() {
  return (
    <main className="rk-page" style={{ padding: 32 }}>
      <div className="rk-shell">
        <h1 className="rk-display">Create account</h1>
        <p>RostrKreds is for adults 18 and older.</p>
        <div style={{ marginTop: 20 }}>
          <AuthForm mode="signup" />
        </div>
        <p>
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </main>
  );
}

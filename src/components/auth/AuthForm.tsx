"use client";

import { useState } from "react";
import { signIn, signUpWithAgeGate } from "@/actions/auth";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    setError(null);
    const result = mode === "signup" ? await signUpWithAgeGate(formData) : await signIn(formData);
    if (result && !result.ok) {
      setError(result.error);
      setPending(false);
    }
  }

  return (
    <form action={onSubmit} className="rk-card" style={{ padding: 20, borderRadius: 16, display: "grid", gap: 12, maxWidth: 420 }}>
      <label>
        <span className="rk-label">Email</span>
        <input className="rk-input" type="email" name="email" required autoComplete="email" />
      </label>
      <label>
        <span className="rk-label">Password</span>
        <input className="rk-input" type="password" name="password" required minLength={mode === "signup" ? 8 : 1} autoComplete={mode === "signup" ? "new-password" : "current-password"} />
      </label>
      {mode === "signup" ? (
        <label style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 44 }}>
          <input type="checkbox" name="ageConfirmed" required />
          I confirm I am 18 or older
        </label>
      ) : null}
      {error ? <div className="rk-error">{error}</div> : null}
      <button className="rk-btn rk-btn-primary" type="submit" disabled={pending}>
        {pending ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
      </button>
    </form>
  );
}

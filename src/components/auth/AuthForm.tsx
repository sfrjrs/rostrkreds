"use client";

import React, { useState, type FormEvent } from "react";
import { signIn, signUpWithAgeGate } from "@/actions/auth";
import { SaveButton } from "@/components/dashboard/SaveFeedback";
import { useSaveFeedback } from "@/hooks/useSaveFeedback";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const save = useSaveFeedback({
    successMessage: mode === "signup" ? "Account created" : "Signed in",
    errorFallback: mode === "signup" ? "Could not create account." : "Could not sign in.",
  });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.pending) return;
    const formData = new FormData();
    formData.set("email", email);
    formData.set("password", password);
    if (ageConfirmed) formData.set("ageConfirmed", "on");
    await save.run(() => (mode === "signup" ? signUpWithAgeGate(formData) : signIn(formData)));
  }

  return (
    <form onSubmit={onSubmit} className="rk-card" style={{ padding: 20, borderRadius: 16, display: "grid", gap: 12, maxWidth: 420 }}>
      <label>
        <span className="rk-label">Email</span>
        <input className="rk-input" type="email" name="email" required autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); if (save.status === "error") save.markDirty(); }} />
      </label>
      <label>
        <span className="rk-label">Password</span>
        <input className="rk-input" type="password" name="password" required minLength={mode === "signup" ? 8 : 1} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => { setPassword(e.target.value); if (save.status === "error") save.markDirty(); }} />
      </label>
      {mode === "signup" ? (
        <label style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 44 }}>
          <input type="checkbox" name="ageConfirmed" required checked={ageConfirmed} onChange={(e) => { setAgeConfirmed(e.target.checked); if (save.status === "error") save.markDirty(); }} />
          I confirm I am 18 or older
        </label>
      ) : null}
      {save.status === "error" ? <div className="rk-error" role="alert">{save.error}</div> : null}
      <div aria-live="polite" aria-atomic="true" className="rk-save-status-text">
        {save.status === "saving" ? "Please wait…" : save.announcement}
      </div>
      <SaveButton
        type="submit"
        pending={save.pending}
        pendingLabel={mode === "signup" ? "Creating…" : "Signing in…"}
        idleLabel={mode === "signup" ? "Create account" : "Sign in"}
      />
    </form>
  );
}

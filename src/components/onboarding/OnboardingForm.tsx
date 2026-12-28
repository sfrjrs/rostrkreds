"use client";

import React, { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createProfile } from "@/actions/profile";
import { SaveButton } from "@/components/dashboard/SaveFeedback";
import { useSaveFeedback } from "@/hooks/useSaveFeedback";
import { ROLE_PRESET_META, ROLE_PRESETS } from "@/lib/presets/role-presets";

export function OnboardingForm() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [handle, setHandle] = useState("");
  const [rolePreset, setRolePreset] = useState<(typeof ROLE_PRESETS)[number]>("racer");
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const save = useSaveFeedback({ successMessage: "Created", errorFallback: "Could not create profile." });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.pending) return;
    const formData = new FormData();
    formData.set("displayName", displayName);
    formData.set("handle", handle);
    formData.set("rolePreset", rolePreset);
    if (ageConfirmed) formData.set("ageConfirmed", "on");
    const result = await save.run(() => createProfile(formData), { successMessage: "Created" });
    if (result.ok) router.push("/dashboard");
  }

  return (
    <form onSubmit={onSubmit} className="rk-card" style={{ padding: 20, borderRadius: 16, display: "grid", gap: 12, marginTop: 20 }}>
      <label>
        <span className="rk-label">Display name</span>
        <input className="rk-input" name="displayName" required maxLength={80} value={displayName} onChange={(e) => { setDisplayName(e.target.value); if (save.status === "error") save.markDirty(); }} />
      </label>
      <label>
        <span className="rk-label">Handle</span>
        <input className="rk-input" name="handle" required minLength={3} maxLength={30} value={handle} onChange={(e) => { setHandle(e.target.value); if (save.status === "error") save.markDirty(); }} />
      </label>
      <label>
        <span className="rk-label">Role preset</span>
        <select className="rk-select" name="rolePreset" value={rolePreset} onChange={(e) => { setRolePreset(e.target.value as typeof rolePreset); if (save.status === "error") save.markDirty(); }}>
          {ROLE_PRESETS.map((preset) => (
            <option key={preset} value={preset}>
              {ROLE_PRESET_META[preset].label}
            </option>
          ))}
        </select>
      </label>
      <label style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 44 }}>
        <input type="checkbox" name="ageConfirmed" checked={ageConfirmed} onChange={(e) => { setAgeConfirmed(e.target.checked); if (save.status === "error") save.markDirty(); }} />
        I confirm I am 18 or older
      </label>
      {save.status === "error" ? <div className="rk-error" role="alert">{save.error}</div> : null}
      <div aria-live="polite" aria-atomic="true" className="rk-save-status-text">
        {save.status === "saving" ? "Creating…" : save.announcement}
      </div>
      <SaveButton type="submit" pending={save.pending} pendingLabel="Creating…" idleLabel="Create profile" />
    </form>
  );
}

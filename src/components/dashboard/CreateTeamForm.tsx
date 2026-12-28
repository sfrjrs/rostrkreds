"use client";

import React, { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createTeam } from "@/actions/teams";
import { SaveButton } from "@/components/dashboard/SaveFeedback";
import { useSaveFeedback } from "@/hooks/useSaveFeedback";

export function CreateTeamForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("");
  const save = useSaveFeedback({ successMessage: "Created", errorFallback: "Could not create team." });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.pending) return;
    const formData = new FormData();
    formData.set("name", name);
    formData.set("slug", slug);
    formData.set("category", category);
    const result = await save.run(() => createTeam(formData), { successMessage: "Created" });
    if (result.ok && result.data?.id) router.push(`/dashboard/teams/${result.data.id}`);
  }

  return (
    <form onSubmit={onSubmit} className="rk-card" style={{ padding: 16, borderRadius: 12, display: "grid", gap: 12 }}>
      <h2 className="rk-section-title">Create team</h2>
      <label>
        <span className="rk-label">Name</span>
        <input className="rk-input" name="name" required value={name} onChange={(e) => { setName(e.target.value); if (save.status === "error") save.markDirty(); }} />
      </label>
      <label>
        <span className="rk-label">Slug</span>
        <input className="rk-input" name="slug" required value={slug} onChange={(e) => { setSlug(e.target.value); if (save.status === "error") save.markDirty(); }} />
      </label>
      <label>
        <span className="rk-label">Category</span>
        <input className="rk-input" name="category" maxLength={60} placeholder="Racing team" value={category} onChange={(e) => { setCategory(e.target.value); if (save.status === "error") save.markDirty(); }} />
      </label>
      {save.status === "error" ? (
        <div className="rk-error" role="alert">{save.error}</div>
      ) : null}
      <div aria-live="polite" aria-atomic="true" className="rk-save-status-text">
        {save.status === "saving" ? "Creating…" : save.announcement}
      </div>
      <SaveButton type="submit" pending={save.pending} pendingLabel="Creating…" idleLabel="Create team" />
    </form>
  );
}

"use client";

import React from "react";
import { SaveButton, SaveStatus } from "@/components/dashboard/SaveFeedback";
import type { SaveStatus as SaveStatusValue } from "@/hooks/useSaveFeedback";

export type { SaveStatus as SaveState } from "@/hooks/useSaveFeedback";

export function SaveBar({
  state,
  error,
  announcement = "",
  onSave,
  label = "Save",
  pendingLabel = "Saving…",
}: {
  state: SaveStatusValue;
  error?: string | null;
  announcement?: string;
  onSave?: () => void;
  label?: string;
  pendingLabel?: string;
}) {
  return (
    <div className="rk-save-bar">
      <SaveStatus status={state} error={error} announcement={announcement} pendingLabel={pendingLabel} />
      <SaveButton
        type={onSave ? "button" : "submit"}
        pending={state === "saving"}
        pendingLabel={pendingLabel}
        idleLabel={label}
        retryOnError
        error={state === "error"}
        onClick={onSave}
      />
    </div>
  );
}

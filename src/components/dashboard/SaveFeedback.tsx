"use client";

import React, { type ButtonHTMLAttributes, type ReactNode } from "react";
import type { SaveStatus } from "@/hooks/useSaveFeedback";

export function SaveSpinner() {
  return <span className="rk-spinner" aria-hidden="true" />;
}

export function SaveButton({
  pending,
  pendingLabel = "Saving…",
  idleLabel = "Save",
  retryOnError = false,
  error = false,
  className = "rk-btn rk-btn-primary",
  disabled,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  pending: boolean;
  pendingLabel?: string;
  idleLabel?: string;
  retryOnError?: boolean;
  error?: boolean;
  children?: ReactNode;
}) {
  const label = pending ? pendingLabel : retryOnError && error ? "Retry" : (children ?? idleLabel);
  return (
    <button
      {...props}
      className={className}
      disabled={disabled || pending}
      aria-busy={pending}
    >
      {pending ? <SaveSpinner /> : null}
      {label}
    </button>
  );
}

export function SaveStatus({
  status,
  error,
  announcement,
  idleLabel = "All changes saved",
  pendingLabel = "Saving…",
  successLabel = "Saved",
}: {
  status: SaveStatus;
  error?: string | null;
  announcement: string;
  idleLabel?: string;
  pendingLabel?: string;
  successLabel?: string;
}) {
  const visible =
    status === "dirty"
      ? "Unsaved changes"
      : status === "saving"
        ? pendingLabel
        : status === "saved"
          ? successLabel
          : status === "idle"
            ? idleLabel
            : "";

  return (
    <div className="rk-save-status">
      <div
        className={status === "saved" ? "rk-save-status-text rk-save-status-saved" : "rk-save-status-text"}
        aria-live="polite"
        aria-atomic="true"
      >
        {status === "error" ? "" : announcement || visible}
      </div>
      {status === "error" ? (
        <div className="rk-error" role="alert">
          {error || "Could not save. Try again."}
        </div>
      ) : null}
    </div>
  );
}

export function InlineSaveStatus({
  status,
  error,
  announcement,
  successLabel = "Saved",
}: {
  status: SaveStatus;
  error?: string | null;
  announcement: string;
  successLabel?: string;
}) {
  if (status === "idle" || status === "dirty") {
    return (
      <div className="rk-save-status rk-save-status-inline">
        <div className="rk-save-status-text" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>
      </div>
    );
  }

  return (
    <div className="rk-save-status-inline">
      <SaveStatus
        status={status}
        error={error}
        announcement={announcement}
        idleLabel=""
        successLabel={successLabel}
      />
    </div>
  );
}

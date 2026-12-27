"use client";

export type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";

export function SaveBar({
  state,
  error,
  onSave,
  label = "Save",
}: {
  state: SaveState;
  error?: string | null;
  onSave: () => void;
  label?: string;
}) {
  const text =
    state === "dirty"
      ? "Unsaved changes"
      : state === "saving"
        ? "Saving…"
        : state === "saved"
          ? "Saved"
          : state === "error"
            ? error || "Could not save"
            : "All changes saved";

  return (
    <div
      style={{
        position: "sticky",
        bottom: 0,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12,
        padding: "12px 0 calc(20px + env(safe-area-inset-bottom))",
        marginTop: 16,
        background: "linear-gradient(to top, var(--canvas), color-mix(in srgb, var(--canvas) 80%, transparent))",
      }}
    >
      <span style={{ color: state === "error" ? "#b42318" : "var(--ink-muted)", fontSize: 13 }}>{text}</span>
      <button type="button" className="rk-btn rk-btn-primary" onClick={onSave} disabled={state === "saving" || state === "idle"}>
        {state === "error" ? "Retry" : label}
      </button>
    </div>
  );
}

import React, { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SaveBar } from "@/components/dashboard/SaveBar";
import { useSaveFeedback } from "@/hooks/useSaveFeedback";

function Harness({
  action,
}: {
  action: () => Promise<{ ok: true } | { ok: false; error: string }>;
}) {
  const save = useSaveFeedback();
  const [value, setValue] = useState("Alex Mercer");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (save.pending) return;
        void save.run(action);
      }}
    >
      <label>
        Display name
        <input value={value} onChange={(event) => { setValue(event.target.value); save.markDirty(); }} />
      </label>
      <SaveBar state={save.status} error={save.error} announcement={save.announcement} />
    </form>
  );
}

describe("useSaveFeedback", () => {
  it("shows pending state, disables the button, and sets aria-busy", async () => {
    let resolve!: (value: { ok: true }) => void;
    const action = vi.fn(() => new Promise<{ ok: true }>((res) => { resolve = res; }));
    render(<Harness action={action} />);

    fireEvent.change(screen.getByLabelText("Display name"), { target: { value: "Alex M." } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    const pending = await screen.findByRole("button", { name: "Saving…" });
    expect(pending).toBeDisabled();
    expect(pending).toHaveAttribute("aria-busy", "true");
    expect(screen.getAllByText("Saving…").length).toBeGreaterThan(0);

    resolve({ ok: true });
    expect(await screen.findByText("Saved")).toBeInTheDocument();
  });

  it("prevents double submits while a save is in flight", async () => {
    let resolve!: (value: { ok: true }) => void;
    const action = vi.fn(() => new Promise<{ ok: true }>((res) => { resolve = res; }));
    render(<Harness action={action} />);

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    fireEvent.click(await screen.findByRole("button", { name: "Saving…" }));
    fireEvent.submit(screen.getByRole("button", { name: "Saving…" }).closest("form")!);

    expect(action).toHaveBeenCalledTimes(1);
    resolve({ ok: true });
    await screen.findByText("Saved");
  });

  it("announces success in a polite live region that is already mounted", async () => {
    render(<Harness action={async () => ({ ok: true })} />);
    const live = document.querySelector("[aria-live='polite']");
    expect(live).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(live).toHaveTextContent("Saved");
  });

  it("shows a returned error and keeps the edited value", async () => {
    render(<Harness action={async () => ({ ok: false, error: "Handle is taken." })} />);
    fireEvent.change(screen.getByLabelText("Display name"), { target: { value: "Alex M." } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Handle is taken.");
    expect(screen.getByLabelText("Display name")).toHaveValue("Alex M.");
    expect(screen.getByRole("button", { name: "Retry" })).toBeEnabled();
  });

  it("shows a thrown error and keeps the edited value", async () => {
    render(<Harness action={async () => { throw new Error("Network unavailable"); }} />);
    fireEvent.change(screen.getByLabelText("Display name"), { target: { value: "Alex M." } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Network unavailable");
    expect(screen.getByLabelText("Display name")).toHaveValue("Alex M.");
  });

  it("does not mark newer edits as saved if the user types during a save", async () => {
    let resolve!: (value: { ok: true }) => void;
    const action = vi.fn(() => new Promise<{ ok: true }>((res) => { resolve = res; }));
    render(<Harness action={action} />);

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await screen.findByRole("button", { name: "Saving…" });
    fireEvent.change(screen.getByLabelText("Display name"), { target: { value: "Alex Updated" } });
    resolve({ ok: true });

    await waitFor(() => {
      expect(screen.getByText("Unsaved changes")).toBeInTheDocument();
    });
    expect(screen.queryByText("All changes saved")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Display name")).toHaveValue("Alex Updated");
  });

  it("rethrows Next.js redirect errors", async () => {
    const redirectError = Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;replace;/dashboard;307;" });
    let thrown: unknown;
    function RedirectHarness() {
      const save = useSaveFeedback();
      return (
        <button
          type="button"
          onClick={() => {
            void save.run(async () => {
              throw redirectError;
            }).catch((error) => {
              thrown = error;
            });
          }}
        >
          Go
        </button>
      );
    }

    render(<RedirectHarness />);
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => {
      expect(thrown).toBe(redirectError);
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

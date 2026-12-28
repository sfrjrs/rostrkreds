import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const signIn = vi.fn();
const signUpWithAgeGate = vi.fn();

vi.mock("@/actions/auth", () => ({
  signIn: (...args: unknown[]) => signIn(...args),
  signUpWithAgeGate: (...args: unknown[]) => signUpWithAgeGate(...args),
}));

import { AuthForm } from "@/components/auth/AuthForm";

describe("AuthForm", () => {
  beforeEach(() => {
    signIn.mockReset();
    signUpWithAgeGate.mockReset();
  });

  it("preserves credentials and shows an alert when sign-in fails", async () => {
    signIn.mockResolvedValue({ ok: false, error: "Invalid login credentials" });
    render(<AuthForm mode="login" />);

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "alex@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret-pass" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid login credentials");
    expect(screen.getByLabelText("Email")).toHaveValue("alex@example.com");
    expect(screen.getByLabelText("Password")).toHaveValue("secret-pass");
  });
});

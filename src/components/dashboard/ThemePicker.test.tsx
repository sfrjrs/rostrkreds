import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ThemePicker } from "@/components/dashboard/ThemePicker";

describe("ThemePicker", () => {
  it("renders the six accent presets and a contrast readout", () => {
    render(
      <ThemePicker
        mode="dark"
        preset="track-red"
        color="#E11D48"
        onChange={() => undefined}
      />,
    );
    expect(screen.getByLabelText("Track Red")).toBeInTheDocument();
    expect(screen.getByLabelText("Emerald")).toBeInTheDocument();
    expect(screen.getByLabelText("Cobalt")).toBeInTheDocument();
    expect(screen.getByLabelText("Gold")).toBeInTheDocument();
    expect(screen.getByLabelText("Purple")).toBeInTheDocument();
    expect(screen.getByLabelText("Monochrome")).toBeInTheDocument();
    expect(screen.getByText(/AA pass/)).toBeInTheDocument();
  });
});

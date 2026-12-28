import React, { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HeroRepositioner } from "@/components/dashboard/HeroRepositioner";
import type { HeroFocalPoint } from "@/lib/hero-focal";

function Harness({
  initial = { x: 50, y: 50 },
  onRemove,
}: {
  initial?: HeroFocalPoint;
  onRemove?: () => void;
}) {
  const [focal, setFocal] = useState(initial);
  return (
    <HeroRepositioner
      path="/demo/alex-hero.svg"
      focal={focal}
      onChange={setFocal}
      onRemove={onRemove}
    />
  );
}

describe("HeroRepositioner", () => {
  it("is a labeled, focusable control with screen-reader instructions", () => {
    render(<Harness />);
    const control = screen.getByRole("group", { name: "Hero position" });
    expect(control).toHaveAttribute("tabindex", "0");
    expect(control).toHaveAccessibleDescription(/Drag the image/);
    expect(screen.getByText("Desktop preview")).toBeInTheDocument();
    expect(screen.getByText("Mobile preview")).toBeInTheDocument();
    expect(document.querySelector(".rk-hero-preview-desktop")).toBeTruthy();
    expect(document.querySelector(".rk-hero-preview-mobile")).toBeTruthy();
    expect(document.querySelector(".rk-hero-preview-frame-mobile")).toBeTruthy();
  });

  it("adjusts the focal point with arrow keys and resets to center", () => {
    render(<Harness />);
    const control = screen.getByRole("group", { name: "Hero position" });
    control.focus();
    fireEvent.keyDown(control, { key: "ArrowRight" });
    fireEvent.keyDown(control, { key: "ArrowDown" });
    expect(screen.getByText("Horizontal 52%, vertical 52%")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset to center" }));
    expect(screen.getByText("Horizontal 50%, vertical 50%")).toBeInTheDocument();
    fireEvent.keyDown(control, { key: "ArrowLeft" });
    fireEvent.keyDown(control, { key: "Home" });
    expect(screen.getByText("Horizontal 50%, vertical 50%")).toBeInTheDocument();
  });

  it("updates the focal point while dragging with pointer events", () => {
    render(<Harness />);
    const control = screen.getByRole("group", { name: "Hero position" });
    vi.spyOn(control, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      bottom: 210,
      right: 390,
      width: 390,
      height: 210,
      toJSON() {
        return {};
      },
    });

    fireEvent.pointerDown(control, { pointerId: 1, clientX: 200, clientY: 100, button: 0, pointerType: "mouse" });
    fireEvent.pointerMove(control, { pointerId: 1, clientX: 140, clientY: 100 });
    fireEvent.pointerUp(control, { pointerId: 1, clientX: 140, clientY: 100 });

    expect(screen.queryByText("Horizontal 50%, vertical 50%")).not.toBeInTheDocument();
    const images = document.querySelectorAll("img");
    expect(images.length).toBeGreaterThan(0);
    for (const image of images) {
      expect(image.style.objectPosition).not.toBe("50% 50%");
    }
  });

  it("resets when the banner is removed through the parent handler", () => {
    const onRemove = vi.fn();
    render(<Harness onRemove={onRemove} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove banner" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});

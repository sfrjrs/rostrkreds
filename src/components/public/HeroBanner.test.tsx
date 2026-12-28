import React from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroBanner } from "@/components/public/HeroBanner";

describe("HeroBanner object-position", () => {
  it("applies the stored focal point to the hero image", () => {
    const { container } = render(
      <HeroBanner path="/demo/alex-hero.svg" focalX={22} focalY={78} />,
    );
    const image = container.querySelector("img");
    expect(image).toHaveStyle({ objectPosition: "22% 78%" });
  });

  it("defaults to a centered crop", () => {
    const { container } = render(<HeroBanner path="/demo/alex-hero.svg" />);
    expect(container.querySelector("img")).toHaveStyle({ objectPosition: "50% 50%" });
  });

  it("uses the published mobile and desktop preview heights", () => {
    const mobile = render(<HeroBanner path="/demo/alex-hero.svg" variant="mobile" />);
    const desktop = render(<HeroBanner path="/demo/alex-hero.svg" variant="desktop" />);
    expect(mobile.container.querySelector(".rk-hero-preview-mobile")).toBeTruthy();
    expect(desktop.container.querySelector(".rk-hero-preview-desktop")).toBeTruthy();
  });
});

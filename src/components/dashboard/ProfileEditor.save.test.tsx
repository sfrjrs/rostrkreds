import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_COLLECTION, DEMO_PHOTOS, DEMO_PROFILE, DEMO_STATS, DEMO_TEAM, DEMO_VIDEOS } from "@/lib/demo/sample-data";
import type { DashboardProfileData } from "@/lib/data/dashboard";

const updateProfile = vi.fn();
const updateTheme = vi.fn();
const updateSocialLinks = vi.fn();
const saveMediaPath = vi.fn();
const updateHeroFocal = vi.fn();

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

vi.mock("@/actions/profile", () => ({
  updateProfile: (...args: unknown[]) => updateProfile(...args),
  updateTheme: (...args: unknown[]) => updateTheme(...args),
  updateSocialLinks: (...args: unknown[]) => updateSocialLinks(...args),
  saveMediaPath: (...args: unknown[]) => saveMediaPath(...args),
  updateHeroFocal: (...args: unknown[]) => updateHeroFocal(...args),
}));

vi.mock("@/actions/stats", () => ({
  deleteStat: vi.fn(),
  reorderStats: vi.fn(),
  upsertStat: vi.fn(),
}));

vi.mock("@/actions/collection", () => ({
  deleteCollectionItem: vi.fn(),
  reorderCollectionItems: vi.fn(),
  updateCollectionTitle: vi.fn(),
  upsertCollectionItem: vi.fn(),
}));

vi.mock("@/actions/photos", () => ({
  deletePhoto: vi.fn(),
  registerPhoto: vi.fn(),
  reorderPhotos: vi.fn(),
  updatePhotoCaption: vi.fn(),
}));

vi.mock("@/actions/videos", () => ({
  addVideo: vi.fn(),
  deleteVideo: vi.fn(),
  reorderVideos: vi.fn(),
  setFeaturedVideo: vi.fn(),
  updateVideo: vi.fn(),
}));

vi.mock("@/components/dashboard/MediaUploader", () => ({
  MediaUploader: () => <div>Uploader</div>,
}));

import { ProfileEditor } from "@/components/dashboard/ProfileEditor";

const data: DashboardProfileData = {
  profile: DEMO_PROFILE,
  stats: DEMO_STATS,
  collection: DEMO_COLLECTION,
  photos: DEMO_PHOTOS,
  videos: DEMO_VIDEOS,
  teams: [DEMO_TEAM],
};

describe("ProfileEditor identity save feedback", () => {
  beforeEach(() => {
    updateProfile.mockReset();
    updateTheme.mockReset();
    updateSocialLinks.mockReset();
    saveMediaPath.mockReset();
    updateHeroFocal.mockReset();
    updateTheme.mockResolvedValue({ ok: true });
    updateSocialLinks.mockResolvedValue({ ok: true });
    updateHeroFocal.mockResolvedValue({ ok: true });
  });

  it("shows Saving… then Saved after a successful identity save", async () => {
    let resolve!: (value: { ok: true }) => void;
    updateProfile.mockImplementation(() => new Promise((res) => { resolve = res; }));
    render(<ProfileEditor data={data} tab="identity" />);

    fireEvent.change(screen.getByLabelText("Display name"), { target: { value: "Alex M." } });
    expect(screen.getByText("Unsaved changes")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    const pending = await screen.findByRole("button", { name: "Saving…" });
    expect(pending).toBeDisabled();
    expect(pending).toHaveAttribute("aria-busy", "true");

    resolve({ ok: true });
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(updateProfile).toHaveBeenCalledTimes(1);
    expect(updateHeroFocal).toHaveBeenCalledWith({ x: 50, y: 50 });
  });

  it("keeps identity edits and shows an alert when save returns an error", async () => {
    updateProfile.mockResolvedValue({ ok: false, error: "Display name is required." });
    render(<ProfileEditor data={data} tab="identity" />);

    fireEvent.change(screen.getByLabelText("Display name"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Display name is required.");
    expect(screen.getByLabelText("Display name")).toHaveValue("");
  });

  it("keeps identity edits and shows an alert when save throws", async () => {
    updateProfile.mockRejectedValue(new Error("Could not reach the server."));
    render(<ProfileEditor data={data} tab="identity" />);

    fireEvent.change(screen.getByLabelText("Display name"), { target: { value: "Alex M." } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not reach the server.");
    expect(screen.getByDisplayValue("Alex M.")).toBeInTheDocument();
  });

  it("does not submit identity twice while saving", async () => {
    let resolve!: (value: { ok: true }) => void;
    updateProfile.mockImplementation(() => new Promise((res) => { resolve = res; }));
    render(<ProfileEditor data={data} tab="identity" />);

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    fireEvent.click(await screen.findByRole("button", { name: "Saving…" }));
    fireEvent.submit(screen.getByRole("button", { name: "Saving…" }).closest("form")!);

    await waitFor(() => expect(updateProfile).toHaveBeenCalledTimes(1));
    resolve({ ok: true });
    expect(await screen.findByText("Saved")).toBeInTheDocument();
  });
});

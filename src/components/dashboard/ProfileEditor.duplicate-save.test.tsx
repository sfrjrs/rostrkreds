import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_COLLECTION, DEMO_PHOTOS, DEMO_PROFILE, DEMO_STATS, DEMO_TEAM, DEMO_VIDEOS } from "@/lib/demo/sample-data";
import type { DashboardProfileData } from "@/lib/data/dashboard";

const upsertStat = vi.fn();
const reorderStats = vi.fn();
const deleteStat = vi.fn();
const upsertCollectionItem = vi.fn();
const reorderCollectionItems = vi.fn();
const deleteCollectionItem = vi.fn();
const updateCollectionTitle = vi.fn();

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

vi.mock("@/actions/profile", () => ({
  updateProfile: vi.fn(),
  updateTheme: vi.fn(),
  updateSocialLinks: vi.fn(),
  saveMediaPath: vi.fn(),
  updateHeroFocal: vi.fn(),
}));

vi.mock("@/actions/stats", () => ({
  deleteStat: (...args: unknown[]) => deleteStat(...args),
  reorderStats: (...args: unknown[]) => reorderStats(...args),
  upsertStat: (...args: unknown[]) => upsertStat(...args),
}));

vi.mock("@/actions/collection", () => ({
  deleteCollectionItem: (...args: unknown[]) => deleteCollectionItem(...args),
  reorderCollectionItems: (...args: unknown[]) => reorderCollectionItems(...args),
  updateCollectionTitle: (...args: unknown[]) => updateCollectionTitle(...args),
  upsertCollectionItem: (...args: unknown[]) => upsertCollectionItem(...args),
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

function uuid() {
  return crypto.randomUUID();
}

describe("dashboard duplicate-save regression", () => {
  beforeEach(() => {
    upsertStat.mockReset();
    reorderStats.mockReset();
    deleteStat.mockReset();
    upsertCollectionItem.mockReset();
    reorderCollectionItems.mockReset();
    deleteCollectionItem.mockReset();
    updateCollectionTitle.mockReset();
    reorderStats.mockResolvedValue({ ok: true });
    deleteStat.mockResolvedValue({ ok: true });
    reorderCollectionItems.mockResolvedValue({ ok: true });
    deleteCollectionItem.mockResolvedValue({ ok: true });
    updateCollectionTitle.mockResolvedValue({ ok: true });
    upsertStat.mockImplementation(async (input: { id?: string }) => ({
      ok: true,
      data: { id: input.id ?? uuid() },
    }));
    upsertCollectionItem.mockImplementation(async (input: { id?: string }) => ({
      ok: true,
      data: { id: input.id ?? uuid() },
    }));
  });

  it("updates a newly saved stat on the second save instead of inserting again", async () => {
    render(<ProfileEditor data={{ ...data, stats: [] }} tab="stats" />);
    fireEvent.click(screen.getByRole("button", { name: "Add a stat" }));
    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0], { target: { value: "Poles" } });
    fireEvent.change(inputs[1], { target: { value: "3" } });

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(upsertStat).toHaveBeenCalledTimes(1);
    expect(upsertStat.mock.calls[0][0].id).toBeUndefined();
    const createdId = (await upsertStat.mock.results[0].value).data.id as string;

    fireEvent.change(screen.getAllByRole("textbox")[1], { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(upsertStat).toHaveBeenCalledTimes(2));
    expect(upsertStat.mock.calls[1][0]).toMatchObject({ id: createdId, value: "4" });
    expect(reorderStats).toHaveBeenLastCalledWith([createdId]);
  });

  it("updates a newly saved showcase item on the second save instead of inserting again", async () => {
    render(<ProfileEditor data={{ ...data, collection: [] }} tab="showcase" />);
    fireEvent.click(screen.getByRole("button", { name: "Add a car" }));
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Track bike" } });

    fireEvent.click(screen.getByRole("button", { name: "Save Garage" }));
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(upsertCollectionItem).toHaveBeenCalledTimes(1);
    expect(upsertCollectionItem.mock.calls[0][0].id).toBeUndefined();
    const createdId = (await upsertCollectionItem.mock.results[0].value).data.id as string;

    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Track bike RS" } });
    fireEvent.click(screen.getByRole("button", { name: "Save Garage" }));
    await waitFor(() => expect(upsertCollectionItem).toHaveBeenCalledTimes(2));
    expect(upsertCollectionItem.mock.calls[1][0]).toMatchObject({ id: createdId, title: "Track bike RS" });
    expect(reorderCollectionItems).toHaveBeenLastCalledWith([createdId]);
  });

  it("keeps ids from a partial stats save so retry does not duplicate them", async () => {
    let failSecondInsert = true;
    upsertStat.mockImplementation(async (input: { id?: string; label: string }) => {
      if (!input.id && input.label === "Second" && failSecondInsert) {
        failSecondInsert = false;
        return { ok: false, error: "Could not save stat." };
      }
      return { ok: true, data: { id: input.id ?? uuid() } };
    });

    render(<ProfileEditor data={{ ...data, stats: [] }} tab="stats" />);
    fireEvent.click(screen.getByRole("button", { name: "Add a stat" }));
    fireEvent.click(screen.getByRole("button", { name: /Add stat/ }));
    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0], { target: { value: "First" } });
    fireEvent.change(inputs[1], { target: { value: "1" } });
    fireEvent.change(inputs[2], { target: { value: "Second" } });
    fireEvent.change(inputs[3], { target: { value: "2" } });

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not save stat.");
    const firstId = (await upsertStat.mock.results[0].value).data.id as string;

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    const retryCalls = upsertStat.mock.calls.slice(2).map((call) => call[0] as { id?: string; label: string });
    expect(retryCalls[0]).toMatchObject({ id: firstId, label: "First" });
    expect(retryCalls[1].id).toBeUndefined();
    expect(retryCalls[1].label).toBe("Second");
  });

  it("reorders showcase items with the ids returned for newly created rows", async () => {
    render(<ProfileEditor data={{ ...data, collection: [] }} tab="showcase" />);
    fireEvent.click(screen.getByRole("button", { name: "Add a car" }));
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "First car" } });
    fireEvent.click(screen.getByRole("button", { name: /Add item/ }));
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Second car" } });

    fireEvent.click(screen.getByRole("button", { name: "Save Garage" }));
    expect(await screen.findByText("Saved")).toBeInTheDocument();

    const firstId = (await upsertCollectionItem.mock.results[0].value).data.id as string;
    const secondId = (await upsertCollectionItem.mock.results[1].value).data.id as string;
    expect(reorderCollectionItems).toHaveBeenCalledWith([firstId, secondId]);
    expect(reorderCollectionItems.mock.calls[0][0].every((id: string) => !id.startsWith("new-"))).toBe(true);
  });

  it("shows a reorder failure after showcase items save", async () => {
    reorderCollectionItems.mockResolvedValue({ ok: false, error: "Could not reorder showcase." });
    render(<ProfileEditor data={{ ...data, collection: [] }} tab="showcase" />);
    fireEvent.click(screen.getByRole("button", { name: "Add a car" }));
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Solo car" } });
    fireEvent.click(screen.getByRole("button", { name: "Save Garage" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not reorder showcase.");
  });

  it("deletes a showcase item from the database after it was just saved", async () => {
    render(<ProfileEditor data={{ ...data, collection: [] }} tab="showcase" />);
    fireEvent.click(screen.getByRole("button", { name: "Add a car" }));
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Temp car" } });
    fireEvent.click(screen.getByRole("button", { name: "Save Garage" }));
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    const createdId = (await upsertCollectionItem.mock.results[0].value).data.id as string;

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(deleteCollectionItem).toHaveBeenCalledWith(createdId));
  });

  it("deletes a stat from the database after it was just saved", async () => {
    render(<ProfileEditor data={{ ...data, stats: [] }} tab="stats" />);
    fireEvent.click(screen.getByRole("button", { name: "Add a stat" }));
    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0], { target: { value: "Poles" } });
    fireEvent.change(inputs[1], { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    const createdId = (await upsertStat.mock.results[0].value).data.id as string;

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(deleteStat).toHaveBeenCalledWith(createdId));
  });
});

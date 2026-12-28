import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_COLLECTION, DEMO_PROFILE, DEMO_STATS, DEMO_TEAM, DEMO_VIDEOS } from "@/lib/demo/sample-data";
import type { DashboardProfileData } from "@/lib/data/dashboard";
import type { ProfilePhoto } from "@/types/domain";

const registerPhoto = vi.fn();
const deletePhoto = vi.fn();
const reorderPhotos = vi.fn();
const updatePhotoCaption = vi.fn();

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
  deletePhoto: (...args: unknown[]) => deletePhoto(...args),
  registerPhoto: (...args: unknown[]) => registerPhoto(...args),
  reorderPhotos: (...args: unknown[]) => reorderPhotos(...args),
  updatePhotoCaption: (...args: unknown[]) => updatePhotoCaption(...args),
}));

vi.mock("@/actions/videos", () => ({
  addVideo: vi.fn(),
  deleteVideo: vi.fn(),
  reorderVideos: vi.fn(),
  setFeaturedVideo: vi.fn(),
  updateVideo: vi.fn(),
}));

vi.mock("@/components/dashboard/MediaUploader", () => ({
  MediaUploader: ({
    onUploaded,
  }: {
    onUploaded: (storagePath: string, width: number, height: number) => Promise<unknown> | unknown;
  }) => (
    <button
      type="button"
      onClick={() => {
        void onUploaded("profiles/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/gallery/new-photo.webp", 1600, 1200);
      }}
    >
      Upload photo
    </button>
  ),
}));

import { ProfileEditor } from "@/components/dashboard/ProfileEditor";

const SUPABASE_URL = "https://example.supabase.co";
const STORAGE_PATH = "profiles/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/gallery/grid.webp";

const storedPhoto: ProfilePhoto = {
  id: "e2222222-2222-4222-8222-222222222201",
  profile_id: DEMO_PROFILE.id,
  storage_path: STORAGE_PATH,
  caption: "Grid at dusk",
  width: 1600,
  height: 1200,
  sort_order: 0,
};

const demoPhoto: ProfilePhoto = {
  id: "e2222222-2222-4222-8222-222222222202",
  profile_id: DEMO_PROFILE.id,
  storage_path: "demo:photo-red",
  caption: "Paddock morning",
  width: 1600,
  height: 1200,
  sort_order: 0,
};

function dashboardData(photos: ProfilePhoto[]): DashboardProfileData {
  return {
    profile: DEMO_PROFILE,
    stats: DEMO_STATS,
    collection: DEMO_COLLECTION,
    photos,
    videos: DEMO_VIDEOS,
    teams: [DEMO_TEAM],
  };
}

describe("ProfileEditor photos thumbnails", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = SUPABASE_URL;
    registerPhoto.mockReset();
    deletePhoto.mockReset();
    reorderPhotos.mockReset();
    updatePhotoCaption.mockReset();
    registerPhoto.mockResolvedValue({ ok: true, data: { id: "e2222222-2222-4222-8222-222222222299" } });
    deletePhoto.mockResolvedValue({ ok: true });
    reorderPhotos.mockResolvedValue({ ok: true });
    updatePhotoCaption.mockResolvedValue({ ok: true });
  });

  it("renders an img with the public media URL and caption alt for a stored path", () => {
    render(<ProfileEditor data={dashboardData([storedPhoto])} tab="photos" />);

    const image = screen.getByRole("img", { name: "Grid at dusk" });
    expect(image.tagName).toBe("IMG");
    expect(image).toHaveAttribute(
      "src",
      `${SUPABASE_URL}/storage/v1/object/public/public-media/${STORAGE_PATH}`,
    );
    expect(image).toHaveAttribute("alt", "Grid at dusk");
    expect(image).toHaveStyle({ objectFit: "cover" });
  });

  it("renders DemoArt for a demo: path", () => {
    render(<ProfileEditor data={dashboardData([demoPhoto])} tab="photos" />);

    const art = screen.getByRole("img", { name: "Paddock morning" });
    expect(art.tagName).toBe("DIV");
    expect(document.querySelector("img")).toBeNull();
  });

  it("shows a newly uploaded photo thumbnail after registerPhoto returns", async () => {
    const { container } = render(<ProfileEditor data={dashboardData([])} tab="photos" />);

    fireEvent.click(screen.getByRole("button", { name: "Upload photo" }));

    await waitFor(() => {
      expect(container.querySelector("img")).toHaveAttribute(
        "src",
        `${SUPABASE_URL}/storage/v1/object/public/public-media/profiles/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/gallery/new-photo.webp`,
      );
    });
    expect(registerPhoto).toHaveBeenCalledWith({
      storagePath: "profiles/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/gallery/new-photo.webp",
      width: 1600,
      height: 1200,
    });
  });

  it("keeps caption editing, reordering, deletion, and save feedback working", async () => {
    const second: ProfilePhoto = {
      ...storedPhoto,
      id: "e2222222-2222-4222-8222-222222222203",
      storage_path: "profiles/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/gallery/paddock.webp",
      caption: "Paddock morning",
      sort_order: 1,
    };
    render(<ProfileEditor data={dashboardData([storedPhoto, second])} tab="photos" />);

    const captions = screen.getAllByPlaceholderText("Caption");
    fireEvent.change(captions[0], { target: { value: "Updated grid" } });
    expect(screen.getByText("Unsaved changes")).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Move down" })[0]);
    expect(screen.getAllByPlaceholderText("Caption")[0]).toHaveValue("Paddock morning");

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(updatePhotoCaption).toHaveBeenCalled();
    expect(reorderPhotos).toHaveBeenCalled();

    fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);
    await waitFor(() => expect(deletePhoto).toHaveBeenCalledWith(second.id));
    expect(await screen.findByText("Deleted")).toBeInTheDocument();
    expect(screen.queryByDisplayValue("Paddock morning")).not.toBeInTheDocument();
  });
});

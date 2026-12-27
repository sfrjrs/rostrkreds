import { ImageResponse } from "next/og";
import { loadPublicProfile } from "@/lib/data/public";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const data = await loadPublicProfile(handle);
  const title = data?.profile.is_published ? data.profile.display_name : "RostrKreds";
  const subtitle = data?.profile.is_published ? `@${data.profile.handle}` : "Profile";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: 64,
          background: "#0D0E11",
          color: "#F5F6F8",
        }}
      >
        <div style={{ fontSize: 64, fontWeight: 700 }}>{title}</div>
        <div style={{ fontSize: 28, color: "#A7ABB4" }}>{subtitle}</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}

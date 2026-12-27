import { ImageResponse } from "next/og";
import { loadPublicTeam } from "@/lib/data/public";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await loadPublicTeam(slug);
  const title = data?.team.is_published ? data.team.name : "RostrKreds";
  const subtitle = data?.team.is_published ? `/t/${data.team.slug}` : "Team";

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

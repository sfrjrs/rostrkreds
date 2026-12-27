import { initials } from "@/lib/utils";
import { publicMediaUrl } from "@/lib/supabase/storage";

export function Avatar({
  name,
  path,
  size,
  rounded = "full",
}: {
  name: string;
  path: string | null;
  size: number;
  rounded?: "full" | "logo";
}) {
  const src = publicMediaUrl(path);
  const radius = rounded === "logo" ? 16 : 999;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        overflow: "hidden",
        border: "4px solid var(--canvas)",
        background: "var(--accent-solid)",
        color: "var(--accent-fg)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 700,
        fontSize: size > 90 ? 28 : 16,
        flex: "0 0 auto",
      }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" width={size} height={size} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <span aria-hidden="true">{rounded === "logo" ? name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() : initials(name)}</span>
      )}
    </div>
  );
}

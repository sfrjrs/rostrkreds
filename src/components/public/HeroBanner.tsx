import { publicMediaUrl } from "@/lib/supabase/storage";
import { DemoArt, isDemoArt } from "@/components/public/DemoArt";

export function HeroBanner({ path, demoPath }: { path: string | null; demoPath?: string }) {
  const src = publicMediaUrl(path);
  return (
    <div className="rk-hero">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" />
      ) : isDemoArt(path) ? (
        <DemoArt path={path!} kind="hero" />
      ) : demoPath ? (
        <DemoArt path={demoPath} kind="hero" />
      ) : null}
      <div className="rk-hero-gradient" />
    </div>
  );
}

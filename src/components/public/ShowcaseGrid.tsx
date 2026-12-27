import { publicMediaUrl } from "@/lib/supabase/storage";
import { DemoArt, isDemoArt } from "@/components/public/DemoArt";
import type { CollectionItem } from "@/types/domain";

export function ShowcaseGrid({ title, items }: { title: string; items: CollectionItem[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
        <h2 className="rk-section-title">{title}</h2>
        <span style={{ color: "var(--ink-muted)", fontSize: 13 }}>{items.length} items</span>
      </div>
      <div className="rk-showcase" style={{ display: "grid", gap: 16 }}>
        {items.map((item) => (
          <article key={item.id} className="rk-card" style={{ overflow: "hidden" }}>
            <div style={{ aspectRatio: "16 / 10", background: "var(--surface-2)" }}>
              {isDemoArt(item.photo_path) ? (
                <DemoArt path={item.photo_path!} kind="car" label={item.title} />
              ) : publicMediaUrl(item.photo_path) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={publicMediaUrl(item.photo_path)!}
                  alt={item.title}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    background: "var(--accent-soft)",
                  }}
                />
              )}
            </div>
            <div style={{ padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "start" }}>
                <h3 style={{ margin: 0, fontSize: 16, lineHeight: "22px", fontWeight: 650 }}>{item.title}</h3>
                {item.category ? <span className="rk-pill rk-soft-pill">{item.category}</span> : null}
              </div>
              {item.note ? (
                <p
                  style={{
                    margin: "8px 0 0",
                    color: "var(--ink-muted)",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {item.note}
                </p>
              ) : null}
              {item.specs.length > 0 ? (
                <dl
                  className={item.specs.length >= 4 ? "rk-specs-wide" : undefined}
                  style={{ margin: "12px 0 0", display: "grid", rowGap: 0, columnGap: 24 }}
                >
                  {item.specs.slice(0, 12).map((spec) => (
                    <div
                      key={`${spec.label}-${spec.value}`}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 12,
                        padding: "8px 0",
                        borderTop: "1px solid var(--border)",
                      }}
                    >
                      <dt style={{ color: "var(--ink-muted)" }}>{spec.label}</dt>
                      <dd className="tabular" style={{ margin: 0 }}>
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          </article>
        ))}
      </div>
      <style>{`
        @media (min-width: 768px) {
          .rk-showcase { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (min-width: 520px) {
          .rk-specs-wide { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 24px; }
        }
      `}</style>
    </section>
  );
}

import type { ProfileStat } from "@/types/domain";

export function StatsStrip({ stats }: { stats: ProfileStat[] }) {
  const visible = stats.filter((stat) => stat.label.trim() && stat.value.trim()).slice(0, 8);
  if (visible.length === 0) return null;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        gap: 12,
      }}
      className="rk-stats"
    >
      {visible.map((stat) => (
        <div key={stat.id} className="rk-card" style={{ padding: 16, borderRadius: 12 }}>
          <div
            style={{
              fontSize: 12,
              lineHeight: "16px",
              fontWeight: 550,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "var(--ink-muted)",
            }}
          >
            {stat.label}
          </div>
          <div
            className="tabular"
            style={{
              marginTop: 6,
              fontSize: 20,
              lineHeight: "24px",
              fontWeight: 700,
              color: "var(--accent-text)",
            }}
          >
            {stat.value}
          </div>
        </div>
      ))}
      <style>{`
        @media (min-width: 768px) {
          .rk-stats { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; }
          .rk-stats .tabular { font-size: 24px !important; line-height: 28px !important; }
        }
      `}</style>
    </div>
  );
}

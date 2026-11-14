import { MAIN_EXERCISES, COLORS, COMEBACK_DATE, card } from "../config.js";
import { fmtWeight } from "../lib/units.js";
import { StatCard } from "../components/StatCard.jsx";

export function RecoveryTab({ stats, merged, dispUnit }) {
  const rows = MAIN_EXERCISES.map((k) => stats[k]).filter((s) => s && s.recovery != null);
  const avgRecovery = rows.length ? Math.round(rows.reduce((a, s) => a + s.recovery, 0) / rows.length) : 0;
  const postSessions = merged.filter((r) => r.d >= COMEBACK_DATE).length;
  const surpassed = Object.values(stats).filter(
    (s) => s.postBest != null && s.prePeak != null && s.postBest > s.prePeak
  );

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <StatCard label="総セッション" value={merged.length} sub="2024/10〜" />
        <StatCard label="復帰後" value={postSessions} sub="2026/4/13〜" />
        <StatCard label="平均回復率" value={`${avgRecovery}%`} sub="主要種目" />
      </div>

      {surpassed.length > 0 && (
        <div style={{ ...card, borderColor: "#3F9E5F", padding: "10px 14px", marginBottom: 12, fontSize: 13, color: "#7FCF9B" }}>
          🏆 ブランク前超え達成: {surpassed.map((s) => `${s.name} ${fmtWeight(s.postBest, s.unit, dispUnit)}`).join("、")}
        </div>
      )}

      <div style={{ fontSize: 11, letterSpacing: ".15em", color: "#8A8F9C", marginBottom: 8 }}>
        復帰進捗ボード — ブランク前ピーク比
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {rows.map((s, i) => (
          <div key={s.key} style={{ ...card, padding: "12px 14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 24,
                  color: s.recovery >= 100 ? "#3F9E5F" : COLORS[i % COLORS.length],
                }}
              >
                {s.recovery}%
              </div>
            </div>
            <div style={{ position: "relative", height: 10, background: "#2A2C33", borderRadius: 5, overflow: "hidden" }}>
              <div
                style={{
                  width: `${Math.min(s.recovery, 100)}%`,
                  height: "100%",
                  background: s.recovery >= 100 ? "#3F9E5F" : COLORS[i % COLORS.length],
                  borderRadius: 5,
                  transition: "width .6s",
                }}
              />
              <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 2, background: "#F2F0EB55" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: "#8A8F9C" }}>
              <span>現在ベスト {fmtWeight(s.postBest, s.unit, dispUnit)}</span>
              <span>ピーク {fmtWeight(s.prePeak, s.unit, dispUnit)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

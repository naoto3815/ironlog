import { useMemo } from "react";
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar } from "recharts";
import { card } from "../config.js";
import { StatCard } from "../components/StatCard.jsx";

export function FreqTab({ merged }) {
  const months = useMemo(() => {
    const counts = {};
    for (const row of merged) {
      const ym = row.d.slice(0, 7);
      counts[ym] = (counts[ym] || 0) + 1;
    }
    const last = merged[merged.length - 1].d;
    const [endY, endM] = [parseInt(last.slice(0, 4)), parseInt(last.slice(5, 7))];
    const out = [];
    let y = 2024;
    let m = 10;
    while (y < endY || (y === endY && m <= endM)) {
      const key = `${y}-${String(m).padStart(2, "0")}`;
      out.push({ month: `${String(y).slice(2)}/${m}`, count: counts[key] || 0 });
      m++;
      if (m > 12) {
        m = 1;
        y++;
      }
    }
    return out;
  }, [merged]);

  const current = months[months.length - 1];

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <StatCard label="今月" value={`${current.count}回`} />
        <StatCard label="ピーク期ペース" value="月6回" sub="2025/4〜8 目標ライン" />
      </div>

      <div style={{ ...card, padding: "14px 6px 10px" }}>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={months}>
            <CartesianGrid stroke="#2A2C33" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" stroke="#8A8F9C" fontSize={10} interval={2} />
            <YAxis stroke="#8A8F9C" fontSize={11} width={26} allowDecimals={false} />
            <Tooltip
              formatter={(v) => [`${v}回`, "セッション"]}
              contentStyle={{ background: "#14151A", border: "1px solid #2A2C33", borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: "#8A8F9C" }}
              itemStyle={{ color: "#F2F0EB" }}
              cursor={{ fill: "#F2F0EB0F" }}
            />
            <Bar dataKey="count" fill="#3B6FC9" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ ...card, marginTop: 14, borderColor: "#3B6FC944", padding: "12px 14px", fontSize: 13, color: "#D9D5CB", lineHeight: 1.7 }}>
        <span style={{ color: "#6E9BE8", fontWeight: 700 }}>頻度メモ：</span>
        全種目でPR更新が集中した2025年4〜8月は月6回前後（週1.5回）ペース。記録更新を狙うならまずこのラインへの回帰が目安。
      </div>
    </div>
  );
}

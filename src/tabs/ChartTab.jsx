import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceArea,
  Line,
} from "recharts";
import { BREAK_START_MS, BREAK_END_MS, card } from "../config.js";
import { convert, fmtWeight, isWeightUnit, fmtYearMonth, fmtDate, toMs } from "../lib/units.js";
import { StatCard } from "../components/StatCard.jsx";

export function ChartTab({ stats, dispUnit, exercises }) {
  const [selected, setSelected] = useState("bench");
  const s = stats[selected];
  if (!s) return null;

  const isCheck = s.unit === "done"; // 「やった」だけ記録する種目
  const valueUnit = isWeightUnit(s.unit) ? dispUnit : s.unit;
  const data = s.pts.map((p) => ({ t: p.t, v: convert(p.v, s.unit, dispUnit) }));
  const domain = [toMs("2024-10-01"), Math.max(toMs("2026-07-15"), s.latest.t + 864e5 * 14)];

  // ✓種目用: 月別の実施回数
  const byMonth = {};
  if (isCheck) for (const p of s.pts) byMonth[p.d.slice(0, 7)] = (byMonth[p.d.slice(0, 7)] || 0) + 1;
  const monthly = Object.entries(byMonth)
    .sort()
    .map(([m, n]) => ({ m: m.slice(2).replace("-", "/"), n }));
  const thisMonth = new Date().toISOString().slice(0, 7);

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {exercises.filter((e) => stats[e.key]).map((e) => (
          <button
            key={e.key}
            onClick={() => setSelected(e.key)}
            style={{
              padding: "6px 12px",
              borderRadius: 20,
              fontSize: 12,
              cursor: "pointer",
              border: selected === e.key ? "1px solid #E8B830" : "1px solid #2A2C33",
              background: selected === e.key ? "#E8B83022" : "#1C1E24",
              color: selected === e.key ? "#E8B830" : "#B9BDC7",
            }}
          >
            {e.name}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        {isCheck ? (
          <>
            <StatCard label="実施回数" value={`${s.sessions}回`} />
            <StatCard label="今月" value={`${byMonth[thisMonth] || 0}回`} />
            <StatCard label="最終実施" value={fmtDate(s.latest.t)} />
          </>
        ) : (
          <>
            <StatCard label="自己ベスト" value={fmtWeight(s.allTime, s.unit, dispUnit)} />
            <StatCard label="最新" value={fmtWeight(s.latest.v, s.unit, dispUnit)} sub={fmtDate(s.latest.t)} />
            <StatCard label="記録回数" value={s.sessions} />
          </>
        )}
      </div>

      <div style={{ ...card, padding: "14px 6px 6px" }}>
        <ResponsiveContainer width="100%" height={260}>
          {isCheck ? (
            <BarChart data={monthly}>
              <CartesianGrid stroke="#2A2C33" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="m" stroke="#8A8F9C" fontSize={11} />
              <YAxis stroke="#8A8F9C" fontSize={11} width={28} allowDecimals={false} />
              <Tooltip
                formatter={(v) => [`${v} 回`, s.name]}
                contentStyle={{ background: "#14151A", border: "1px solid #2A2C33", borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: "#8A8F9C" }}
                itemStyle={{ color: "#F2F0EB" }}
                cursor={{ fill: "#2A2C3344" }}
              />
              <Bar dataKey="n" fill="#E8B830" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <LineChart data={data}>
              <CartesianGrid stroke="#2A2C33" strokeDasharray="3 3" />
              <XAxis
                dataKey="t"
                type="number"
                domain={domain}
                scale="time"
                tickFormatter={fmtYearMonth}
                stroke="#8A8F9C"
                fontSize={11}
              />
              <YAxis stroke="#8A8F9C" fontSize={11} width={36} domain={["dataMin - 5", "dataMax + 5"]} />
              <Tooltip
                labelFormatter={fmtDate}
                formatter={(v) => [`${v} ${valueUnit}`, s.name]}
                contentStyle={{ background: "#14151A", border: "1px solid #2A2C33", borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: "#8A8F9C" }}
                itemStyle={{ color: "#F2F0EB" }}
              />
              <ReferenceArea x1={BREAK_START_MS} x2={BREAK_END_MS} fill="#8A8F9C" fillOpacity={0.08} />
              <Line dataKey="v" stroke="#E8B830" strokeWidth={2} dot={{ r: 3, fill: "#E8B830" }} connectNulls />
            </LineChart>
          )}
        </ResponsiveContainer>
        <div style={{ textAlign: "center", fontSize: 10, color: "#8A8F9C", paddingBottom: 6 }}>
          {isCheck ? "月ごとの実施回数" : "グレー帯 = ブランク期間（2025/9〜2026/4）"}
        </div>
      </div>
    </div>
  );
}

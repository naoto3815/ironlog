import { useCallback, useState } from "react";
import { EXERCISES, card } from "../config.js";
import { convert, fmtWeight, todayStr } from "../lib/units.js";

export function LogTab({ merged, logs, saveDay, saveLogs, storageOk, dispUnit }) {
  const [date, setDate] = useState(todayStr());
  const [editing, setEditing] = useState(null); // 編集中の種目 key
  const [value, setValue] = useState(null);
  const day = logs[date] || {};

  // その日より前の直近記録（前回値の参照用）
  const prevValue = useCallback(
    (key) => {
      let v = null;
      for (const row of merged) if (row.d < date && row[key] != null) v = row[key];
      return v;
    },
    [merged, date]
  );

  const openEditor = (ex) => {
    setEditing(ex.key);
    setValue(day[ex.key] ?? prevValue(ex.key) ?? 20);
  };
  const save = async () => {
    await saveDay(date, { ...day, [editing]: value });
    setEditing(null);
  };
  const remove = async () => {
    const next = { ...day };
    delete next[editing];
    await saveDay(date, next);
    setEditing(null);
  };

  const ex = EXERCISES.find((e) => e.key === editing);
  const doneCount = Object.keys(day).length;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <input
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setEditing(null);
          }}
          style={{ ...card, color: "#F2F0EB", padding: "8px 10px", fontSize: 14, colorScheme: "dark" }}
        />
        <div style={{ fontSize: 12, color: "#8A8F9C" }}>
          {doneCount > 0 ? `${doneCount}種目 記録済み` : "種目をタップして記録"}
        </div>
      </div>

      {!storageOk && (
        <div style={{ ...card, borderColor: "#D6454566", padding: "8px 12px", fontSize: 12, color: "#E89999", marginBottom: 12 }}>
          保存領域に接続できないため、記録はこの画面を閉じると消えます。
        </div>
      )}

      {ex && (
        <div style={{ ...card, borderColor: "#E8B830", padding: 16, marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{ex.name}</div>
            <div style={{ fontSize: 11, color: "#8A8F9C" }}>
              前回 {prevValue(ex.key) != null ? fmtWeight(prevValue(ex.key), ex.unit, dispUnit) : "記録なし"}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, margin: "14px 0" }}>
            {[-ex.step * 2, -ex.step].map((delta) => (
              <button
                key={delta}
                onClick={() => setValue((v) => Math.max(0, Math.round((v + delta) * 10) / 10))}
                style={{ ...card, width: 56, height: 56, borderRadius: 14, color: "#B9BDC7", fontSize: 15, fontWeight: 700, cursor: "pointer" }}
              >
                {delta}
              </button>
            ))}
            <div style={{ textAlign: "center", minWidth: 96 }}>
              <input
                inputMode="decimal"
                value={value ?? ""}
                onChange={(e) => {
                  const n = parseFloat(e.target.value);
                  setValue(isNaN(n) ? 0 : n);
                }}
                style={{
                  width: 90,
                  background: "transparent",
                  border: "none",
                  borderBottom: "2px solid #E8B830",
                  color: "#F2F0EB",
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 44,
                  textAlign: "center",
                }}
              />
              <div style={{ fontSize: 12, color: "#E8B830" }}>
                {ex.unit}
                {ex.unit !== dispUnit && value != null && (
                  <span style={{ color: "#8A8F9C", marginLeft: 6 }}>= {fmtWeight(value, ex.unit, dispUnit)}</span>
                )}
              </div>
            </div>
            {[ex.step, ex.step * 2].map((delta) => (
              <button
                key={delta}
                onClick={() => setValue((v) => Math.round((v + delta) * 10) / 10)}
                style={{ ...card, width: 56, height: 56, borderRadius: 14, color: "#F2F0EB", fontSize: 15, fontWeight: 700, cursor: "pointer" }}
              >
                +{delta}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={save}
              style={{ flex: 2, padding: "14px 0", borderRadius: 12, border: "none", background: "#E8B830", color: "#14151A", fontSize: 16, fontWeight: 700, cursor: "pointer" }}
            >
              保存
            </button>
            {day[ex.key] != null && (
              <button
                onClick={remove}
                style={{ flex: 1, padding: "14px 0", borderRadius: 12, border: "1px solid #D64545", background: "transparent", color: "#D64545", fontSize: 14, fontWeight: 600, cursor: "pointer" }}
              >
                削除
              </button>
            )}
            <button
              onClick={() => setEditing(null)}
              style={{ flex: 1, padding: "14px 0", borderRadius: 12, border: "1px solid #2A2C33", background: "transparent", color: "#8A8F9C", fontSize: 14, cursor: "pointer" }}
            >
              閉じる
            </button>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {EXERCISES.map((e) => {
          const done = day[e.key] != null;
          const prev = prevValue(e.key);
          return (
            <button
              key={e.key}
              onClick={() => openEditor(e)}
              style={{
                ...card,
                textAlign: "left",
                padding: "12px 14px",
                cursor: "pointer",
                minHeight: 68,
                borderColor: done ? "#3F9E5F" : editing === e.key ? "#E8B830" : "#2A2C33",
                background: done ? "#3F9E5F14" : "#1C1E24",
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: "#F2F0EB", marginBottom: 4 }}>
                {done && <span style={{ color: "#3F9E5F", marginRight: 4 }}>✓</span>}
                {e.name}
              </div>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: done ? "#3F9E5F" : "#8A8F9C" }}>
                {done ? `${convert(day[e.key], e.unit, dispUnit)}` : prev != null ? `${convert(prev, e.unit, dispUnit)}` : "—"}
                <span style={{ fontSize: 12, marginLeft: 3 }}>{(done || prev != null) && dispUnit}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <button
          onClick={() => {
            const blob = new Blob([JSON.stringify(logs, null, 1)], { type: "application/json" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = `ironlog-backup-${todayStr()}.json`;
            a.click();
          }}
          style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: "1px solid #2A2C33", background: "transparent", color: "#8A8F9C", fontSize: 12, cursor: "pointer" }}
        >
          記録をバックアップ
        </button>
        <label style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: "1px solid #2A2C33", color: "#8A8F9C", fontSize: 12, textAlign: "center", cursor: "pointer" }}>
          バックアップを読み込む
          <input
            type="file"
            accept=".json"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files[0];
              if (!f) return;
              const reader = new FileReader();
              reader.onload = () => {
                try {
                  saveLogs({ ...logs, ...JSON.parse(reader.result) });
                  alert("読み込みました");
                } catch {
                  alert("ファイルを読み込めませんでした");
                }
              };
              reader.readAsText(f);
            }}
          />
        </label>
      </div>
    </div>
  );
}

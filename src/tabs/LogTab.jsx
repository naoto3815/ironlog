import { useCallback, useEffect, useRef, useState } from "react";
import { card } from "../config.js";
import { SEED } from "../seed.js";
import { convert, fmtWeight, isWeightUnit, todayStr } from "../lib/units.js";
import { hasRecords, isDefaultKey } from "../lib/exercises.js";
import { ExerciseForm } from "../components/ExerciseForm.jsx";

export function LogTab({
  merged,
  logs,
  saveDay,
  saveLogs,
  storageOk,
  dispUnit,
  exercises, // 表示中の種目リスト
  hiddenList,
  addExercise,
  updateExercise,
  setHidden,
  deleteExercise,
  exercisePrefs,
  importBackup,
}) {
  const [date, setDate] = useState(todayStr());
  const [editing, setEditing] = useState(null); // 重量入力中の種目 key
  const [value, setValue] = useState(null);
  const [defEditing, setDefEditing] = useState(null); // "new" または編集中の種目 key
  const [showHidden, setShowHidden] = useState(false);
  const day = logs[date] || {};

  // パネルは タップした種目の行の直下 に差し込む。画面外に開いたときだけ最小限スクロールする
  const panelRef = useRef(null);
  useEffect(() => {
    if (editing || defEditing) panelRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [editing, defEditing]);

  // その日より前の直近記録（前回の値と日付）
  const prevEntry = useCallback(
    (key) => {
      let e = null;
      for (const row of merged) if (row.d < date && row[key] != null) e = { v: row[key], d: row.d };
      return e;
    },
    [merged, date]
  );
  const prevValue = (key) => prevEntry(key)?.v ?? null;
  const shortDate = (d) => d.slice(5).replace("-", "/"); // "2026-11-28" → "11/28"

  // 記録が1件もないときの初期値（単位ごとに自然な値にする）
  const FIRST_VALUE = { km: 5, 分: 30, 回: 20, 秒: 60 };
  const openEditor = (ex) => {
    setDefEditing(null);
    setEditing(ex.key);
    setValue(ex.unit === "done" ? 1 : day[ex.key] ?? prevValue(ex.key) ?? FIRST_VALUE[ex.unit] ?? 20);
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

  const ex = exercises.find((e) => e.key === editing);
  const defEx = exercises.find((e) => e.key === defEditing);
  const doneCount = Object.keys(day).length;

  const editorPanel = ex && !defEditing && (
    <div style={{ ...card, borderColor: "#E8B830", padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontWeight: 700, fontSize: 16 }}>
          {ex.name}
          <button
            onClick={() => {
              setDefEditing(ex.key);
              setEditing(null);
            }}
            style={{ marginLeft: 8, padding: "2px 8px", borderRadius: 8, border: "1px solid #2A2C33", background: "transparent", color: "#8A8F9C", fontSize: 11, cursor: "pointer" }}
          >
            ✎ 種目を編集
          </button>
        </div>
        <div style={{ fontSize: 11, color: "#8A8F9C" }}>
          前回{" "}
          {prevEntry(ex.key)
            ? ex.unit === "done"
              ? shortDate(prevEntry(ex.key).d)
              : fmtWeight(prevEntry(ex.key).v, ex.unit, dispUnit)
            : "記録なし"}
        </div>
      </div>
      {ex.unit === "done" ? (
        <div style={{ textAlign: "center", margin: "16px 0", fontSize: 13, color: "#8A8F9C" }}>
          この種目は重さを付けず「やった」だけを記録します
        </div>
      ) : (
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
              {isWeightUnit(ex.unit) && ex.unit !== dispUnit && value != null && (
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
      )}
      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={save}
          style={{ flex: 2, padding: "14px 0", borderRadius: 12, border: "none", background: "#E8B830", color: "#14151A", fontSize: 16, fontWeight: 700, cursor: "pointer" }}
        >
          {ex.unit === "done" ? (day[ex.key] != null ? "✓ 記録済み（上書き保存）" : "✓ やったを記録") : "保存"}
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
  );

  const editForm = defEx && (
    <ExerciseForm
      key={defEx.key}
      title="種目を編集"
      initial={defEx}
      unitLocked={hasRecords(logs, SEED, defEx.key)}
      onSave={(fields) => {
        const patch = { name: fields.name, step: fields.step };
        if (!hasRecords(logs, SEED, defEx.key)) patch.unit = fields.unit;
        updateExercise(defEx.key, patch);
        setDefEditing(null);
      }}
      onHide={() => {
        setHidden(defEx.key, true);
        setDefEditing(null);
      }}
      onCancel={() => setDefEditing(null)}
      // 既定種目は定義を消せないため削除は非表示のみ。カスタム種目だけ記録ごと削除できる
      onDelete={
        !isDefaultKey(defEx.key)
          ? async () => {
              await deleteExercise(defEx.key);
              setDefEditing(null);
            }
          : undefined
      }
      recordCount={Object.values(logs).filter((day) => day[defEx.key] != null).length}
      // マシン違いなどは複製して別種目として記録する（名前だけ変えればすぐ使える）
      onDuplicate={() => {
        const k = addExercise({ name: `${defEx.name}（コピー）`, unit: defEx.unit, step: defEx.step });
        setDefEditing(k);
      }}
    />
  );

  // 重量入力パネル or 種目編集フォーム（どちらか一方だけ開く）
  const activePanel = editorPanel || editForm || null;
  const activeKey = ex?.key || defEx?.key || null;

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

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {exercises.flatMap((e, i) => {
          const done = day[e.key] != null;
          const isCheck = e.unit === "done";
          const prevE = prevEntry(e.key);
          const nodes = [
            <button
              key={e.key}
              onClick={() => openEditor(e)}
              style={{
                ...card,
                textAlign: "left",
                padding: "12px 14px",
                cursor: "pointer",
                minHeight: 68,
                borderColor: done ? "#3F9E5F" : activeKey === e.key ? "#E8B830" : "#2A2C33",
                background: done ? "#3F9E5F14" : "#1C1E24",
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: "#F2F0EB", marginBottom: 4 }}>
                {done && <span style={{ color: "#3F9E5F", marginRight: 4 }}>✓</span>}
                {e.name}
              </div>
              {isCheck ? (
                <div style={{ fontSize: done ? 15 : 13, fontWeight: 700, color: done ? "#3F9E5F" : "#8A8F9C" }}>
                  {done ? "やった" : prevE ? `前回 ${shortDate(prevE.d)}` : "—"}
                </div>
              ) : (
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: done ? "#3F9E5F" : "#8A8F9C" }}>
                  {done ? `${convert(day[e.key], e.unit, dispUnit)}` : prevE ? `${convert(prevE.v, e.unit, dispUnit)}` : "—"}
                  <span style={{ fontSize: 12, marginLeft: 3 }}>
                    {(done || prevE) && (isWeightUnit(e.unit) ? dispUnit : e.unit)}
                  </span>
                </div>
              )}
            </button>,
          ];
          // タップした種目がいる行(2列)が終わったところにパネルを差し込む
          const rowEnd = i % 2 === 1 || i === exercises.length - 1;
          if (rowEnd && activeKey && activePanel) {
            const rowStart = i - (i % 2);
            if (exercises.slice(rowStart, i + 1).some((x) => x.key === activeKey)) {
              nodes.push(
                <div key="active-panel" ref={panelRef} style={{ gridColumn: "1 / -1" }}>
                  {activePanel}
                </div>
              );
            }
          }
          return nodes;
        })}
        <button
          onClick={() => {
            setEditing(null);
            setDefEditing("new");
          }}
          style={{
            ...card,
            border: "1px dashed #3A3D47",
            background: "transparent",
            minHeight: 68,
            cursor: "pointer",
            color: "#8A8F9C",
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          ＋ 種目を追加
        </button>
        {defEditing === "new" && (
          <div key="new-form" ref={panelRef} style={{ gridColumn: "1 / -1" }}>
            <ExerciseForm
              title="種目を追加"
              onSave={(fields) => {
                addExercise(fields);
                setDefEditing(null);
              }}
              onCancel={() => setDefEditing(null)}
            />
          </div>
        )}
      </div>

      {hiddenList.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <button
            onClick={() => setShowHidden((s) => !s)}
            style={{ background: "transparent", border: "none", color: "#8A8F9C", fontSize: 12, cursor: "pointer", padding: 0 }}
          >
            {showHidden ? "▾" : "▸"} 非表示の種目（{hiddenList.length}）
          </button>
          {showHidden && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
              {hiddenList.map((e) => (
                <button
                  key={e.key}
                  onClick={() => setHidden(e.key, false)}
                  style={{ ...card, padding: "6px 12px", borderRadius: 18, fontSize: 12, color: "#B9BDC7", cursor: "pointer" }}
                >
                  {e.name} を再表示
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <button
          onClick={() => {
            const backup = { __ironlog: 2, logs, exercises: exercisePrefs };
            const blob = new Blob([JSON.stringify(backup, null, 1)], { type: "application/json" });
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
                  importBackup(JSON.parse(reader.result));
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
